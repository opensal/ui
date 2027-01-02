import "server-only"

import { source } from "@/data"
import { some } from "./check"
import { getSession, isClinic, realSignIn, sampleAllowed, type StaffMember } from "./session"
import { appUrl } from "./address"
import { fromPhone } from "./their-headers"

/*
 * SIGNING IN FROM THE PROVIDER APP. The same accounts, the same two steps, the same rights and the same log as in the browser.
 * The app keeps the session behind the phone's own lock and sends it in the Authorization header. A cookie counts for nothing here, so no website can ask in somebody's name.
 */
type Why = "SIGNED_OUT" | "LOCKED" | "NOT_ALLOWED" | "NEEDS_PROOF" | "NOT_FOUND" | "FAILED"
/** Says no to the app, in a word it knows. */
export class No extends Error { constructor(readonly why: Why) { super(why) } }
export type PhoneStaff = { id: string; name: string; job: string; clinic: string; place: string; places: string[]; email: string; lockAfter: number; locked?: boolean }

const JAR = /^(?:__Secure-)?clinic\.(?:session_token|two_factor)$/, TICKET = /^(?:__Secure-)?clinic\.better-auth-passkey=[\w.%~+/=-]+$/, SAMPLE = /^sample-clinic$/, PAIR = /^[\w.-]+=[\w%.~+/=-]+$/
const pack = (jar: Map<string, string>) => Buffer.from([...jar].map(([k, v]) => `${k}=${v}`).join("; ")).toString("base64url")
function unpack(word: string | null) {
  const m = /^Bearer ([\w-]{1,4000})$/.exec(word ?? ""), jar = new Map<string, string>(), mine = realSignIn() ? JAR : SAMPLE
  if (m) for (const pair of Buffer.from(m[1], "base64url").toString().split("; ")) { const at = pair.indexOf("="); if (PAIR.test(pair) && mine.test(pair.slice(0, at))) jar.set(pair.slice(0, at), pair.slice(at + 1)) }
  return jar
}
/** The headers of the phone, with its session where the rest of the app looks for one. */
export function headersOf(request: Request) {
  const h = new Headers(request.headers), jar = unpack(h.get("authorization")); h.delete("authorization"); h.delete("cookie")
  if (jar.size) h.set("cookie", [...jar].map(([k, v]) => `${k}=${v}`).join("; ")); return h
}

/** One of the few parts of Better Auth a phone needs, asked from here. It gives back what the phone has to keep. A question for a passkey also gives a ticket, which has to come back with the answer. */
async function better(path: string, body?: object, ticket = "") {
  const { auth } = await import("./auth"), url = appUrl(), mine = fromPhone.getStore()!, h = new Headers({ "content-type": "application/json", origin: new URL(url).origin })
  for (const k of ["cookie", "user-agent", process.env.IP_HEADER || "x-forwarded-for"]) { const v = mine.get(k); if (v) h.set(k, v) }
  if (TICKET.test(ticket)) h.set("cookie", [h.get("cookie"), ticket].filter(Boolean).join("; "))
  const r = await auth().handler(new Request(`${url}/api/auth/${path}`, { method: body ? "POST" : "GET", headers: h, ...(body && { body: JSON.stringify(body) }) })), jar = unpack(`Bearer ${pack(new Map((mine.get("cookie") ?? "").split("; ").filter(Boolean).map((p) => [p.slice(0, p.indexOf("=")), p.slice(p.indexOf("=") + 1)])))}`)
  let asked = ""
  for (const line of r.headers.getSetCookie()) { const [pair] = line.split(";"); if (TICKET.test(pair)) asked = pair; const at = pair.indexOf("="), name = pair.slice(0, at), value = pair.slice(at + 1); if (!JAR.test(name)) continue; if (!value || /max-age=0/i.test(line)) jar.delete(name); else jar.set(name, value) }
  return { status: r.status, ok: r.ok, body: (await r.json().catch(() => null)) as Record<string, unknown> | null, session: pack(jar), jar, ticket: asked }
}
const cookieOf = (jar: Map<string, string>) => [...jar].map(([k, v]) => `${k}=${v}`).join("; ")
const real = async () => { if (!realSignIn()) throw new No("NOT_ALLOWED"); return import("./real-session") }
const JOB = { clinician: "Clinician", nurse: "Nurse", "front-desk": "Front desk" } as const, PLACES = ["Main Street", "Riverside"]

