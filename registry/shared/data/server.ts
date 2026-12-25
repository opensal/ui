// Runs on your server, between the blocks and your backend, so keys and tokens never reach a browser or a phone.
// It takes a web standard Request and gives a Response, so it fits Next.js route handlers, Hono, Deno, Bun and Workers.
import { attempt, fail, type AdapterError, type ClinicalAdapter, type Context, type Operation, type Result } from "./adapter"

/** Every call it can pass on, and whether the first argument is a patient. */
const OPERATIONS: Record<Operation, boolean> = { capabilities: false, services: false, patient: true, list: true, add: true, withdraw: true, saveVitals: true, acknowledge: true, consentWording: true, answerConsent: true, withdrawConsent: true, setGoalMet: true, setTask: true, slots: true, book: true, cancelVisit: true, saveNote: true, sendNote: true, takeBackNote: true, viewed: true }
/** How many arguments each call has, without the context. The context only ever comes from `authorize`. */
const ARGUMENTS: Record<Operation, number> = { capabilities: 0, services: 0, patient: 1, list: 3, add: 4, withdraw: 3, saveVitals: 3, acknowledge: 4, consentWording: 2, answerConsent: 4, withdrawConsent: 3, setGoalMet: 3, setTask: 3, slots: 2, book: 3, cancelVisit: 2, saveNote: 4, sendNote: 5, takeBackNote: 2, viewed: 2 }
const STATUS: Record<AdapterError["kind"], number> = { not_found_or_not_permitted: 404, unsupported: 501, conflict: 409, invalid: 422, rate_limited: 429, signed_out: 401, unreachable: 503 }

export interface HandlerOptions {
  /**
   * Check who is asking and whether they may do this for this patient. Read the session from the request, not from what
   * the call says. Return null to refuse. A refusal looks the same as a record that doesn't exist.
   */
  authorize: (request: Request, call: { operation: Operation; patientId?: string }) => Promise<{ adapter: ClinicalAdapter; context?: Context } | null>
  /** Other sites that may call this, like "https://portal.example". Your own site always may. Behind a proxy that
   *  changes the address, add your public one here. */
  origins?: string[]
  /** Bytes. The default is 64 KB. */
  maxBody?: number
  /** Told that something broke. It never gets the patient, the record or the error's text. */
  onError?: (operation: Operation | "unknown") => void
}

function answer(result: Result<unknown>) {
  return new Response(JSON.stringify(result), { status: result.ok ? 200 : STATUS[result.error.kind], headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } })
}
async function readBody(request: Request, max: number): Promise<string | null> {
  const reader = request.body?.getReader(), parts: Uint8Array[] = []
  let size = 0
  while (reader) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > max) { await reader.cancel(); return null }
    parts.push(value)
  }
  const all = new Uint8Array(size); let at = 0
  for (const p of parts) { all.set(p, at); at += p.byteLength }
  return new TextDecoder().decode(all)
}

export function createClinicalHandler({ authorize, origins = [], maxBody = 65536, onError }: HandlerOptions) {
  return async (request: Request): Promise<Response> => {
    const bad = (message: string) => answer(fail({ kind: "invalid", message }))
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } })
    // Another site can make a browser send a form with the person's cookies. It can't send JSON without asking first.
    if (!/^application\/json\b/i.test(request.headers.get("content-type") ?? "")) return bad("Send JSON.")
    const origin = request.headers.get("origin")
    if (origin && origin !== new URL(request.url).origin && !origins.includes(origin)) return answer(fail({ kind: "not_found_or_not_permitted" }))
    let operation: Operation | "unknown" = "unknown"
    try {
      const text = await readBody(request, maxBody)
      if (text === null) return bad("That is too long.")
      let call: { operation?: unknown; args?: unknown } | null
      try { call = JSON.parse(text) as typeof call } catch { return bad("Send JSON.") }
      if (!call || typeof call.operation !== "string" || !Object.hasOwn(OPERATIONS, call.operation) || !Array.isArray(call.args) || call.args.length > ARGUMENTS[call.operation as Operation]) return bad("That call is not known.")
      const name = (operation = call.operation as Operation), args = call.args as unknown[], patientId = args[0]
      if (OPERATIONS[name] && (typeof patientId !== "string" || !patientId || patientId.length > 200)) return bad("Say which patient.")
      const allowed = await authorize(request, { operation: name, ...(OPERATIONS[name] && { patientId: patientId as string }) })
      if (!allowed) return answer(fail({ kind: "not_found_or_not_permitted" }))
      const run = allowed.adapter[name] as ((...all: unknown[]) => Promise<Result<unknown>>) | undefined
      if (!run) return answer(fail({ kind: "unsupported" }))
      // Fill what was left out, so what the caller sent can never land where the context goes.
      const full = Array.from({ length: ARGUMENTS[name] }, (_, i) => args[i] ?? undefined)
      let broke = false
      const result = await attempt(async () => { try { return await run.call(allowed.adapter, ...full, { ...allowed.context, signal: request.signal }) } catch (e) { broke = true; throw e } })
      if (broke) onError?.(name)
      return answer(result)
    } catch { onError?.(operation); return answer(fail({ kind: "unreachable" })) }
  }
}
