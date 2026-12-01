import { sql } from 'drizzle-orm'
import { db } from '../database/client'
import { checkins } from '../database/schema'

export default defineEventHandler(async (event) => {
  try {
    const rows = await db.select({ count: sql<number>`count(*)` }).from(checkins)
    return {
      ok: true,
      db: 'connected',
      checkins: Number(rows[0]?.count ?? 0),
      time: new Date().toISOString()
    }
  } catch (error) {
    setResponseStatus(event, 503)
    return {
      ok: false,
      db: 'error',
      message: error instanceof Error ? error.message : String(error)
    }
  }
})