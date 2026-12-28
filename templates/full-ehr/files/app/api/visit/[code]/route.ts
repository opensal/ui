import { cookies } from "next/headers"
import { source } from "@/data"

/** What the patient's page may know now. Without the key of this visit there is no answer. */
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params, key = (await cookies()).get(`visit-${code}`)?.value, room = key ? await source().patientRoom(code, key) : null
  return room ? Response.json(room) : new Response(null, { status: 404 })
}
