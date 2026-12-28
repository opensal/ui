import "server-only"

import { randomBytes } from "node:crypto"
import { clinicClock, isoToday, shortDay } from "@/lib/day"
import type { StaffMember } from "@/lib/session"
import type { BillingSource, Charge, Draft, Invoice, InvoiceLine, Received, Service, Unbilled } from "../billing"
import type { Mark } from "../chart"
import { payments } from "../connections"
import { amounts, copayOf, money } from "../money"
import { get } from "./chart"
import { claimFrom } from "./insurance"

const S = (what: string, code: string, kind: Service["kind"], price: number, modifier = ""): Service => ({ what, code, kind, price: price * 100, modifier })
export const SERVICES: Service[] = [S("Office visit, low", "99213", "Visit", 110), S("Office visit, moderate", "99214", "Visit", 185), S("Video visit, low", "99213", "Visit", 110, "95"), S("Video visit, simple", "99212", "Visit", 95, "95"), S("First visit, moderate", "99204", "Visit", 210), S("Knee injection", "20610", "Procedure", 140, "RT"), S("EKG, 12-lead", "93000", "Procedure", 50), S("Hemoglobin A1c", "83036", "Lab", 45), S("Basic metabolic panel", "80048", "Lab", 90), S("Blood draw", "36415", "Lab", 12), S("Flu vaccine", "90686", "Vaccine", 35), S("Giving a vaccine", "90471", "Vaccine", 25), S("Form filled in", "", "Other", 25), S("Missed visit", "", "Other", 40)]
const UNBILLED: Record<string, [service: number, from: string][]> = { rowan: [[1, "Today’s visit"], [6, "Today’s visit"]], maya: [[2, "Video visit today"]], finn: [[0, "Today’s visit"]], theo: [[0, "Today’s visit"]], esme: [[1, "Nov 20 visit"]], noor: [[0, "Today’s visit"]], ben: [[2, "Video visit today"]], iris: [[4, "First visit today"]] }
type Stored = Omit<Invoice, "who" | "mark"> & { mark?: Mark; code: string }
type State = { invoices: Stored[]; billed: string[]; next: number; charges: (Omit<Charge, "who"> & { patient: string })[]; received: Received[]; settled: string[]; waiting: Record<string, { invoice: string; keep: boolean; patient: string }>; saved: Record<string, { customer: string; method: string; words: string }>; cash: number; checks: number; cards: number; cardCount: number; before: number[]; paidBefore: number; closed?: { by: string; at: string; counted: number } }
const id = (p: string) => `${p}${randomBytes(6).toString("hex")}`
const L = (what: string, code: string, kind: Service["kind"], price: number, diagnosis: string): InvoiceLine => ({ what, code, kind, price: price * 100, modifier: "", diagnosis, quantity: 1, off: 0 })
const add = (iso: string, days: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10) }
const DAYS = { today: 0, "15": 15, "30": 30, "60": 60 }
const REMIND = { before: true, onDay: true, late: true, task: false }
function start(): State {
  const inv = (no: string, patient: string, date: string, lines: InvoiceLine[], insurancePart: number, paid: number, mark?: Mark, more: Partial<Stored> = {}): Stored => ({ id: no, code: randomBytes(16).toString("base64url"), patient, date, payBy: "30", clinician: patient === "ben" ? "Dr. Sample" : "Dr. Test", place: lines[0].what.startsWith("Video") ? "Video visit" : "Main Street", reference: "", insuranceFirst: true, lines, discount: 0, tax: 0, why: "", note: "", ways: { online: true, desk: true, mail: false }, status: "sent", due: add(date, 30), copay: null, insurancePart: insurancePart * 100, takenOff: 0, payments: paid ? [{ id: id("pay"), at: shortDay(date), amount: paid * 100, how: "card" }] : [], mark, reminders: { ...REMIND }, history: [{ what: "Created", when: shortDay(date) }, { what: "Sent by email", when: shortDay(date) }, { what: "Opened", when: paid ? shortDay(date) : "Not yet" }], ...more })
  const invoices = [
    inv("1048", "theo", "2026-12-23", [L("Office visit", "99213", "Visit", 110, "J45.30"), L("Flu vaccine", "90686", "Vaccine", 35, "Z23")], 120, 0, { level: "pending", text: "Copay due" }), inv("1047", "rowan", "2026-08-17", [L("Office visit", "99214", "Visit", 185, "E87.5"), L("Hemoglobin A1c", "83036", "Lab", 45, "E11.22"), L("Metabolic panel", "80048", "Lab", 90, "E87.5")], 240, 0, { level: "high", text: "48 days late" }),
    inv("1046", "finn", "2026-10-14", [L("Office visit", "99213", "Visit", 110, "I10"), L("EKG", "93000", "Procedure", 50, "I10")], 130, 30), inv("1045", "maya", "2026-12-02", [L("Video visit", "99212", "Visit", 95, "G43.009")], 0, 0, { level: "pending", text: "With insurer" }), inv("1044", "esme", "2026-11-20", [L("Office visit", "99214", "Visit", 185, "D50.9")], 0, 0, { level: "high", text: "Claim sent back" }),
    inv("1043", "noor", "2026-12-04", [L("Nurse visit", "99211", "Visit", 75, "M19.041")], 62, 13), inv("1042", "ben", "2026-12-01", [L("First visit", "99204", "Visit", 210, "Z00.129")], 0, 60, { level: "pending", text: "Payment plan" }, { plan: { months: 5, from: "December 28" } }),
  ]
  const at: Record<string, number> = { "1048": 0, "1045": 0, "1042": 0, "1044": 1, "1047": 2 }, now = [0, 0, 0, 0]
  for (const i of invoices) now[at[i.id] ?? 0] += amounts(i).due
  return {
    invoices, billed: [], next: 1049, settled: [], waiting: {}, saved: { rowan: { customer: "test", method: "test", words: "Visa ending 4242" } }, cash: 0, checks: 0, cards: 6000, cardCount: 2, paidBefore: 3840000,
    // The rest of the clinic, so that the totals are those of more than seven people.
    before: [418000, 246000, 134000, 112000].map((t, i) => t - now[i]),
    charges: [
      { id: "c1", patient: "esme", when: "Dec 24", level: "", about: "The note is not signed yet", ready: false, codes: [{ what: "Iron deficiency anemia", code: "D50.9" }] }, { id: "c2", patient: "finn", when: "Dec 23", level: "", about: "Phone visit, 12 minutes", ready: false, codes: [{ what: "High blood pressure", code: "I10" }] },
      { id: "c3", patient: "ben", when: "Dec 24", level: "99212", about: "Phone visit, everything matches the note", ready: true, codes: [{ what: "Ear infection", code: "H66.90" }] }, { id: "c4", patient: "noor", when: "Dec 22", level: "99211, 90480", about: "Vaccine given and recorded", ready: true, codes: [{ what: "Vaccine", code: "Z23" }] },
    ],
    received: [{ id: "r1", title: "Finn Mockup, card", detail: "Today 9:28, copay", amount: 3000, by: "card" }, { id: "r2", title: "Ben Demo, card", detail: "Today 8:55, payment plan 1 of 5", amount: 3000, by: "card" }, { id: "r3", title: "Sample Health, 12 claims", detail: "Dec 24, electronic payment", amount: 184210, by: "insurer" }, { id: "r4", title: "Medicare, 3 claims", detail: "Dec 22, electronic payment", amount: 21460, by: "insurer" }, { id: "r5", title: "Noor Example, check 1182", detail: "Dec 21", amount: 1300, by: "check" }],
  }
}
const place = globalThis as typeof globalThis & { sampleBilling?: State }
const state = () => (place.sampleBilling ??= start())
const find = (no: string) => { const i = state().invoices.find((x) => x.id === no); if (!i) throw new Error("No such invoice"); return i }
const late = (i: Stored) => Math.floor((Date.parse(`${isoToday()}T12:00:00Z`) - Date.parse(`${i.due}T12:00:00Z`)) / 86400000)
const markOf = (i: Stored): Mark => { const { due, total } = amounts(i), days = late(i); return i.status === "draft" ? { level: "plain", text: "Draft" } : i.status === "replaced" ? { level: "plain", text: "Replaced" } : i.status === "cancelled" ? { level: "plain", text: "Cancelled" } : !due && total ? { level: "ok", text: "Paid" } : i.mark ?? (days > 0 ? { level: "high", text: `${days} ${days === 1 ? "day" : "days"} late` } : { level: "pending", text: i.payments.length ? "Partly paid" : "Sent" }) }
const full = (i: Stored): Invoice => { const c = get(i.patient), { code: _, ...rest } = structuredClone(i); return { ...rest, mark: markOf(i), who: { id: c.id, name: c.name, face: c.face, born: c.born, record: c.record, email: c.email, address: c.address, plan: c.coverage.plan, member: c.coverage.member, copayWords: c.coverage.copay } } }
const bucket = (i: Stored) => { const d = i.id === "1044" ? 8 : i.id === "1047" ? 48 : late(i); return d <= 0 ? 0 : d <= 30 ? 1 : d <= 60 ? 2 : 3 }
const owes = (patient: string) => { get(patient).owes = money(state().invoices.filter((i) => i.patient === patient && i.status === "sent").reduce((t, i) => t + amounts(i).due, 0)) }
const log = (i: Stored, what: string, when = `Today, ${clinicClock()}`) => { i.history.push({ what, when }) }
/** Everybody who works at the sample clinic may see its money. In yours, ask here who may. */
const mayBill = (who: StaffMember) => { if (!who.id) throw new Error("Sign in first") }
const open = (i: Stored) => { if (i.status !== "sent") throw new Error("This invoice is not open"); return i }
function received(i: Stored, amount: number, how: string, by: Received["by"], ref?: string) {
  const s = state(), name = get(i.patient).name
  i.payments.push({ id: id("pay"), at: `Today, ${clinicClock()}`, amount, how, ref }); s.received.unshift({ id: id("r"), title: `${name}, ${how}`, detail: `Today ${clinicClock()}, invoice ${i.id}`, amount, by }); log(i, `${money(amount)} paid, ${how}`)
  if (by === "card") { s.cards += amount; s.cardCount++ } else if (by === "cash") s.cash += amount; else s.checks += amount
  if (i.mark?.text === "Copay due") delete i.mark
  owes(i.patient)
}
const unbilledOf = (patient: string): Unbilled[] => (UNBILLED[patient] ?? []).map(([n, from], k) => ({ ...SERVICES[n], id: `${patient}-${k}`, from, diagnosis: get(patient).visit.note.plan[0]?.code ?? "" })).filter((u) => !state().billed.includes(u.id))
const blank = (patient: string): Stored => { const c = get(patient), known = !/not checked/i.test(c.coverage.plan) && c.coverage.plan !== "None"; return { id: "", code: "", patient, date: isoToday(), payBy: "30", clinician: c.doctor, place: "Main Street", reference: "", insuranceFirst: known, lines: [], discount: 0, tax: 0, why: "", note: "", ways: { online: true, desk: true, mail: false }, status: "draft", due: add(isoToday(), 30), copay: known ? copayOf(c.coverage.copay) : null, insurancePart: null, takenOff: 0, payments: [], reminders: { ...REMIND }, history: [] } }
/** An invoice for what an insurer left over. */
export function restInvoice(patient: string, amount: number, why: string) {
  const s = state(), i: Stored = { ...blank(patient), id: String(s.next++), code: randomBytes(16).toString("base64url"), insuranceFirst: false, insurancePart: 0, lines: [{ ...S(why, "", "Other", 0), price: amount, diagnosis: "", quantity: 1, off: 0 }], status: "sent", history: [{ what: "Created", when: "Today" }, { what: "Sent by email", when: "Today" }] }
  s.invoices.unshift(i); owes(patient); return i.id
}
export function insurerPaid(claim: string, patient: string, text: string) { const i = state().invoices.find((x) => x.patient === patient && (x.mark?.text === "Claim sent back" || x.mark?.text === "With insurer")); if (i) { i.mark = { level: "pending", text }; log(i, `Claim ${claim}: ${text.toLowerCase()}`) } }

