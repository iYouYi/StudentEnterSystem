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
sqlite.close()

console.log(`[db:migrate] 完成：${dbPath}`)