import { source } from "@/data"
import { getSession } from "@/lib/session"

/** The room as it is now. The page asks every few seconds while a call is open. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getSession()
  if (!me) return new Response(null, { status: 401 })
  const room = await source().room(me, (await params).id)
  return room ? Response.json(room) : new Response(null, { status: 404 })
}
