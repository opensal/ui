"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { prescribing } from "@/data/connections"
import { LIST_PROBLEMS, LIST_RULES, REVIEWS, SCREENING, type SavedList, type ChartChange, type Exam, type NoteDraft, type OrderKind, type Screening } from "@/data/chart"
import { date, fields, minutes, one, some, text, yes } from "@/lib/check"
import { Refused } from "@/lib/refused"
import { requireSession } from "@/lib/session"
import { isUnread } from "@/lib/unread"

const KINDS: OrderKind[] = ["Lab", "Imaging", "Medication", "Procedure", "Vaccine", "Referral"], EXAMS: Exam[] = ["general", "heart", "lungs", "joints"], LEVELS = ["99212", "99213", "99214", "99215"]
/** 1990-01-31 as Jan 31, 1990. Null for a day that isn't one, or hasn't come yet. */
const longDate = (d: string) => { const at = new Date(`${d}T12:00:00Z`); return /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(at.getTime()) && at.toISOString().startsWith(d) && at <= new Date() ? new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(at) : null }
const done = () => revalidatePath("/", "layout")
const list = <T,>(v: unknown, max: number, each: (x: unknown) => T): T[] => { if (!Array.isArray(v) || v.length > max) throw new Error("Bad request"); return v.map(each) }