export const billing: BillingSource = {
  async billing(who) {
    mayBill(who); const s = state(), owed = [...s.before], pay = payments()
    for (const i of s.invoices) if (i.status === "sent") owed[bucket(i)] += amounts(i).due
    const missing = s.invoices.filter((i) => i.mark?.text === "Copay due" && i.status === "sent").map((i) => ({ invoice: i.id, name: get(i.patient).name, amount: amounts(i).due }))
    return { invoices: s.invoices.map(full), owed, paidThisMonth: s.paidBefore + s.cards - 6000 + s.cash + s.checks, charges: s.charges.map(({ patient, ...c }) => { const p = get(patient); return { ...structuredClone(c), who: { id: p.id, name: p.name, face: p.face, born: p.born, record: p.record } } }), received: structuredClone(s.received), day: { opened: { by: "Frankie Desk", at: "7:42 AM", drawer: 10000 }, cards: s.cards, cash: s.cash, checks: s.checks, cardCount: s.cardCount, missing, closed: s.closed }, service: { name: pay.name, test: pay.test, reader: pay.reader } }
  },
  async invoice(who, no) { mayBill(who); const i = state().invoices.find((x) => x.id === no); return i ? full(i) : null },
  async billable() { return Object.keys(UNBILLED).map((p) => { const c = get(p); return { who: { id: c.id, name: c.name, face: c.face, born: c.born, record: c.record }, unbilled: unbilledOf(p).length } }) },
  async startInvoice(who, patient) { mayBill(who); return { invoice: { ...full(blank(patient)), id: String(state().next) }, unbilled: unbilledOf(patient), saved: state().saved[patient]?.words ?? null } },
  async unbilled(who, patient) { mayBill(who); return unbilledOf(patient) },
  async services() { return structuredClone(SERVICES) },
  async saveInvoice(who, no, d: Draft) {
    mayBill(who); const s = state(), c = get(d.patient)
    let i = no ? find(no) : undefined; if (i && i.status !== "draft") throw new Error("This invoice was sent"); if (i && i.patient !== d.patient) throw new Error("This invoice is for somebody else")
    if (!i) { i = { ...blank(d.patient), id: String(s.next++), code: randomBytes(16).toString("base64url"), history: [{ what: "Created", when: `Today, ${clinicClock()}` }] }; s.invoices.unshift(i) }
    Object.assign(i, structuredClone(d), { due: add(d.date, DAYS[d.payBy]), copay: d.insuranceFirst ? copayOf(c.coverage.copay) : null }); return i.id
  },
  async sendInvoice(who, no, how) {
    mayBill(who); const i = find(no); if (i.status === "replaced" || i.status === "cancelled") throw new Error("This invoice is closed")
    const { total, linesOff, off } = amounts(i); if (!i.lines.length || !total || i.lines.some((l) => !l.what || l.price <= 0) || ((linesOff || off) && !i.why)) throw new Error("Something is missing")
    if (i.status === "draft") { i.status = "sent"; i.reminders = { ...i.reminders, before: how.remind, onDay: how.remind, late: how.remind }; for (const u of unbilledOf(i.patient)) if (i.lines.some((l) => l.code === u.code && l.what === u.what)) state().billed.push(u.id) }
    log(i, `Sent by ${how.by.toLowerCase()}`); owes(i.patient)
  },
  async remind(who, no, by) { mayBill(who); log(open(find(no)), `Reminder sent by ${by.toLowerCase()}`) },
  async setReminders(who, no, to) { mayBill(who); find(no).reminders = { ...to } },
  async correct(who, no, how) {
    mayBill(who); const i = open(find(no)), s = state()
    if (how.do === "less") { if (how.amount > amounts(i).due) throw new Error("That is more than they owe"); i.takenOff += how.amount; log(i, `${money(how.amount)} taken off: ${how.reason}`); owes(i.patient); return null }
    if (how.do === "cancel") { i.status = "cancelled"; log(i, `Cancelled: ${how.why}`); owes(i.patient); return null }
    const { mark: _, ...copy } = structuredClone(i), next: Stored = { ...copy, id: String(s.next++), code: randomBytes(16).toString("base64url"), status: "draft", replaces: i.id, date: isoToday(), due: add(isoToday(), DAYS[i.payBy]), history: [{ what: `Copied from ${i.id}`, when: "Today" }] }
    // What they paid moves to the new one, so nobody pays twice.
    i.status = "replaced"; i.payments = []; log(i, `Replaced by ${next.id}: ${how.why}`); s.invoices.unshift(next); owes(i.patient); return next.id
  },
  async takeOff(who, no, kind, amount, why) { mayBill(who); const i = open(find(no)); if (amount <= 0 || amount > amounts(i).due) throw new Error("That is more than they owe"); i.takenOff += amount; log(i, `${money(amount)} taken off, ${kind.toLowerCase()}: ${why}`); owes(i.patient) },
  async payPlan(who, no, months, sign) { mayBill(who); const i = open(find(no)), from = "January 5"; i.plan = { months, from }; i.mark = { level: "pending", text: "Payment plan" }; log(i, `Payment plan, ${months} months${sign ? ", sent to sign" : ""}`) },
  async sendEstimate(who, d) { mayBill(who); get(d.patient) },

  async savedCard(who, patient) { mayBill(who); return state().saved[patient]?.words ?? null },
  async startPayment(who, no, x) {
    mayBill(who); const i = open(find(no)), s = state(), pay = payments(); if (x.amount < 50 || x.amount > amounts(i).due) throw new Error("Not that amount")
    if (x.how === "cash") { received(i, x.amount, "cash", "cash"); return null }
    if (x.how === "check") { received(i, x.amount, `check ${x.check}`, "check"); return null }
    const key = `pay-${no}-${i.payments.length}-${x.amount}-${x.how}-${randomBytes(4).toString("hex")}`
    if (x.how === "saved") { const card = s.saved[i.patient]; if (!card) throw new Error("There is no card on file"); const p = await pay.again({ invoice: no, amount: x.amount, customer: card.customer, method: card.method, key }); if ((await this.settlePayment(p)) !== "paid") throw new Error("The card was refused"); return null }
    const p = await pay.start({ invoice: no, amount: x.amount, how: x.how === "reader" ? "reader" : "form", keep: x.keep, key }); s.waiting[p.id] = { invoice: no, keep: x.keep, patient: i.patient }; return p
  },
  async settlePayment(payment) {
    const s = state(), a = await payments().ask(payment)
    // Asked again: it was written down already. There is no wait between this line and the one that writes, so two at once can't both pass.
    if (s.settled.includes(a.ref)) return "paid"
    if (a.state !== "paid") return a.state
    s.settled.push(a.ref); received(find(a.invoice), a.amount, a.how === "card" ? "card" : `card, ${a.how}`, "card", a.ref); if (a.saved) s.saved[find(a.invoice).patient] = a.saved; delete s.waiting[payment]; return "paid"
  },
  async stopPayment(who, payment) { mayBill(who); if (state().waiting[payment]) { await payments().stop(payment); delete state().waiting[payment] } },
  async refund(who, no, payment, amount, why) {
    mayBill(who); const i = find(no), p = i.payments.find((x) => x.id === payment), back = i.payments.filter((x) => x.ref === `refund-${payment}`).reduce((t, x) => t - x.amount, 0)
    if (!p || p.amount <= 0 || amount <= 0 || amount > p.amount - back) throw new Error("Not that amount")
    if (p.ref) await payments().refund(p.ref, amount, `refund-${payment}-${back}`)
    i.payments.push({ id: id("pay"), at: `Today, ${clinicClock()}`, amount: -amount, how: "refund", ref: `refund-${payment}` }); i.takenOff += amount; log(i, `${money(amount)} given back: ${why.toLowerCase()}`); owes(i.patient)
  },

  async fixCharge(who, no, level) { mayBill(who); const s = state(), c = s.charges.find((x) => x.id === no); if (!c) throw new Error("No such charge"); claimFrom(c.patient, c.when, level, c.codes[0].code); s.charges = s.charges.filter((x) => x !== c) },
  async askAboutCharge(who, no, words) { mayBill(who); const c = state().charges.find((x) => x.id === no); if (!c) throw new Error("No such charge"); c.about = `You asked: ${words}` },
  async sendCharges(who, ids) { mayBill(who); const s = state(), go = s.charges.filter((c) => c.ready && ids.includes(c.id)); for (const c of go) claimFrom(c.patient, c.when, c.level, c.codes[0].code); s.charges = s.charges.filter((c) => !go.includes(c)); return go.length },
  async closeDay(who, counted) { mayBill(who); const s = state(); if (s.closed) throw new Error("Already closed"); s.closed = { by: who.name, at: clinicClock(), counted } },

  async payPage(c) { const i = state().invoices.find((x) => x.code && x.code === c && x.status === "sent" && x.ways.online); if (!i) return null; const { due } = amounts(i); return { clinic: "Example Clinic", invoice: i.id, name: get(i.patient).name.split(" ")[0], due, payBy: shortDay(i.due), test: payments().test, paid: !due } },
  async payByLink(c, back) { const i = state().invoices.find((x) => x.code && x.code === c && x.status === "sent" && x.ways.online), due = i ? amounts(i).due : 0; if (!i || due < 50) return null; return payments().page({ invoice: i.id, amount: due, back, key: `link-${i.id}-${i.payments.length}-${due}-${Math.floor(Date.now() / 600000)}` }) },
  async payCode(who, no) { mayBill(who); return open(find(no)).code },
}
