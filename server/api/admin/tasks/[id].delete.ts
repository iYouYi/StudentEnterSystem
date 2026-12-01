import { eq } from 'drizzle-orm'
import { db } from '../../../database/client'
import { tasks, studentTasks } from '../../../database/schema'
import { assertAdminPin } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  if (!assertAdminPin(getHeader(event, 'x-admin-pin'))) {
    setResponseStatus(event, 401)
    return { ok: false, message: '未授权，请先输入管理口令' }
  }

  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    setResponseStatus(event, 400)
    return { ok: false, message: '任务 ID 不合法' }
  }

  await db.delete(studentTasks).where(eq(studentTasks.taskId, id))
  const deleted = await db.delete(tasks).where(eq(tasks.id, id)).returning()

  if (deleted.length === 0) {
    setResponseStatus(event, 404)
    return { ok: false, message: '任务不存在' }
  }

  return { ok: true }
})