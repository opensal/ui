import "server-only"

import { rows } from "./db"
import { realSignIn } from "./session"

const place = globalThis as typeof globalThis & { sampleOnce?: Map<string, Promise<unknown>> }
/** Does something once for each key and person, and gives the same answer when a phone asks again because it never heard the first one. */
export async function once<T>(who: string, key: string, work: () => Promise<T>): Promise<T> {
  const id = `${who} ${key}`
  if (!realSignIn()) { const all = (place.sampleOnce ??= new Map()), was = all.get(id) as Promise<T> | undefined; if (was) return was; const now = work(); all.set(id, now); now.catch(() => all.delete(id)); return now }
  const [mine] = await rows(`insert into phone_once (id) values ($1) on conflict (id) do nothing returning id`, [id])
  if (!mine) { const [was] = await rows<{ done: boolean; answer: { it?: T } | null }>(`select done, answer from phone_once where id = $1`, [id]); if (!was?.done) throw new Error("Still busy with the first one"); return was.answer?.it as T }
  let answer: T
  try { answer = await work() } catch (e) { await rows(`delete from phone_once where id = $1`, [id]); throw e }
  await rows(`update phone_once set done = true, answer = $2 where id = $1`, [id, JSON.stringify({ it: answer })]); return answer
}
