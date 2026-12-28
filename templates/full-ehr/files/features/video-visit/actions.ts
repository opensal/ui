"use server"

import { cookies } from "next/headers"
import { source } from "@/data"
import { date, one, some, text } from "@/lib/check"

// The patient has no account. The link and a key in a cookie that scripts can't read stand for them, for this one visit.
const CODE = /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/
const codeOf = (v: unknown) => { const c = some(v, 20); if (!CODE.test(c)) throw new Error("Bad request"); return c }
const keyOf = async (code: string) => (await cookies()).get(`visit-${code}`)?.value ?? ""

/** False for a wrong name, a wrong birth date and a link that stopped working. It never says which. */
export async function enter(code: string, x: { name: string; born: string; phone: string; place: string }) {
  const c = codeOf(code), got = await source().patientEnter(c, some(x.name, 100), date(x.born), { phone: text(x.phone, 30), place: one(x.place, ["Home", "Work or school", "Somewhere else"]) })
  if (!got) return false
  ;(await cookies()).set(`visit-${c}`, got.key, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 6 * 3600 })
  return true
}
export async function agree(code: string, name: string) { const c = codeOf(code); await source().patientStep(c, await keyOf(c), { do: "agree", name: some(name, 100) }) }
export async function cameraWorks(code: string) { const c = codeOf(code); await source().patientStep(c, await keyOf(c), { do: "ready" }) }
export async function tell(code: string, words: string) { const c = codeOf(code); await source().patientStep(c, await keyOf(c), { do: "say", words: some(words, 2000) }) }
export async function askInterpreter(code: string) { const c = codeOf(code); await source().patientStep(c, await keyOf(c), { do: "interpreter" }) }
export async function leave(code: string) { const c = codeOf(code); await source().patientStep(c, await keyOf(c), { do: "leave" }) }
export async function myTicket(code: string) { const c = codeOf(code); return source().patientTicket(c, await keyOf(c)) }
