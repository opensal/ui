"use server"

import { source } from "@/data"
import { JOB_IDS, type NewClinic } from "@/data/team"
import { email, one, some, text } from "@/lib/check"
import { startSession } from "@/lib/session"

/** Opens the clinic and signs its owner in. Limit how often one visitor may do this. */
export async function createClinic(c: NewClinic) {
  if (!Array.isArray(c.invites) || c.invites.length > 50) throw new Error("Bad request")
  await source().createClinic({ person: some(c.person, 100), email: email(c.email), clinic: some(c.clinic, 100), kind: some(c.kind, 40), place: some(c.place, 60), rooms: text(c.rooms, 20), signedAs: some(c.signedAs, 100), invites: c.invites.map((i) => ({ name: some(i.name, 100), email: email(i.email), job: one(i.job, JOB_IDS) })) })
  await startSession("main")
}
