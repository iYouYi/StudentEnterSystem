import { eq } from 'drizzle-orm'
import { db } from '../../../database/client'
import { students, tasks, studentTasks } from '../../../database/schema'
import { assertAdminPin } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  if (!assertAdminPin(getHeader(event, 'x-admin-pin'))) {
    setResponseStatus(event, 401)
    return { ok: false, message: '未授权，请先输入管理口令' }
  }

  const studentNo = getRouterParam(event, 'studentNo')
  if (!studentNo) {
    setResponseStatus(event, 400)
    return { ok: false, message: '缺少学号' }
  }

  const studentRows = await db
    .select()
    .from(students)
    .where(eq(students.studentNo, studentNo))
    .limit(1)

  if (studentRows.length === 0) {
    setResponseStatus(event, 404)
    return { ok: false, message: '学生不存在' }
  }

  const taskList = await db.select().from(tasks).orderBy(tasks.sortOrder)
  const stList = await db
    .select()
    .from(studentTasks)
    .where(eq(studentTasks.studentNo, studentNo))
  const stByTask = new Map(stList.map((s) => [s.taskId, s]))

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