// The browser's or phone's side of server.ts. It holds no keys: it only knows your own server's address.
import { fail, type ClinicalAdapter, type Operation, type Result } from "./adapter"

export interface HttpOptions {
  /** Your own route: "/api/clinical". On a phone, the full https address. */
  url: string
  /** For a phone, where there is no cookie: the person's own session, read fresh for each call. Never a service key. */
  headers?: () => Record<string, string> | Promise<Record<string, string>>
  fetch?: typeof fetch
}

export function createHttpAdapter({ url, headers, fetch: send = (...a) => fetch(...a) }: HttpOptions): ClinicalAdapter {
  if (/^http:\/\/(?!localhost|127\.0\.0\.1|10\.0\.2\.2)/i.test(url)) throw new Error("Use https. Patient records can't travel in the clear.")
  // Everything goes in the body, so no name or id ends up in an address, a log or a history.
  const call = (operation: Operation, count: number) => async (...all: unknown[]): Promise<Result<never>> => {
    const args = all.slice(0, count), signal = (all[count] as { signal?: AbortSignal } | undefined)?.signal
    try {
      const response = await send(url, { method: "POST", credentials: "same-origin", redirect: "error", cache: "no-store", referrerPolicy: "no-referrer", signal, headers: { "content-type": "application/json", ...(await headers?.()) }, body: JSON.stringify({ operation, args: args.map((a) => a ?? null) }) })
      const result = (await response.json()) as Result<never>
      if (result?.ok === true || (result?.ok === false && result.error?.kind)) return result
      return fail({ kind: "unreachable" })
    } catch { return fail({ kind: "unreachable" }) }
  }
  return {
    capabilities: call("capabilities", 0), services: call("services", 0), patient: call("patient", 1), list: call("list", 3), add: call("add", 4), withdraw: call("withdraw", 3), saveVitals: call("saveVitals", 3), acknowledge: call("acknowledge", 4),
    consentWording: call("consentWording", 2), answerConsent: call("answerConsent", 4), withdrawConsent: call("withdrawConsent", 3), setGoalMet: call("setGoalMet", 3), setTask: call("setTask", 3), slots: call("slots", 2), book: call("book", 3), cancelVisit: call("cancelVisit", 2),
    saveNote: call("saveNote", 4), sendNote: call("sendNote", 5), takeBackNote: call("takeBackNote", 2), viewed: call("viewed", 2),
  }
}
