import { z } from 'zod'

export const checkinSchema = z.object({
  name: z.string().trim().min(2, '姓名至少 2 个字').max(20, '姓名不能超过 20 个字'),
  studentNo: z.string().trim().regex(/^\d{8,12}$/, '学号为 8-12 位数字'),
  college: z.string().trim().min(2, '请填写学院名称').max(30, '学院名称过长'),
  major: z.string().trim().min(2, '请填写专业名称').max(30, '专业名称过长'),
  phone: z.string().trim().regex(/^1[3-9]\d{9}$/, '请输入 11 位有效手机号'),
  dormBuilding: z.string().trim().min(1, '请填写宿舍楼栋').max(20, '楼栋名称过长'),
  dormRoom: z.string().trim().regex(/^[0-9A-Za-z-]{1,10}$/, '请填写正确的房间号')
})

export type CheckinInput = z.infer<typeof checkinSchema>

export interface CheckinRecord {
  id: number
  studentNo: string
  name: string
  college: string
  major: string
  phone: string
  dormBuilding: string
  dormRoom: string
  status: 'pending' | 'checked_in'
  createdAt: string
}

// ------- v2：入学任务平台 -------

export type TaskStage = 'pre_arrival' | 'arrival_day' | 'first_week' | 'ongoing'
export type StudentTaskStatus = 'pending' | 'submitted' | 'confirmed'

export const taskStageLabels: Record<TaskStage, string> = {
  pre_arrival: '到校前',
  arrival_day: '报到日',
  first_week: '入学第一周',
  ongoing: '学期内'
}

export const studentTaskStatusLabels: Record<StudentTaskStatus, string> = {
  pending: '未完成',
  submitted: '待审核',
  confirmed: '已完成'
}

export interface StudentRecord {
  studentNo: string
  name: string
  college: string
  major: string
  phone: string
  dormBuilding: string
  dormRoom: string
  counselor: string
  createdAt: string
}

export interface TaskRecord {
  id: number
  title: string
  description: string
  stage: TaskStage
  deadline: string | null
  link: string | null
  requiresReview: boolean
  sortOrder: number
  createdAt: string
}

export interface StudentTaskView extends TaskRecord {
  studentTaskId: number
  status: StudentTaskStatus
  completedAt: string | null
}

export interface StudentProgressView {
  studentNo: string
  name: string
  college: string
  major: string
  dormBuilding: string
  dormRoom: string
  counselor: string
  totalTasks: number
  confirmedTasks: number
  submittedTasks: number
  pendingTasks: number
  pendingReviewTasks: number
  overdueTasks: number
  completionRate: number
}
// ------- 批量导入学生 -------

export const studentImportSchema = z.object({
  studentNo: z.string().trim().regex(/^\d{8,12}$/, '学号为 8-12 位数字'),
  name: z.string().trim().min(2, '姓名至少 2 个字').max(20, '姓名不能超过 20 个字'),
  college: z.string().trim().min(2, '请填写学院名称').max(30, '学院名称过长'),
  major: z.string().trim().min(2, '请填写专业名称').max(30, '专业名称过长'),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^1[3-9]\d{9}$/.test(v), '手机号格式不正确')
    .default(''),
  dormBuilding: z.string().trim().max(20, '宿舍楼名称过长').default(''),
  dormRoom: z.string().trim().max(10, '房间号过长').default(''),
  counselor: z.string().trim().max(20, '辅导员名称过长').default('')
})

export type StudentImportInput = z.infer<typeof studentImportSchema>

export interface StudentImportError {
  row: number
  studentNo: string
  message: string
}

export interface StudentImportResult {
  ok: boolean
  inserted: number
  updated: number
  errors: StudentImportError[]
  message?: string
}