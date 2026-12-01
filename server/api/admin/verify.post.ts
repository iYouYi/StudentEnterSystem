import { assertAdminPin } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const pin = typeof body?.pin === 'string' ? body.pin.trim() : ''

  if (!pin) {
    setResponseStatus(event, 400)
    return { ok: false, message: '请输入管理口令' }
  }

  if (!assertAdminPin(pin)) {
    setResponseStatus(event, 401)
    return { ok: false, message: '口令不正确' }
  }

  return { ok: true }
})