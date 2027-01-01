import "server-only"

import { createHash, timingSafeEqual } from "node:crypto"
import { cache } from "react"

import { JOBS, RIGHT_IDS, RULES, type Job, type Reach, type Right } from "@/data/team"
import { auth, PROOF, secondSteps } from "./auth"
import { rows } from "./db"
import type { StaffMember } from "./session"
import { note } from "./staff-log"
import { theirHeaders } from "./their-headers"

const hash = (word: string) => createHash("sha256").update(word).digest("hex"), same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))
const MINUTE = 60_000, LOCK = 15, LOCK_SOON = 5
export type Person = { user: string; email: string; name: string }
type Row = { id: string; clinic_id: string; clinic: string; name: string; initials: string; job: Job; owner: boolean; npi: string | null; places: string[]; rights: Right[]; reach: Reach; state: string; license_checked: boolean; license: { ends?: string } | null; ended: boolean; rules: Record<string, boolean> }
type Looked =
  | { at: "none" }
  /** The password was right, and nothing opens yet: the second step is missing. */
  | { at: "half"; person: Person; has: { app: boolean; passkey: boolean } }
  /** Signed in with both steps, but not somebody who works here yet: opening a clinic, or joining one. */
  | { at: "new"; person: Person; staff?: string }
  | { at: "off"; person: Person }
  | { at: "locked"; person: Person; initials: string; has: { app: boolean; passkey: boolean } }
  | { at: "place"; person: Person; places: string[] }
  | { at: "in"; person: Person; who: StaffMember; places: string[] }

/** What a clinician may do before somebody looked at their license, or after it ended: everything but signing and prescribing. */
const rightsNow = (r: Row): Right[] => { const all = r.owner ? [...RIGHT_IDS] : r.rights.filter((x) => RIGHT_IDS.includes(x)); const ends = Date.parse(r.license?.ends ?? ""); return r.job === "clinician" && r.license_checked && !(ends + 864e5 < Date.now()) ? all : all.filter((x) => x !== "sign" && x !== "prescribe") }
const minutes = (rules: Record<string, boolean>) => ((rules.lock ?? false) ? LOCK_SOON : LOCK)
const session = cache(async () => { const s = await auth().api.getSession({ headers: await theirHeaders() }); return s && new Date(s.session.expiresAt) > new Date() ? s : null })
const staffOf = cache(async (user: string) => (await rows<Row>(`select s.*, s.places, c.name clinic, c.rules, coalesce(s.until < current_date, false) ended from staff s join clinic c on c.id = s.clinic_id where s.user_id = $1`, [user]))[0])

/** Looks at the session, and at the person's own line in `staff`, once for every request. Nothing about rights is kept in the cookie. */
export const look = cache(async (): Promise<Looked> => {
  const s = await session(); if (!s) return { at: "none" }
  const person = { user: s.user.id, email: s.user.email, name: s.user.name }
  if (!s.session.strong) return { at: "half", person, has: await secondSteps(person.user) }
  const r = await staffOf(person.user)
  if (!r || r.state === "joining" || r.state === "invited") return { at: "new", person, ...(r && { staff: r.id }) }
  if (r.state !== "working" || r.ended) return { at: "off", person }
  if (Date.now() - new Date(s.session.seenAt ?? 0).getTime() > minutes(r.rules) * MINUTE) return { at: "locked", person, initials: r.initials, has: await secondSteps(person.user) }
  const place = r.places.find((p) => p === s.session.place) ?? (r.places.length === 1 ? r.places[0] : null)
  if (!place) return { at: "place", person, places: r.places }
  return { at: "in", person, places: r.places, who: { id: r.id, name: r.name, initials: r.initials, role: r.job === "clinician" ? "clinician" : r.job === "nurse" ? "nurse" : "front-desk", ...(r.npi && { npi: r.npi }), clinic: { id: r.clinic_id, name: r.clinic, place }, rights: rightsNow(r), reach: r.reach, owner: r.owner, proved: !!s.session.provedAt && Date.now() - new Date(s.session.provedAt).getTime() < PROOF } }
})
/** Somebody did something: the clock for locking starts again. Written at most every half minute. */
export const seen = cache(async () => { const s = await session(); if (s?.session.strong) await rows(`with t as (update session set "seenAt" = now() where token = $1 and "seenAt" < now() - interval '30 seconds' returning "userId") update staff set seen_at = now() where user_id = (select "userId" from t)`, [s.session.token]) })
export async function lockAfter() { const s = await session(), r = s && (await staffOf(s.user.id)); return r ? minutes(r.rules) : LOCK }
export async function choosePlace(place: string) { const s = await session(), r = s && (await staffOf(s.user.id)); if (!s?.session.strong || !r?.places.includes(place)) throw new Error("Bad request"); await rows(`update session set place = $2 where token = $1`, [s.session.token, place]) }

