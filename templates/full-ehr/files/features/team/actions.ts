"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { JOB_IDS, REACH, RIGHT_IDS, RULES, type DayHours, type Invite, type Reach, type Right, type Rule } from "@/data/team"
import { email, many, one, some, text, yes } from "@/lib/check"
import { checkPassword, requireSession } from "@/lib/session"

const REACHES = Object.keys(REACH) as Reach[], placesNow = async () => (await source().clinicCard()).places.map((p) => p.name)
const done = () => revalidatePath("/team")

export async function sendInvite(i: Invite) {
  const me = await requireSession(), places = many(i.places, await placesNow())
  if (!places.length) throw new Error("Bad request")
  await source().invite(me, { job: one(i.job, JOB_IDS), name: some(i.name, 100), email: email(i.email), phone: text(i.phone, 30), start: some(i.start, 40), until: text(i.until, 40), mentor: text(i.mentor, 100), rights: many(i.rights, RIGHT_IDS), reach: one(i.reach, REACHES), sensitive: yes(i.sensitive), places, npi: text(i.npi, 10), license: { state: text(i.license.state, 40), number: text(i.license.number, 40), ends: text(i.license.ends, 40) }, credentials: text(i.credentials, 40), specialty: text(i.specialty, 60), prescribes: yes(i.prescribes), words: text(i.words, 1000), by: one(i.by, ["email", "text"]) }); done()
}
export async function sendInvites(list: { name: string; email: string; job: string }[], places: string[], start: string) {
  if (!Array.isArray(list) || !list.length || list.length > 50) throw new Error("Bad request")
  const me = await requireSession(), at = many(places, await placesNow()), when = some(start, 40), { rightsOf } = await import("@/data/team")
  const all = list.map((p) => { const job = one(p.job, JOB_IDS); return { job, name: some(p.name, 100), email: email(p.email), phone: "", start: when, until: "", mentor: "", rights: rightsOf(job), reach: (job === "desk" || job === "billing" ? "names" : "all") as Reach, sensitive: false, places: at, npi: "", license: { state: "", number: "", ends: "" }, credentials: "", specialty: "", prescribes: job === "clinician", words: "", by: "email" as const } })
  for (const i of all) await source().invite(me, i)
  done()
}
export async function sendInviteAgain(id: string, to: string) { await source().sendInviteAgain(await requireSession(), some(id), email(to)); done() }
export async function cancelInvite(id: string) { await source().cancelInvite(await requireSession(), some(id)); done() }
export async function approveLicense(id: string, can: { sign: boolean; prescribe: boolean }) { await source().approveLicense(await requireSession(), some(id), { sign: yes(can.sign), prescribe: yes(can.prescribe) }); done() }
export async function changeAccess(id: string, x: { job: string; rights: Right[]; reach: string; reason: string }) { await source().changeAccess(await requireSession(), some(id), { job: one(x.job, JOB_IDS), rights: many(x.rights, RIGHT_IDS), reach: one(x.reach, REACHES), reason: some(x.reason, 500) }); done() }
export async function turnOff(id: string, x: { patientsTo: string; inboxTo: string; reason: string }) { await source().turnOff(await requireSession(), some(id), { patientsTo: some(x.patientsTo), inboxTo: some(x.inboxTo), reason: some(x.reason) }); done() }
export async function resetSignIn(id: string) { await source().resetSignIn(await requireSession(), some(id)); done() }
export async function turnOn(id: string) { await source().turnOn(await requireSession(), some(id)); done() }
export async function noteTo(id: string, words: string) { await source().noteTo(await requireSession(), some(id), some(words, 2000)) }
export async function addJob(name: string, rights: Right[]) { await source().addJob(await requireSession(), some(name, 60), many(rights, RIGHT_IDS)); done() }
export async function setRule(rule: string, on: boolean) { await source().setRule(await requireSession(), one(rule, Object.keys(RULES) as Rule[]), yes(on)); done() }
export async function setHours(id: string, hours: DayHours[], newPatients: boolean) { if (!Array.isArray(hours) || hours.length > 7) throw new Error("Bad request"); await source().setHours(await requireSession(), some(id), hours.map((h) => ({ day: some(h.day, 10), open: yes(h.open), from: text(h.from, 10), to: text(h.to, 10) })), yes(newPatients)); done() }
export async function handOver(id: string, password: string) { const me = await requireSession(); if (!(await checkPassword(me, some(password)))) throw new Error("Wrong password"); await source().handOver(me, some(id)) }
