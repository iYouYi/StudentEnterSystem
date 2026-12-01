import { z } from 'zod'
import { db } from '../../../database/client'
import { tasks } from '../../../database/schema'
import { assertAdminPin } from '../../../utils/auth'

const createTaskSchema = z.object({
  title: z.string().trim().min(1, '请填写任务标题').max(50, '标题过长'),
  description: z.string().trim().min(1, '请填写任务说明').max(200, '说明过长'),
  stage: z.enum(['pre_arrival', 'arrival_day', 'first_week', 'ongoing'], {
    message: '阶段取值不合法'
  }),
  deadline: z
    .union([
      z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, '截止日期格式应为 YYYY-MM-DD'),
      z.literal(''),
      z.null()
    ])
    .optional(),
  link: z.string().trim().max(200).optional().nullable(),
  requiresReview: z.boolean().optional().default(false),
  sortOrder: z.number().int().optional().default(0)
})

export default defineEventHandler(async (event) => {
  if (!assertAdminPin(getHeader(event, 'x-admin-pin'))) {
    setResponseStatus(event, 401)
    return { ok: false, message: '未授权，请先输入管理口令' }
  }

  const body = await readBody(event)
  const parsed = createTaskSchema.safeParse(body)

  if (!parsed.success) {
    setResponseStatus(event, 422)
    return {
      ok: false,
      errors: parsed.error.flatten().fieldErrors,
      message: '请检查任务信息'
    }
  }

  const input = parsed.data
  const inserted = await db
    .insert(tasks)
    .values({
      title: input.title,
      description: input.description,
      stage: input.stage,
      deadline: input.deadline || null,
      link: input.link ?? null,
      requiresReview: input.requiresReview,
      sortOrder: input.sortOrder
    })
    .returning()

  return { ok: true, data: inserted[0] }
})