import { db } from '../../../database/client'
import { tasks } from '../../../database/schema'
import { assertAdminPin } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  if (!assertAdminPin(getHeader(event, 'x-admin-pin'))) {
    setResponseStatus(event, 401)
    return { ok: false, message: '未授权，请先输入管理口令' }
  }

  const rows = await db.select().from(tasks).orderBy(tasks.sortOrder, tasks.id)
  return { ok: true, data: rows }
})