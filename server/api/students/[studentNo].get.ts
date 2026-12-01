import { eq } from 'drizzle-orm'
import { db } from '../../database/client'
import { students, tasks, studentTasks } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const studentNo = getRouterParam(event, 'studentNo')

  if (!studentNo) {
    setResponseStatus(event, 400)
    return { ok: false, errors: { studentNo: ['缺少学号'] }, message: '缺少学号' }
  }

  const studentRows = await db
    .select()
    .from(students)
    .where(eq(students.studentNo, studentNo))
    .limit(1)

  if (studentRows.length === 0) {
    setResponseStatus(event, 404)
    return { ok: false, errors: { studentNo: ['该学号不存在'] }, message: '学生不存在' }
  }

  const taskList = await db.select().from(tasks).orderBy(tasks.sortOrder)
  let stList = await db
    .select()
    .from(studentTasks)
    .where(eq(studentTasks.studentNo, studentNo))
  const stByTask = new Map(stList.map((s) => [s.taskId, s]))

  const missing = taskList.filter((t) => !stByTask.has(t.id))
  if (missing.length > 0) {
    await db
      .insert(studentTasks)
      .values(missing.map((t) => ({ studentNo, taskId: t.id, status: 'pending' as const })))
      .onConflictDoNothing()
    stList = await db
      .select()
      .from(studentTasks)
      .where(eq(studentTasks.studentNo, studentNo))
    stByTask.clear()
    for (const s of stList) stByTask.set(s.taskId, s)
  }

  const taskViews = taskList.map((t) => {
    const s = stByTask.get(t.id)
    return {
      ...t,
      studentTaskId: s?.id ?? null,
      status: s?.status ?? 'pending',
      completedAt: s?.completedAt ?? null
    }
  })

  return { ok: true, data: { student: studentRows[0], tasks: taskViews } }
})