/** Who is signed in on this phone. A phone starts at the first location, and can choose another one. */
export async function who(): Promise<PhoneStaff | null> {
  if (!realSignIn()) { const me = await getSession(); return me && { id: me.id, name: me.name, job: JOB[me.role], clinic: me.clinic.name, place: me.clinic.place, places: PLACES, email: "dr.test@example.com", lockAfter: 5 } }
  const r = await real(); let l = await r.look()
  if (l.at === "place") { await r.choosePlace(l.places[0]); l = await r.look() }
  if (l.at === "locked") { const c = await r.cardOf(l.person.user); return c && { ...c, email: l.person.email, locked: true } }
  return l.at === "in" ? { id: l.who.id, name: l.who.name, job: JOB[l.who.role], clinic: l.who.clinic.name, place: l.who.clinic.place, places: l.places, email: l.person.email, lockAfter: 5 } : null
}
/** Who is asking for a record. The same rule as in the browser: signed in with both steps, not locked, and still working here. */
export async function person(): Promise<StaffMember> {
  if (realSignIn()) { const r = await real(), at = (await r.look()).at; if (at === "locked") throw new No("LOCKED"); if (at === "place") await who() }
  const me = await getSession(); if (!me) throw new No("SIGNED_OUT"); if (realSignIn()) await (await real()).seen(); return me
}

const WRONG = "The email or the password isn’t right.", WAIT = "Too many tries. Wait 15 minutes.", NUMBERS = "Those numbers aren’t right. Look at your app again.", CODE = "That code isn’t right, or it was used before.", KEY = "That passkey didn’t work. Try again, or use your password."
const said = (words?: string, session?: string) => ({ ...(words && { said: words }), ...(session !== undefined && { session }) })
/** After both steps: only somebody who works here comes in. */
async function enter(r: Awaited<ReturnType<typeof better>>) {
  const h = new Headers(fromPhone.getStore()); h.set("cookie", cookieOf(r.jar))
  return fromPhone.run(h, async () => { const s = await real(), at = (await s.look()).at; if (at === "in" || at === "place") return said(undefined, r.session); await s.leave(); return said(at === "off" ? "Your access was turned off. Ask the owner of your clinic." : "Finish opening your account on a computer first.", "") })
}
const sampleIn = async (code: string) => (code === "000000" ? said(NUMBERS) : said(undefined, pack(new Map([["sample-clinic", "main"]]))))
const word = (v: unknown, max = 128) => { if (typeof v !== "string" || !v || v.length > max) throw new Error("Bad request"); return v }

/** What to hand to the phone's own passkey window. Nothing in it is a secret. */
const question = (r: Awaited<ReturnType<typeof better>>) => {
  if (r.ok && r.body && r.ticket) return { question: r.body, ticket: r.ticket }
  if (r.status === 429) return said(WAIT)
  throw new No(r.status === 401 ? "SIGNED_OUT" : r.body?.code === "NEEDS_PROOF" ? "NEEDS_PROOF" : r.status === 403 ? "NOT_ALLOWED" : "FAILED")
}
/** What the passkey window gave back. Better Auth checks every word of it. */
const reply = (v: unknown) => { if (typeof v !== "object" || v === null || Array.isArray(v) || typeof (v as { id?: unknown }).id !== "string") throw new Error("Bad request"); return v as { id: string } }

