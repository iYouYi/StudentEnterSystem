import { eq } from 'drizzle-orm'
import { todayDateString } from '#shared/date'
import { db } from '../../../database/client'
import { students, tasks, studentTasks } from '../../../database/schema'
import { assertAdminPin } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  if (!assertAdminPin(getHeader(event, 'x-admin-pin'))) {
    setResponseStatus(event, 401)
    return { ok: false, message: '未授权，请先输入管理口令' }
  }

  const query = getQuery(event)
  const college = typeof query.college === 'string' ? query.college.trim() : ''

  const studentRows = await db
    .select()
    .from(students)
    .where(college ? eq(students.college, college) : undefined)
    .orderBy(students.studentNo)

  const taskRows = await db.select({ id: tasks.id, deadline: tasks.deadline }).from(tasks)
  const totalTasks = taskRows.length
  const deadlineById = new Map(taskRows.map((t) => [t.id, t.deadline]))
  const today = todayDateString()

  const stRows = await db.select().from(studentTasks)
  const statMap = new Map<
    string,
    { confirmed: number; submitted: number; pending: number; overdue: number }
  >()
  for (const s of stRows) {
    const stat = statMap.get(s.studentNo) ?? { confirmed: 0, submitted: 0, pending: 0, overdue: 0 }
    if (s.status === 'confirmed') stat.confirmed += 1
    else if (s.status === 'submitted') stat.submitted += 1
    else stat.pending += 1

    if (s.status !== 'confirmed') {
      const dl = deadlineById.get(s.taskId)
      if (dl && dl.slice(0, 10) < today) stat.overdue += 1
    }

    statMap.set(s.studentNo, stat)
  }

  const data = studentRows.map((s) => {
    const stat = statMap.get(s.studentNo) ?? { confirmed: 0, submitted: 0, pending: 0, overdue: 0 }
    return {
      studentNo: s.studentNo,
      name: s.name,
      college: s.college,
      major: s.major,
      dormBuilding: s.dormBuilding,
      dormRoom: s.dormRoom,
      counselor: s.counselor,
      totalTasks,
      confirmedTasks: stat.confirmed,
      submittedTasks: stat.submitted,
      pendingTasks: stat.pending,
      pendingReviewTasks: stat.submitted,
      overdueTasks: stat.overdue,
      completionRate: totalTasks > 0 ? Math.round((stat.confirmed / totalTasks) * 100) : 0
    }
  })

  return { ok: true, data }
})