import { eq } from 'drizzle-orm'
import { db } from '../../database/client'
import { tasks, studentTasks } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    setResponseStatus(event, 400)
    return { ok: false, errors: { id: ['无效的记录 ID'] }, message: '无效的记录 ID' }
  }

  const body = await readBody(event)
  const action = body?.action

  if (action !== 'complete' && action !== 'confirm') {
    setResponseStatus(event, 400)
    return {
      ok: false,
      errors: { action: ['action 只能为 complete 或 confirm'] },
      message: '参数错误'
    }
  }

  const rows = await db
    .select({ st: studentTasks, task: tasks })
    .from(studentTasks)
    .innerJoin(tasks, eq(tasks.id, studentTasks.taskId))
    .where(eq(studentTasks.id, id))
    .limit(1)

  if (rows.length === 0) {
    setResponseStatus(event, 404)
    return { ok: false, message: '任务记录不存在' }
  }

  const { st, task } = rows[0]
  const now = new Date().toISOString()
  let nextStatus: 'pending' | 'submitted' | 'confirmed'

  if (action === 'complete') {
    if (st.status === 'confirmed') {
      setResponseStatus(event, 409)
      return { ok: false, message: '该任务已完成，无需重复标记' }
    }
    nextStatus = task.requiresReview ? 'submitted' : 'confirmed'
  } else {
    if (!task.requiresReview) {
      setResponseStatus(event, 409)
      return { ok: false, message: '该任务无需审核，无法确认' }
    }
    if (st.status !== 'submitted') {
      setResponseStatus(event, 409)
      return { ok: false, message: '只有「待审核」状态才能确认' }
    }
    nextStatus = 'confirmed'
  }

  const completedAt = nextStatus === 'confirmed' ? now : st.completedAt

  const updated = await db
    .update(studentTasks)
    .set({ status: nextStatus, completedAt, updatedAt: now })
    .where(eq(studentTasks.id, id))
    .returning()

  return { ok: true, data: updated[0] }
})