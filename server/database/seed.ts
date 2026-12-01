import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { db } from './client'
import { students, tasks, studentTasks } from './schema'
import type { TaskStage } from './schema'

type Status = 'pending' | 'submitted' | 'confirmed'

migrate(db, { migrationsFolder: './drizzle' })

const studentRows = [
  { studentNo: '20261001', name: '林晓', college: '计算机学院', major: '软件工程', phone: '13800001001', dormBuilding: '紫荆公寓1号楼', dormRoom: '101', counselor: '王老师' },
  { studentNo: '20261002', name: '陈墨', college: '计算机学院', major: '人工智能', phone: '13800001002', dormBuilding: '紫荆公寓1号楼', dormRoom: '105', counselor: '王老师' },
  { studentNo: '20261003', name: '苏芮', college: '数学学院', major: '统计学', phone: '13800001003', dormBuilding: '紫荆公寓2号楼', dormRoom: '203', counselor: '李老师' },
  { studentNo: '20261004', name: '周航', college: '电子工程学院', major: '电子信息工程', phone: '13800001004', dormBuilding: '紫荆公寓2号楼', dormRoom: '210', counselor: '赵老师' },
  { studentNo: '20261005', name: '何雨', college: '外国语学院', major: '英语', phone: '13800001005', dormBuilding: '紫荆公寓3号楼', dormRoom: '301', counselor: '孙老师' }
]

const taskRows: Array<{
  title: string
  description: string
  stage: TaskStage
  deadline: string | null
  link: string | null
  requiresReview: boolean
  sortOrder: number
}> = [
  { title: '完成线上预报到', description: '登录迎新系统填写预报到信息，确认到校时间。', stage: 'pre_arrival', deadline: '2026-08-31', link: '/guide', requiresReview: false, sortOrder: 1 },
  { title: '上传证件照与身份信息', description: '上传一寸证件照并核对身份证信息。', stage: 'pre_arrival', deadline: '2026-08-31', link: null, requiresReview: false, sortOrder: 2 },
  { title: '到校签到登记', description: '抵达学校后在报到点完成签到登记。', stage: 'arrival_day', deadline: '2026-09-01', link: '/guide', requiresReview: false, sortOrder: 3 },
  { title: '完成报到确认', description: '提交报到确认，等待辅导员审核通过。', stage: 'arrival_day', deadline: '2026-09-01', link: null, requiresReview: true, sortOrder: 4 },
  { title: '领取校园卡', description: '到校园卡中心领取并激活校园卡。', stage: 'first_week', deadline: '2026-09-05', link: '/guide', requiresReview: false, sortOrder: 5 },
  { title: '办理宿舍入住', description: '到宿舍楼管处登记并领取宿舍钥匙。', stage: 'first_week', deadline: '2026-09-03', link: null, requiresReview: false, sortOrder: 6 },
  { title: '参加新生开学典礼', description: '按学院通知参加新生开学典礼。', stage: 'first_week', deadline: '2026-09-06', link: null, requiresReview: false, sortOrder: 7 },
  { title: '完成入学安全教育学习', description: '在线完成入学安全教育课程与测试。', stage: 'ongoing', deadline: null, link: '/guide', requiresReview: false, sortOrder: 8 }
]

db.delete(studentTasks).run()
db.delete(tasks).run()
db.delete(students).run()

db.insert(students).values(studentRows).run()
db.insert(tasks).values(taskRows).run()

const allTasks = db.select().from(tasks).all()
const idByTitle = new Map(allTasks.map((t) => [t.title, t.id]))

const stRows: Array<{ studentNo: string; taskId: number; status: Status; completedAt: string | null }> = []
for (const student of studentRows) {
  for (const task of taskRows) {
    stRows.push({
      studentNo: student.studentNo,
      taskId: idByTitle.get(task.title) as number,
      status: 'pending',
      completedAt: null
    })
  }
}

db.insert(studentTasks).values(stRows).run()

const count = (s: Status) => stRows.filter((r) => r.status === s).length
console.log(`[db:seed] 学生 ${studentRows.length}，任务 ${taskRows.length}，状态记录 ${stRows.length}`)
console.log(`[db:seed] pending=${count('pending')} submitted=${count('submitted')} confirmed=${count('confirmed')}`)