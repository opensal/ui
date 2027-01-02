import { source } from "@/data"
import { getSession } from "@/lib/session"
import { MOST_UPLOAD } from "@/lib/upload"

// Pictures of insurance cards. The sample keeps the last 40 in memory: put them in your own private storage.
type Card = { type: string; bytes: ArrayBuffer }
const place = globalThis as typeof globalThis & { sampleCards?: Map<string, Card> }, cards = (place.sampleCards ??= new Map()), TYPES = ["image/jpeg", "image/png", "image/webp"], MOST = MOST_UPLOAD
type Where = { params: Promise<{ patient: string; coverage: string; side: string }> }
/** Null for somebody who may not see this patient. */
async function allowed({ params }: Where) { const me = await getSession(), { patient, coverage, side } = await params; if (!me || (side !== "front" && side !== "back") || coverage.length > 80) return null; return (await source().insuranceOf(me, patient)) ? `${patient}/${coverage}/${side}` : null }
export async function GET(_: Request, where: Where) {
  const key = await allowed(where), card = key ? cards.get(key) : undefined; if (!card) return new Response(null, { status: 404 })
  return new Response(card.bytes, { headers: { "content-type": card.type, "cache-control": "private, no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'" } })
}
export async function POST(request: Request, where: Where) {
  // Only from our own pages: another site can't add a picture with somebody's sign-in.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 })
  const key = await allowed(where), type = request.headers.get("content-type") ?? ""; if (!key) return new Response(null, { status: 404 })
  if (!TYPES.includes(type) || Number(request.headers.get("content-length") ?? MOST + 1) > MOST) return new Response(null, { status: 400 })
  const bytes = await request.arrayBuffer(); if (!bytes.byteLength || bytes.byteLength > MOST) return new Response(null, { status: 400 })
  cards.delete(key); cards.set(key, { type, bytes }); if (cards.size > 40) cards.delete(cards.keys().next().value!)
  return Response.json({ href: `/api/card/${key.split("/").map(encodeURIComponent).join("/")}?v=${Date.now()}` })
}