/** What the app can ask about signing in. `session` is what it has to keep from now on; an empty one means nothing. */
export const DOOR: Record<string, (x: Record<string, unknown>) => Promise<unknown>> = {
  who,
  async password(x) {
    const email = word(x.email, 254), password = word(x.password)
    if (!realSignIn()) return sampleAllowed() ? { next: "app", session: "" } : { wrong: "The sample sign-in is off here." }
    const r = await better("sign-in/email", { email, password })
    if (!r.ok) return { wrong: r.status === 429 ? WAIT : r.status === 403 ? "Open the link in our email first." : WRONG }
    // Somebody with only a passkey can use a backup code here, on the same page.
    const ways = r.body?.twoFactorMethods, app = Array.isArray(ways) && ways.includes("totp")
    return { next: !r.body?.twoFactorRedirect ? "set-up" : x.passkeys === true && !app ? "passkey" : "app", session: r.session }
  },
  async code(x) { const code = word(x.code, 6); if (!realSignIn()) return sampleIn(code); const r = await better("two-factor/verify-totp", { code }); return r.ok ? enter(r) : said(r.status === 429 ? WAIT : NUMBERS) },
  async backup(x) { const code = word(x.code, 40); if (!realSignIn()) return sampleIn(code); const r = await better("two-factor/verify-backup-code", { code }); return r.ok ? enter(r) : said(r.status === 429 ? WAIT : CODE) },
  /** Signing in, opening a locked app and showing once more that it is them all start with the same question. */
  async "passkey-ask"() { await real(); return question(await better("passkey/generate-authenticate-options")) },
  async "passkey-in"(x) {
    const r = await real(), it = reply(x.reply), l = await r.look()
    // Somebody who is signed in, or typed a password, can only go on with a passkey of their own.
    if (l.at !== "none" && !(await r.isPasskeyOf(it.id, l.person.user))) return said("That passkey belongs to another account.")
    const b = await better("passkey/verify-authentication", { response: it }, word(x.ticket, 2000)); return b.ok ? enter(b) : said(b.status === 429 ? WAIT : KEY)
  },
  /** A passkey for this phone. Better Auth's own rule holds: the first second step, or right after showing that it is them. See lib/auth.ts. */
  async "passkey-make"() { await real(); return question(await better("passkey/generate-register-options")) },
  async "passkey-keep"(x) { await real(); const r = await better("passkey/verify-registration", { response: reply(x.reply), name: word(x.name, 60) }, word(x.ticket, 2000)); if (r.body?.code === "NEEDS_PROOF") throw new No("NEEDS_PROOF"); return said(r.ok ? undefined : "The passkey wasn’t saved. Try again.") },
  /** The answer never says whether the email is known. */
  async forgot(x) { if (realSignIn()) await better("request-password-reset", { email: word(x.email, 254), redirectTo: "/sign-in/new-password" }) },
  async "start-app"(x) {
    await real(); const r = await better("two-factor/enable", { password: word(x.password) }); if (!r.ok || typeof r.body?.totpURI !== "string") throw new No("FAILED")
    return { link: r.body.totpURI, key: new URL(r.body.totpURI).searchParams.get("secret") ?? "", codes: r.body.backupCodes, session: r.session }
  },
  async unlock(x) { const p = word(x.password); if (!realSignIn()) return said(p === "wrong" ? "That password isn’t right." : undefined); return said((await (await real()).unlock(p)) ? undefined : "That password isn’t right.") },
  /** Keeps the hash of this phone's own word, right after signing in. */
  async "keep-phone"(x) { if (realSignIn() && !(await (await real()).keepPhone(word(x.key, 200)))) throw new No("NEEDS_PROOF") },
  async "unlock-here"(x) { if (realSignIn() && !(await (await real()).byPhone(word(x.key, 200), "unlock"))) return said("Use your password this time.") ; return {} },
  async "prove-here"(x) { if (realSignIn() && !(await (await real()).byPhone(word(x.key, 200), "prove"))) return said("Use the six numbers this time."); return {} },
  async prove(x) { const code = word(x.code, 6); if (!realSignIn()) return said(code === "000000" ? NUMBERS : undefined); return said((await (await real()).prove(code)) ? undefined : NUMBERS) },
  async lock() { if (realSignIn()) await (await real()).lockNow() },
  async "choose-place"(x) { const place = some(x.place); if (realSignIn()) { await person(); await (await real()).choosePlace(place); return {} } const id = place === "Riverside" ? "riverside" : "main"; if (!isClinic(id)) throw new No("NOT_FOUND"); return { session: pack(new Map([["sample-clinic", id]])) } },
  async methods() { const s = await source().settings(await person()); return { password: s.passwordChanged, passkeys: s.passkeys.map((p) => ({ id: p.id, name: p.name, detail: p.added })), app: s.signInApp, devices: s.devices } },
  async "remove-passkey"(x) { await source().changeSettings(await person(), { do: "no-passkey", id: some(x.id, 60) }); return {} },
  async "sign-out-device"(x) { await source().changeSettings(await person(), { do: "sign-out", device: some(x.id, 60) }); return {} },
  async "sign-out"() { if (realSignIn()) await (await real()).leave() },
}
