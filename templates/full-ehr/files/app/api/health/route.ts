import { rows } from "@/lib/db"
import { realSignIn } from "@/lib/session"

export const dynamic = "force-dynamic"
/** For the host: is the app up, and does its database answer? Anybody can ask, so it says nothing else. */
export async function GET() {
  let ok = true
  // A setting that is missing counts too: without it nobody can sign in.
  if (realSignIn()) ok = (await import("@/lib/auth").then((a) => !!a.auth()).catch((e) => { console.error(e instanceof Error ? e.message : "The sign-in can't start"); return false })) && await Promise.race([rows("select 1").then(() => true, () => false), new Promise<boolean>((done) => setTimeout(() => done(false), 3000))])
  return Response.json({ ok }, { status: ok ? 200 : 503 })
}
