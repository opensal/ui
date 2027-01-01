import { rows } from "@/lib/db"
import { realSignIn } from "@/lib/session"

export const dynamic = "force-dynamic"
/** For the host: is the app up, and does its database answer? Anybody can ask, so it says nothing else. */
export async function GET() {
  let ok = true
  if (realSignIn()) ok = await Promise.race([rows("select 1").then(() => true, () => false), new Promise<boolean>((done) => setTimeout(() => done(false), 3000))])
  return Response.json({ ok }, { status: ok ? 200 : 503 })
}
