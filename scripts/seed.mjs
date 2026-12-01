import { mkdirSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'

const url = process.env.DATABASE_URL || 'file:./data/app.db'
const rawPath = url.startsWith('file:') ? url.slice('file:'.length) : url
const dbPath = isAbsolute(rawPath) ? rawPath : resolve(process.cwd(), rawPath)

mkdirSync(dirname(dbPath), { recursive: true })

const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')
migrate(drizzle(sqlite), { migrationsFolder: './drizzle' })

const reset = process.argv.includes('--reset') || process.env.SEED_RESET === '1'
if (reset) {
  sqlite.prepare('DELETE FROM checkins').run()
}

const seedRows = [
  { studentNo: '20261001', name: '林晓', college: '计算机学院', major: '软件工程', phone: '13800001001', dormBuilding: '紫荆公寓1号楼', dormRoom: '101', status: 'checked_in', offsetMin: 65 },
  { studentNo: '20261002', name: '陈墨', college: '计算机学院', major: '人工智能', phone: '13800001002', dormBuilding: '紫荆公寓1号楼', dormRoom: '105', status: 'checked_in', offsetMin: 58 },
  { studentNo: '20261003', name: '苏芮', college: '数学学院', major: '统计学', phone: '13800001003', dormBuilding: '紫荆公寓2号楼', dormRoom: '203', status: 'checked_in', offsetMin: 50 },
  { studentNo: '20261004', name: '周航', college: '电子工程学院', major: '电子信息工程', phone: '13800001004', dormBuilding: '紫荆公寓2号楼', dormRoom: '210', status: 'pending', offsetMin: 42 },
  { studentNo: '20261005', name: '何雨', college: '外国语学院', major: '英语', phone: '13800001005', dormBuilding: '紫荆公寓3号楼', dormRoom: '301', status: 'checked_in', offsetMin: 33 },
  { studentNo: '20261006', name: '赵宁', college: '经济管理学院', major: '工商管理', phone: '13800001006', dormBuilding: '紫荆公寓3号楼', dormRoom: '308', status: 'checked_in', offsetMin: 25 },
  { studentNo: '20261007', name: '吴桐', college: '机械工程学院', major: '机械设计制造及其自动化', phone: '13800001007', dormBuilding: '紫荆公寓4号楼', dormRoom: '402', status: 'pending', offsetMin: 15 },
  { studentNo: '20261008', name: '郑一', college: '化学化工学院', major: '应用化学', phone: '13800001008', dormBuilding: '紫荆公寓4号楼', dormRoom: '411', status: 'checked_in', offsetMin: 6 }
]

const insert = sqlite.prepare(
  `INSERT OR IGNORE INTO checkins
   (student_no, name, college, major, phone, dorm_building, dorm_room, status, created_at)
   VALUES (@studentNo, @name, @college, @major, @phone, @dormBuilding, @dormRoom, @status, @createdAt)`
)

const now = Date.now()
let inserted = 0
for (const row of seedRows) {
  const { offsetMin, ...rest } = row
  const createdAt = new Date(now - offsetMin * 60_000).toISOString()
  const result = insert.run({ ...rest, createdAt })
  if (result.changes > 0) inserted += 1
}

const total = sqlite.prepare('SELECT count(*) AS c FROM checkins').get().c
sqlite.close()

console.log(
  `[db:seed] ${reset ? '已重置并' : ''}写入演示数据：本批新增 ${inserted} 条，当前共 ${total} 条，库文件：${dbPath}`
)