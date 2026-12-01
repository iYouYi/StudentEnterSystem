import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const checkins = sqliteTable(
  'checkins',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    studentNo: text('student_no').notNull(),
    name: text('name').notNull(),
    college: text('college').notNull(),
    major: text('major').notNull(),
    phone: text('phone').notNull(),
    dormBuilding: text('dorm_building').notNull(),
    dormRoom: text('dorm_room').notNull(),
    status: text('status', { enum: ['pending', 'checked_in'] })
      .notNull()
      .default('checked_in'),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(datetime('now'))`)
  },
  (t) => [
    uniqueIndex('checkins_student_no_unique').on(t.studentNo),
    index('checkins_created_at_idx').on(t.createdAt)
  ]
)

export type TaskStage = 'pre_arrival' | 'arrival_day' | 'first_week' | 'ongoing'
export type StudentTaskStatus = 'pending' | 'submitted' | 'confirmed'

export const students = sqliteTable('students', {
  studentNo: text('student_no').primaryKey(),
  name: text('name').notNull(),
  college: text('college').notNull(),
  major: text('major').notNull(),
  phone: text('phone').notNull(),
  dormBuilding: text('dorm_building').notNull(),
  dormRoom: text('dorm_room').notNull(),
  counselor: text('counselor').notNull(),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`)
})

export const tasks = sqliteTable(
  'tasks',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    description: text('description').notNull(),
    stage: text('stage', {
      enum: ['pre_arrival', 'arrival_day', 'first_week', 'ongoing']
    }).notNull(),
    deadline: text('deadline'),
    link: text('link'),
    requiresReview: integer('requires_review', { mode: 'boolean' })
      .notNull()
      .default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(datetime('now'))`)
  },
  (t) => [
    index('tasks_stage_idx').on(t.stage),
    index('tasks_sort_order_idx').on(t.sortOrder)
  ]
)

export const studentTasks = sqliteTable(
  'student_tasks',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    studentNo: text('student_no')
      .notNull()
      .references(() => students.studentNo, { onDelete: 'cascade' }),
    taskId: integer('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    status: text('status', { enum: ['pending', 'submitted', 'confirmed'] })
      .notNull()
      .default('pending'),
    completedAt: text('completed_at'),
    updatedAt: text('updated_at')
      .notNull()
      .default(sql`(datetime('now'))`)
  },
  (t) => [
    uniqueIndex('student_tasks_student_task_unique').on(t.studentNo, t.taskId),
    index('student_tasks_student_no_idx').on(t.studentNo),
    index('student_tasks_status_idx').on(t.status)
  ]
)

export type Checkin = typeof checkins.$inferSelect
export type NewCheckin = typeof checkins.$inferInsert
export type Student = typeof students.$inferSelect
export type NewStudent = typeof students.$inferInsert
export type Task = typeof tasks.$inferSelect
export type NewTask = typeof tasks.$inferInsert
export type StudentTask = typeof studentTasks.$inferSelect
export type NewStudentTask = typeof studentTasks.$inferInsert