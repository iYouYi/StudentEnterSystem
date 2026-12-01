import { mkdirSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

function resolveDbPath(url: string): string {
  const raw = url.startsWith('file:') ? url.slice('file:'.length) : url
  return isAbsolute(raw) ? raw : resolve(process.cwd(), raw)
}

const databaseUrl = process.env.DATABASE_URL || 'file:./data/app.db'
const dbPath = resolveDbPath(databaseUrl)
mkdirSync(dirname(dbPath), { recursive: true })

const globalForDb = globalThis as unknown as { __sqlite?: Database.Database }
const sqlite = globalForDb.__sqlite ?? new Database(dbPath)
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

if (process.env.NODE_ENV !== 'production') {
  globalForDb.__sqlite = sqlite
}

export const db = drizzle(sqlite, { schema })
export { sqlite, dbPath }