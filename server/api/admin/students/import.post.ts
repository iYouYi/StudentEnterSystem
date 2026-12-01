import { studentImportSchema } from '#shared/schema'
import type { StudentImportError, StudentImportResult } from '#shared/schema'
import { db } from '../../../database/client'
import { students, tasks, studentTasks } from '../../../database/schema'
import { assertAdminPin } from '../../../utils/auth'

export default defineEventHandler(async (event): Promise<StudentImportResult> => {
  if (!assertAdminPin(getHeader(event, 'x-admin-pin'))) {
    setResponseStatus(event, 401)
    return { ok: false, inserted: 0, updated: 0, errors: [], message: '未授权，请先输入管理口令' }
  }

  const body = await readBody(event)
  const list: unknown[] = Array.isArray(body?.students) ? body.students : []

  if (list.length === 0) {
    setResponseStatus(event, 400)
    return { ok: false, inserted: 0, updated: 0, errors: [], message: '请提供要导入的学生数据' }
  }

  const allTaskIds = (await db.select({ id: tasks.id }).from(tasks)).map((t) => t.id)

  const existingRows = await db.select({ studentNo: students.studentNo }).from(students)
  const existingSet = new Set(existingRows.map((s) => s.studentNo))

  const stRows = await db
    .select({ studentNo: studentTasks.studentNo, taskId: studentTasks.taskId })
    .from(studentTasks)
  const stMap = new Map<string, Set<number>>()
  for (const r of stRows) {
    const set = stMap.get(r.studentNo) ?? new Set<number>()
    set.add(r.taskId)
    stMap.set(r.studentNo, set)
  }

  let inserted = 0
  let updated = 0
  const errors: StudentImportError[] = []

  for (let i = 0; i < list.length; i++) {
    const raw = list[i]
    const parsed = studentImportSchema.safeParse(raw)
    if (!parsed.success) {
      const first = parsed.error.issues[0]
      errors.push({
        row: i + 1,
        studentNo: String((raw as Record<string, unknown> | null)?.studentNo ?? ''),
        message: first ? `${first.path.join('.')}: ${first.message}` : '格式不正确'
      })
      continue
    }

    const data = parsed.data

    try {
      const exists = existingSet.has(data.studentNo)

      await db
        .insert(students)
        .values(data)
        .onConflictDoUpdate({
          target: students.studentNo,
          set: {
            name: data.name,
            college: data.college,
            major: data.major,
            phone: data.phone,
            dormBuilding: data.dormBuilding,
            dormRoom: data.dormRoom,
            counselor: data.counselor
          }
        })

      if (exists) {
        updated += 1
      } else {
        inserted += 1
        existingSet.add(data.studentNo)
      }

      const have = stMap.get(data.studentNo) ?? new Set<number>()
      const missing = allTaskIds.filter((id) => !have.has(id))
      if (missing.length > 0) {
        await db
          .insert(studentTasks)
          .values(missing.map((taskId) => ({ studentNo: data.studentNo, taskId, status: 'pending' as const })))
          .onConflictDoNothing()
        for (const id of missing) have.add(id)
        stMap.set(data.studentNo, have)
      }
    } catch (err) {
      errors.push({
        row: i + 1,
        studentNo: data.studentNo,
        message: err instanceof Error ? err.message : String(err)
      })
    }
  }

  return { ok: true, inserted, updated, errors }
})