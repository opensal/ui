import { RECORDS } from "@/data/phone"
import { DOOR, headersOf, No } from "@/lib/phone"
import { whyRefused } from "@/lib/refused"
import { fromPhone } from "@/lib/their-headers"

const CODE: Record<string, number> = { SIGNED_OUT: 401, LOCKED: 423, NOT_ALLOWED: 403, NEEDS_PROOF: 403, NOT_FOUND: 404 }
/** Words from speech take a moment. */
export const maxDuration = 75
/** The most letters in one question. A stretch of speech is bigger than words. */
const MOST = 100_000, SOUND = 1_800_000
const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } })
/** Every question of the Provider app. It says what went wrong in one word, and never why in detail. */
export async function POST(request: Request, { params }: { params: Promise<{ area: string; what: string }> }) {
  const { area, what } = await params, all = area === "door" ? DOOR : area === "records" ? RECORDS : null
  if (!all || !Object.hasOwn(all, what)) return answer({ error: "NOT_FOUND" }, 404)
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer({ error: "FAILED" }, 415)
  let asked: Record<string, unknown>
  try { const words = await request.text(); if (words.length > (area === "records" && what === "heard" ? SOUND : MOST)) return answer({ error: "FAILED" }, 413); asked = JSON.parse(words); if (typeof asked !== "object" || asked === null || Array.isArray(asked)) throw new Error() } catch { return answer({ error: "FAILED" }, 400) }
  try { return answer({ it: (await fromPhone.run(headersOf(request), () => all[what](asked))) ?? null }) } catch (e) {
    const why = e instanceof No ? e.why : ["NOT_ALLOWED", "NEEDS_PROOF"].includes(whyRefused(e)) ? whyRefused(e) : "FAILED"
    // The kind of mistake, and never its words: they could hold something about a patient.
    if (why === "FAILED") console.error(`phone ${area}/${what} failed`, e instanceof Error ? e.name : "")
    return answer({ error: why }, CODE[why] ?? 500)
  }
}