/** Takes any change to a chart apart and puts it together again from what is allowed. */
function clean(c: ChartChange): ChartChange {
  const kind = c.do
  switch (c.do) {
    case "review": return { do: c.do, what: one(c.what, REVIEWS), undo: yes(c.undo) }
    case "why-here": return { do: c.do, ...fields(c, { reason: "some", words: "words" }) }
    case "screening": { const what = one(c.what, Object.keys(SCREENING) as Screening[]); return { do: c.do, what, answer: one(c.answer, SCREENING[what].answers) } }
    case "vitals": return { do: c.do, ...fields(c, { pressure: "text", pulse: "text", temperature: "text", oxygen: "text", weight: "text", pain: "text" }) }
    case "allergy": return { do: c.do, ...fields(c, { name: "some", reaction: "some", severity: "some", from: "some" }) }
    case "problem": return { do: c.do, ...fields(c, { old: "text", name: "some", since: "text", state: "some", note: "words", today: "yes" }) }
    case "resolve": return { do: c.do, ...fields(c, { name: "some", ended: "some", toHistory: "yes" }) }
    case "stop-medicine": return { do: c.do, ...fields(c, { name: "some", why: "some", tellPharmacy: "yes" }) }
    case "refill": return { do: c.do, ...fields(c, { name: "some", count: "some", refills: "some" }) }
    case "refuse-refill": return { do: c.do, ...fields(c, { name: "some", why: "some", words: "words", offerVisit: "yes" }) }
    case "order": return { do: c.do, ...fields(c, { item: "some", because: "words" }) }
    case "prescribe": return { do: c.do, ...fields(c, { name: "some", how: "some", count: "some", refills: "some", words: "text", generic: "yes" }) }
    case "unorder": return { do: c.do, order: some(c.order) }
    case "order-code": return { do: c.do, order: some(c.order), code: some(c.code, 20) }
    case "vaccine": return { do: c.do, ...fields(c, { name: "some", lot: "some", expires: "some", where: "some", by: "some", sheet: "yes", safe: "yes" }) }
    case "history": return { do: c.do, ...fields(c, { medical: "words", surgical: "words", family: "words", social: "words" }) }
    case "team-note": return { do: c.do, words: text(c.words, 5000) }
    case "details": return { do: c.do, ...fields(c, { name: "some", phone: "text", email: "text", address: "text", contact: "text", language: "some" }) }
    case "pharmacy": return { do: c.do, name: some(c.name) }
    case "may-know": return { do: c.do, person: some(c.person), on: yes(c.on) }
    case "note": return { do: c.do, ...(c.byVideo && { byVideo: yes(c.byVideo) }), history: text(c.history, 20000), exam: Object.fromEntries(EXAMS.map((e) => [e, { state: one(c.exam?.[e]?.state, ["normal", "not-normal", "not-examined"]), found: text(c.exam[e].found, 2000) }])) as NoteDraft["exam"], plan: list(c.plan, 30, (p) => { const x = fields(p, { name: "some", code: "text", text: "words" }); return x }) }
    case "level": return { do: c.do, level: one(c.level, LEVELS) }
    case "plan-after": return { do: c.do, comeBack: some(c.comeBack), takeHome: text(c.takeHome, 5000) }
    case "close": return { do: c.do }
    case "bookmark": return { do: c.do, record: some(c.record), on: yes(c.on) }
    case "answers-checked": return { do: c.do, document: some(c.document) }
    case "document": return { do: c.do, ...fields(c, { name: "text", kind: "some" }) }
    case "message": return { do: c.do, ...fields(c, { about: "text", mayReply: "yes" }), words: some(c.words, 5000) }
    case "call": return { do: c.do, ...fields(c, { how: "some", words: "words", again: "yes" }) }
    case "book": return { do: c.do, ...fields(c, { what: "some", with: "some", why: "text" }), day: date(c.day), from: minutes(c.from) }
    case "refer": return { do: c.do, ...fields(c, { kind: "some", to: "some", soon: "some", visits: "some", ask: "words" }) }
    case "cancel-visit": return { do: c.do, ...fields(c, { when: "some", why: "some", offer: "yes" }) }
    case "send": return { do: c.do, what: one(c.what, ["copy", "letter", "task", "form", "records", "handout", "results", "reminder", "summary"]), ...fields(c, { to: "text", words: "words" }) }
    default: throw new Error(`Bad request: ${String(kind).slice(0, 20)}`)
  }
}
export async function change(patient: string, what: ChartChange) { const me = await requireSession(); if (typeof what !== "object" || !what) throw new Error("Bad request"); await source().changeChart(me, some(patient), clean(what)); done() }
export async function acknowledge(patient: string, did: string) { await source().acknowledge(await requireSession(), some(patient), some(did, 5000)); done() }
export async function signNote(patient: string) {
  const who = await requireSession(), id = some(patient), c = await source().chart(who, id)
  // Words from speech that nobody has read are never signed.
  if (!c || isUnread(c.visit.note.history)) throw new Refused("NOT_ALLOWED", "nobody has read it")
  await source().signNote(who, id); done()
}
export async function signOrders(patient: string, orders: string[]) { await source().signOrders(await requireSession(), some(patient), list(orders, 50, (o) => some(o))); done() }
export async function addToRecord(patient: string, record: string, words: string) { await source().addToRecord(await requireSession(), some(patient), some(record), some(words, 10000)); done() }
export async function findOrders(patient: string, words: string, kind: OrderKind | null) { return source().orderables(await requireSession(), some(patient), text(words, 100), kind === null ? null : one(kind, KINDS)) }
/** One chart, for a panel on another page. */
export async function loadChart(patient: string) { const me = await requireSession(), chart = await source().chart(me, some(patient)); return chart && { chart, me: { name: me.name, npi: me.npi, clinician: me.rights.includes("sign") } } }
export async function freeTimes(staff: string) { return source().freeTimes(await requireSession(), some(staff)) }
export async function draftOf(patient: string) { return source().draftNote(await requireSession(), some(patient)) }
export async function checkRegistry(patient: string) { return source().checkRegistry(await requireSession(), some(patient)) }
export async function whoOpened(patient: string) { return source().accessLog(await requireSession(), some(patient)) }
export async function findPharmacies(words: string) { await requireSession(); const service = prescribing(); return { test: service.test, name: service.name, list: await service.pharmacies(text(words, 100)) } }
export async function addPatient(x: { first: string; last: string; born: string; sex: string; phone: string; email: string; plan: string }) {
  const me = await requireSession(), p = fields(x, { first: "some", last: "some", born: "some", sex: "some", phone: "text", email: "text", plan: "text" }), born = longDate(p.born)
  if (!born) throw new Error("Bad request")
  const id = await source().addPatient(me, { name: `${p.first} ${p.last}`, born, sex: p.sex, phone: p.phone, email: p.email, plan: p.plan, member: "" }); done(); return id
}
export async function addList(l: Omit<SavedList, "id">) { await source().addList(await requireSession(), { name: some(l.name, 60), problem: one(l.problem, LIST_PROBLEMS), and: one(l.and, LIST_RULES), shared: yes(l.shared) }); done() }
export async function messageList(list: string, words: string) { return source().messageList(await requireSession(), some(list), some(words, 2000)) }
/** Adds the people of a file, up to 500 at a time. A row that isn't complete is left out, and so is somebody who is already here. */
export async function importPeople(rows: { name: string; born: string; sex: string; phone: string; email: string }[]) {
  const me = await requireSession(), have = new Set((await source().patients(me)).map((p) => `${p.name}|${p.born}`.toLowerCase())); let added = 0
  for (const p of list(rows, 500, (r) => fields(r, { name: "some", born: "some", sex: "text", phone: "text", email: "text" }))) { const born = longDate(p.born); if (!born || have.has(`${p.name}|${born}`.toLowerCase())) continue; await source().addPatient(me, { ...p, born, sex: ["Female", "Male", "X"].find((s) => s.toLowerCase() === p.sex.toLowerCase()) ?? "Not given", plan: "", member: "" }); added++ }
  done(); return added
}
/** People who may already be this person, so nobody ends up with two charts. */
export async function samePerson(name: string) { return name.trim().length < 3 ? [] : source().findPeople(await requireSession(), some(name, 100)) }