export async function leave() {
  const s = await session(); if (s) await note("signed-out", { user: s.user.id, headers: await theirHeaders() })
  await auth().api.signOut({ headers: await theirHeaders() })
}
/** Counts a try before it is checked, so many at the same moment don't help. After five wrong ones the session ends. */
async function counted(check: () => Promise<boolean>) {
  const s = await session(); if (!s?.session.strong) return false
  const [t] = await rows<{ tries: number }>(`update session set tries = tries + 1 where token = $1 returning tries`, [s.session.token])
  if (!t || t.tries > 5) { await rows(`delete from session where token = $1`, [s.session.token]); return false }
  const ok = await check(); if (ok) await rows(`update session set tries = 0 where token = $1`, [s.session.token]); else await note("wrong-second-step", { user: s.user.id, headers: await theirHeaders() })
  return ok
}
export const tryPassword = (password: string) => counted(async () => { try { return (await auth().api.verifyPassword({ body: { password }, headers: await theirHeaders() })).status } catch { return false } })
const tryCode = (code: string) => counted(async () => { const s = await session(); if (!s || !(await secondSteps(s.user.id)).app) return false; try { await auth().api.verifyTOTP({ body: { code }, headers: await theirHeaders() }); return true } catch { return false } })
/** Six numbers from the sign-in app, to show that it is really them. A passkey does the same by making a new session. */
export async function prove(code: string) { const s = await session(), ok = await tryCode(code); if (ok && s) await rows(`update session set "provedAt" = now(), "seenAt" = now() where token = $1`, [s.session.token]); return ok }
/** Opens a locked app again. The password is enough here, because the second step was made in this same session. */
export async function unlock(password: string) { const s = await session(), ok = await tryPassword(password); if (ok && s) { await rows(`update session set "seenAt" = now() where token = $1`, [s.session.token]); await note("unlocked", { user: s.user.id, headers: await theirHeaders() }) } return ok }
/** Looked at before a passkey is checked, so a colleague's passkey never turns one person's session into another's. */
export const isPasskeyOf = async (id: string, user: string) => (await rows(`select 1 from passkey where "credentialID" = $1 and "userId" = $2`, [id, user])).length > 0
/** Just enough to say whose locked app this is. */
export async function cardOf(user: string) { const r = await staffOf(user), s = await session(); return r ? { id: r.id, name: r.name, job: JOBS[r.job].name, clinic: r.clinic, place: s?.session.place ?? r.places[0], places: r.places, lockAfter: LOCK_SOON } : null }
/** The phone looked at the face or the finger, and only then gave the word it keeps behind it. That opens a locked app, or shows once more that it is them. */
export async function byPhone(key: string, forWhat: "unlock" | "prove") {
  const s = await session(), ok = !!s && await counted(async () => { const kept = s.session.deviceKey; return !!kept && same(kept, hash(key)) })
  if (ok && s) { await rows(forWhat === "prove" ? `update session set "provedAt" = now(), "seenAt" = now() where token = $1` : `update session set "seenAt" = now() where token = $1`, [s.session.token]); if (forWhat === "unlock") await note("unlocked", { user: s.user.id, headers: await theirHeaders() }) }
  return ok
}
/** Keeps the hash of a phone's word. Only right after both steps of signing in, so nobody can add one to an open phone they picked up. */
export async function keepPhone(key: string) { const l = await look(); if (l.at !== "in" || !l.who.proved || key.length < 40) return false; const s = await session(); if (s) await rows(`update session set "deviceKey" = $2 where token = $1`, [s.session.token, hash(key)]); return !!s }
export async function lockNow() { const s = await session(); if (s) await rows(`update session set "seenAt" = 'epoch' where token = $1`, [s.session.token]) }

/** Signs somebody out everywhere, at once. */
export const endAll = (user: string) => rows(`delete from session where "userId" = $1`, [user])
export const RULE_IDS = Object.keys(RULES)
