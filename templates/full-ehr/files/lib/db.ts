import "server-only"

import { Pool, type PoolClient } from "pg"

const place = globalThis as typeof globalThis & { staffDb?: Pool }
/** One set of connections to your Postgres, also when the page reloads while you develop. */
export const db = () => (place.staffDb ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 10 }))
/** Values always go in the list, never in the words of the question. */
export const rows = async <T>(sql: string, values: unknown[] = [], on: Pool | PoolClient = db()) => (await on.query(sql, values)).rows as T[]
/** All of it, or none of it. */
export async function together<T>(work: (on: PoolClient) => Promise<T>) {
  const on = await db().connect()
  try { await on.query("begin"); const done = await work(on); await on.query("commit"); return done } catch (e) { await on.query("rollback"); throw e } finally { on.release() }
}
