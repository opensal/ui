"use server"

import { people } from "@/data"
import { JOB_IDS, type NewClinic } from "@/data/team"
import { email, one, some, text } from "@/lib/check"
import { realSignIn, startSession } from "@/lib/session"

/** The account of the owner. It says nothing about whether the email was known already. */
export async function startAccount(name: string, at: string, password: string) { if (!realSignIn()) return; await (await import("@/data/staff")).startClinic(some(name, 100), email(at), typeof password === "string" ? password : "") }
/** Opens the clinic and signs its owner in. */
export async function createClinic(c: NewClinic) {
  if (!Array.isArray(c.invites) || c.invites.length > 50) throw new Error("Bad request")
  const s = realSignIn() ? await (await import("@/lib/real-session")).look() : null, person = s?.at === "new" && !s.staff ? s.person : null
  await people().createClinic({ person: some(c.person, 100), npi: text(c.npi ?? "", 10), ...(c.license && { license: { state: text(c.license.state, 40), number: text(c.license.number, 40), ends: text(c.license.ends, 40) } }), email: email(c.email), clinic: some(c.clinic, 100), kind: some(c.kind, 40), place: some(c.place, 60), rooms: text(c.rooms, 20), signedAs: some(c.signedAs, 100), invites: c.invites.map((i) => ({ name: some(i.name, 100), email: email(i.email), job: one(i.job, JOB_IDS) })) }, person)
  if (!realSignIn()) await startSession("main")
}
