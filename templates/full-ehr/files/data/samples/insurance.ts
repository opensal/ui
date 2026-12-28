import "server-only"

import { randomBytes } from "node:crypto"
import { clinicClock, isoOf, isoToday, shortDay } from "@/lib/day"
import type { StaffMember } from "@/lib/session"
import type { Mark } from "../chart"
import type { Address, Claim as Whole, PersonName } from "@/components/opensal/shared/claims/claim"
import { chargeOf, checkCms1500, fromCms1500, isBox, linesOf, toCms1500, type Cms1500Form as ClaimForm, type KnownFacts } from "@/components/opensal/shared/claims/cms-1500"
import type { CoverageAnswer } from "../claims"
import { claims as service } from "../connections"
import type { Approval, Claim, ClaimGroup, ClaimStep, InsuranceSource, InsurerPayment, OneClaim } from "../insurance"
import { insurerPaid, restInvoice, SERVICES } from "./billing"
import { get } from "./chart"

// The payer number that each plan has with the clearinghouse. In yours it comes from the insurance card or the payer list.
export const PAYERS: Record<string, string> = { "Sample Health PPO": "SAMPLE1", "Sample Health HMO": "SAMPLE2", "Demo Mutual": "SAMPLE3", "Medicare Part B": "SAMPLE4" }
export const PARENTS: Record<string, { name: PersonName; born: string; sex: "M" | "F" }> = { theo: { name: { last: "Demo", first: "Ada" }, born: "1990-06-12", sex: "F" }, ben: { name: { last: "Demo", first: "Kim" }, born: "1988-03-02", sex: "F" } }
const NPIS: Record<string, string> = { "Dr. Test": "1234567893", "Dr. Sample": "1987654328" }
type Stored = Omit<OneClaim, "who" | "known" | "plan" | "payer"> & { patient: string; date: string; needsApproval: boolean; sentAs?: string; round: number }
type State = { claims: Stored[]; rest: { count: number; amount: number }[]; approvals: (Omit<Approval, "who"> & { patient: string; number?: string })[]; answers: Record<string, CoverageAnswer>; details: Record<string, string>; checked: string; payments: InsurerPayment[]; next: number }
const TODAYS = ["rowan", "finn", "maya", "iris", "noor", "esme"]
const step = (title: string, detail: string, state: ClaimStep["state"]): ClaimStep => ({ title, detail, state })
export const nameOf = (n: string): PersonName => { const [first, ...last] = n.split(" "); return { first, last: last.join(" ") } }
/** "22 Sample Street, Exampletown, NY 10001" */
export const addressOf = (a: string): Address => { const m = /^(.*), (.*), ([A-Z]{2}) (\d{5})$/.exec(a); return m ? { street: m[1], city: m[2], state: m[3], zip: m[4] } : { street: "", city: "", state: "", zip: "" } }
const CLINIC = { name: "Example Clinic", address: { street: "1 Main Street", city: "Exampletown", state: "NY", zip: "10001" }, npi: "1234567893" }, ON_FILE = "Signature on file"
type Billed = { what: string; code: string; for: string; amount: number }
/** Makes the whole claim from the chart. Nobody types what the clinic already knows. */
function claimOf(patient: string, date: string, billed: Billed[], place: "10" | "11", paid = 0): Whole {
  const c = get(patient), parent = PARENTS[patient], sex = c.sex.startsWith("M") ? "M" as const : "F" as const, born = isoOf(c.born) ?? "", medicare = c.coverage.plan.startsWith("Medicare"), phone = c.phone.split(",")[0], who = { name: nameOf(c.name), born, sex, address: addressOf(c.address), phone }, codes = (b: Billed) => b.for.split(", ").filter(Boolean).map((x) => x.replace(/\./g, ""))
  return {
    plan: { kind: medicare ? "Medicare" : "Group health plan", name: c.coverage.plan, payer: PAYERS[c.coverage.plan], group: medicare ? "NONE" : c.coverage.group }, member: c.coverage.member, patient: { ...who, account: c.record }, insured: { ...who, ...parent, relation: parent ? "Child" : "Self" }, related: { job: false, auto: false, other: false }, signed: { patient: ON_FILE, patientOn: date, insured: ON_FILE, clinicianOn: date },
    diagnoses: [...new Set(billed.flatMap(codes))], lines: billed.map((b) => { const mod = /modifier (\w{2})/.exec(b.what)?.[1]; return { from: date, place, code: b.code, ...(mod && { modifiers: [mod] }), diagnoses: codes(b), charge: b.amount, units: 1, npi: NPIS[c.doctor] ?? CLINIC.npi } }), tax: { id: "000000000", kind: "EIN" }, acceptsAssignment: true, paid, clinician: { last: c.doctor.replace(/^Dr\. /, ""), first: "Dr" }, place: CLINIC, billing: { ...CLINIC, phone: "555-0100" },
  }
}
const B = (what: string, code: string, forWhat: string, amount: number): Billed => ({ what, code, for: forWhat, amount: amount * 100 })
const ok = (text: string): Mark => ({ level: "ok", text }), pend = (text: string): Mark => ({ level: "pending", text }), high = (text: string): Mark => ({ level: "high", text }), quiet = (text: string): Mark => ({ level: "plain", text })
function make(id: string, patient: string, date: string, group: ClaimGroup, mark: Mark, billed: Billed[], steps: ClaimStep[], more: Partial<Stored> = {}, boxes: ClaimForm = {}): Stored {
  const form = { ...toCms1500(claimOf(patient, date, billed, /^Video/.test(billed[0].what) ? "10" : "11", patient === "finn" ? 3000 : 0)), ...boxes }
  return { id, patient, date, amount: billed.reduce((t, b) => t + b.amount, 0), visit: date === isoToday() ? "Today" : shortDay(date), group, mark, billed, steps, notes: [], form, payerAddress: "PO Box 1000, Exampletown, NY 10001", changes: [], needsApproval: false, round: 0, ...more }
}
function start(): State {
  const again = (id: string) => ({ "22": "7", "22r": `88120${id.replace(/\D/g, "")}` }), list = [
    make("C-2207", "esme", "2026-11-20", 2, high("Sent back"), [B("Office visit", "99214", "D50.9", 185)], [step("Visit closed", "Nov 20", "done"), step("Claim sent", "Nov 23", "done"), step("Sent back", "Dec 24, member not found", "now"), step("Paid", "", "later")], { back: { why: "The member number has a digit missing.", have: "Her card photo shows 10 digits. The claim has 9." } }, { "1a": "SHP009118024", ...again("C-2207") }),
    make("C-2211", "rowan", "2026-11-10", 2, high("Sent back"), [B("Office visit", "99214", "E11.22, N18.31", 185)], [step("Visit closed", "Nov 10", "done"), step("Claim sent", "Nov 11", "done"), step("Sent back", "Dec 23, approval missing", "now"), step("Paid", "", "later")], { needsApproval: true, back: { why: "This code needs an approval number.", have: "Approval A-1182 is on file from November 3." } }, again("C-2211")),
    make("C-2209", "ben", "2026-12-01", 2, high("Sent back"), [B("First visit", "99204", "Z00.129", 210), B("Hearing screen", "92551", "Z01.10", 60)], [step("Visit closed", "Dec 1", "done"), step("Claim sent", "Dec 2", "done"), step("Sent back", "Dec 24, address", "now"), step("Paid", "", "later")], { back: { why: "The plan has an old address for him.", have: "His mom gave the new one at check-in on December 1." } }, { "5": "9 OLD ROAD", "14": "12 01 26", "14q": "431", ...again("C-2209") }),
    make("C-2214", "finn", isoToday(), 0, pend("Ready to send"), [B("Office visit", "99213", "I10", 110), B("EKG", "93000", "I10", 50)], [step("Visit closed", "Today 9:28", "done"), step("Checked, nothing missing", "9:29", "done"), step("Send", "", "now"), step("Paid", "", "later")]),
    make("C-2212", "maya", "2026-12-02", 1, quiet("With insurer"), [B("Video visit, modifier 95", "99212", "G43.009", 95)], [step("Visit closed", "Dec 2", "done"), step("Claim sent", "Dec 3", "done"), step("Accepted", "Dec 4", "done"), step("Paid", "Usually within 30 days", "now")]),
    make("C-2210", "theo", "2026-12-23", 1, quiet("With insurer"), [B("Office visit, modifier 25", "99213", "J45.30", 85), B("Flu vaccine", "90686", "Z23", 35), B("Giving the vaccine", "90471", "Z23", 25)], [step("Visit closed", "Dec 23", "done"), step("Claim sent", "Dec 24", "done"), step("Accepted", "", "now"), step("Paid", "", "later")]),
    make("C-2198", "noor", "2026-12-04", 3, ok("Paid $62"), [B("Nurse visit", "99211", "M19.041", 75)], [step("Visit closed", "Dec 4", "done"), step("Claim sent", "Dec 4", "done"), step("Accepted", "Dec 7", "done"), step("Paid $62", "Dec 18. Patient owes $13", "done")], { payment: "p2" }),
  ]
  const P = (id: string, plan: string, detail: string, amount: number, many: number, trace: string, c: InsurerPayment["claims"]): InsurerPayment => ({ id, plan, detail, amount: Math.round(amount * 100), many, trace, claims: c }), C = (id: string, name: string, billed: number, price: number, paid: number, owes: number, less?: boolean) => ({ id, name, billed: billed * 100, price: price * 100, paid: paid * 100, owes: owes * 100, off: (billed - price) * 100, less })
  const totals = [{ count: 6, amount: 89000 }, { count: 14, amount: 312000 }, { count: 3, amount: 64000 }, { count: 41, amount: 821500 }]
  return {
    claims: list, rest: totals.map((t, g) => ({ count: t.count - list.filter((c) => c.group === g).length, amount: t.amount - list.filter((c) => c.group === g).reduce((x, c) => x + c.amount, 0) })), checked: "Checked at 6:00 this morning", next: 2215,
    approvals: [
      { id: "a1", patient: "rowan", what: "knee injection", plan: "Sample Health PPO", detail: "Sent Dec 24, answer due Jan 4", mark: pend("Waiting"), ask: { for: "Knee injection, 20610", diagnosis: "M17.11", when: "Dec 30, 2026", many: "1", why: "Knee arthritis with pain for 3 months. Exercise and acetaminophen have not been enough." }, events: [{ what: "Sent", when: "Dec 24" }, { what: "Answer due", when: "Jan 4" }] },
      { id: "a2", patient: "esme", what: "iron infusion, 3 doses", plan: "Sample Health PPO", detail: "They asked for the last ferritin", mark: pend("More needed"), ask: { for: "Iron infusion, J1439", diagnosis: "D50.9", when: "Jan 6, 2027", many: "3", why: "Iron tablets were not tolerated." }, events: [{ what: "Sent", when: "Dec 21" }, { what: "They asked for the last ferritin", when: "Dec 23" }] },
      { id: "a3", patient: "rowan", what: "kidney care visits", plan: "Sample Health PPO", detail: "A-1182, until Feb 3", mark: ok("Approved"), number: "A-1182", ask: { for: "Kidney care visits", diagnosis: "N18.31", when: "Nov 3, 2026", many: "6", why: "Chronic kidney disease, stage 3a." }, events: [{ what: "Sent", when: "Oct 30" }, { what: "Approved, A-1182", when: "Nov 3" }] },
    ],
    answers: { rowan: { active: true, said: "Active, checked today 8:02", specialist: "$45", deductible: "$1,500, met", most: "$4,000, $1,120 used", approval: "Imaging, infusions, surgery" } }, details: { rowan: "Copay $25. Deductible met", finn: "Copay $30. $212 of deductible left", maya: "Copay $15 for video", iris: "No card on file yet", noor: "Part B active. No supplement on file", esme: "Copay $25" },
    payments: [P("p1", "Sample Health PPO", "Dec 24, 12 claims, all matched", 1842.1, 12, "EFT 0088140", [C("C-2191", "Rowan Sample", 185, 185, 160, 25), C("C-2193", "Esme Fixture", 110, 98, 73, 25)]), P("p2", "Medicare Part B", "Dec 22, 3 claims, all matched", 214.6, 3, "EFT 0088123", [C("C-2198", "Noor Example", 75, 75, 62, 13)]), P("p3", "Demo Mutual", "Dec 22, 5 claims, 1 paid less than expected", 486, 5, "EFT 0088131", [C("C-2188", "Finn Mockup", 160, 160, 130, 30), C("C-2189", "Theo Demo", 145, 120, 95, 25, true)])],
  }
}
const place = globalThis as typeof globalThis & { sampleInsurance?: State }
const state = () => (place.sampleInsurance ??= start())
const find = (id: string) => { const c = state().claims.find((x) => x.id === id); if (!c) throw new Error("No such claim"); return c }
/** Everybody who works at the sample clinic may see its claims. In yours, ask here who may. */
const may = (who: StaffMember) => { if (!who.id) throw new Error("Sign in first") }
const whoIs = (p: string) => { const { id, name, face, born, record } = get(p); return { id, name, face, born, record } }
const known = (c: Stored): KnownFacts => { const p = get(c.patient), n = nameOf(p.name); return { member: p.coverage.member, name: `${n.last}, ${n.first}`, born: isoOf(p.born) ?? undefined, street: addressOf(p.address).street, approval: { needed: c.needsApproval, number: state().approvals.find((a) => a.patient === c.patient && a.number)?.number } } }
const short = (c: Stored): Claim => { const { form: _, payerAddress: _a, changes: _c, needsApproval: _n, sentAs: _s, round: _r, patient, date: _d, ...rest } = structuredClone(c); return { ...rest, who: whoIs(patient), plan: get(patient).coverage.plan } }
/** Writes down who changed which box. */
function edit(c: Stored, boxes: ClaimForm, by: string) { for (const k of new Set([...Object.keys(c.form), ...Object.keys(boxes)])) { const to = (boxes[k] ?? "").trim(), from = c.form[k] ?? ""; if (to === from) continue; c.changes.unshift({ box: k, from, to, by, when: `Today, ${clinicClock()}` }); if (to) c.form[k] = to; else delete c.form[k] } }
const ready = (c: Stored) => { c.group = 0; c.mark = pend("Ready to send"); c.steps = [...c.steps.filter((s) => s.state === "done"), step("Send", "", "now"), step("Paid", "", "later")] }
/** A claim for a visit that was closed or a charge that was sent on. */
export function claimFrom(patient: string, when: string, level: string, diagnosis: string) {
  const s = state(), id = `C-${s.next++}`, date = when === "Today" ? isoToday() : (isoOf(`${when}, ${isoToday().slice(0, 4)}`) ?? isoToday()), billed = level.split(", ").map((code): Billed => { const x = SERVICES.find((y) => y.code === code); return { what: x?.what ?? (code === "99211" ? "Nurse visit" : code === "90480" ? "Vaccine given" : "Office visit"), code, for: diagnosis, amount: x?.price ?? 7500 } })
  s.claims.unshift(make(id, patient, date, 0, pend("Ready to send"), billed, [step("Visit closed", when, "done"), step("Send", "", "now"), step("Paid", "", "later")])); return id
}

export const insurance: InsuranceSource = {
  async insurance(who) {
    may(who); const s = state(), v = service()
    return { claims: s.claims.map(short), totals: s.rest.map((r, g) => { const mine = s.claims.filter((c) => c.group === g); return { count: r.count + mine.length, amount: r.amount + mine.reduce((t, c) => t + c.amount, 0) } }), approvals: s.approvals.map(({ patient, number: _, ...a }) => ({ ...structuredClone(a), who: whoIs(patient) })), checked: s.checked, payments: structuredClone(s.payments), service: { name: v.name, test: v.test },
      coverage: TODAYS.map((p) => { const c = get(p), a = s.answers[p] ?? null, card = !/needed|not given/i.test(c.coverage.member), on = a ? a.active : card; return { who: whoIs(p), plan: c.coverage.plan, member: c.coverage.member, group: c.coverage.group, copay: c.coverage.copay, detail: s.details[p], answer: a, mark: !card ? high("Card needed") : on ? ok("Active") : high("Not active") } }) }
  },
  async claim(who, id) { may(who); const c = state().claims.find((x) => x.id === id); return c ? { ...short(c), form: { ...c.form }, known: known(c), payer: PAYERS[get(c.patient).coverage.plan] ?? null, payerAddress: c.payerAddress, changes: structuredClone(c.changes) } : null },
  async newClaim(who, patient) { may(who); const p = get(patient), there = state().claims.find((c) => c.patient === patient && c.group === 0); return there?.id ?? claimFrom(patient, "Today", p.visit.level ?? "99213", p.visit.note.plan[0]?.code ?? "") },
  async saveClaim(who, id, form) { may(who); const c = find(id); if (c.group === 1 || c.group === 3) throw new Error("This claim is with the insurer"); if (Object.keys(form).some((k) => !isBox(k))) throw new Error("No such box"); edit(c, form, who.name); c.amount = linesOf(c.form).reduce((t, n) => t + (chargeOf(c.form[`24.${n}.charge`]) ?? 0), 0) },
  async sendClaim(who, id) {
    may(who); const c = find(id); if (c.group === 1 || c.group === 3) throw new Error("This claim went out already")
    const wrong = checkCms1500(c.form, known(c)).filter((x) => !x.ok).map((x) => x.why ?? x.text); if (wrong.length) return wrong
    const v = service(), payer = PAYERS[get(c.patient).coverage.plan]; if (!payer) return ["We have no payer number for this plan."]
    // Its own number each time it goes, so an answer can only be about this one.
    const number = `${id.replace("-", "")}R${c.round}`, whole = fromCms1500(c.form, { payer }), claim = { ...whole, patient: { ...whole.patient, account: number } }, said = await v.check(claim); if (said.length) return said
    // The same round always has the same key, so pressing twice can't send it twice.
    c.sentAs = await v.send(claim, `${number}-${c.changes.length}`); c.round++; c.group = 1; c.mark = quiet("With insurer"); delete c.back
    c.steps = [...c.steps.filter((s) => s.state === "done"), step(c.form["22"] ? "Sent again" : "Claim sent", `Today, ${clinicClock()}, by ${who.name}`, "done"), step("Accepted", "Usually within 2 days", "now"), step("Paid", "Usually within 30 days", "later")]; insurerPaid(id, c.patient, "With insurer"); return []
  },
  async fixClaim(who, id, boxes, inChart, note) {
    may(who); const c = find(id); if (c.group !== 2 && c.group !== 0) throw new Error("This claim is with the insurer"); if (Object.keys(boxes).some((k) => !isBox(k))) throw new Error("No such box")
    edit(c, { ...c.form, ...boxes }, who.name); if (note) c.notes.unshift({ words: note, reference: "", followUp: "", by: who.name, when: "Today" })
    if (inChart && boxes["1a"]) { const p = get(c.patient); if (p.coverage.member.replace(/[\s-]/g, "") !== boxes["1a"]) p.coverage.member = boxes["1a"] }
    if (checkCms1500(c.form, known(c)).every((x) => x.ok)) ready(c)
  },
  async askInsurer(who, id) {
    may(who); const c = find(id); if (!c.sentAs) return { state: "accepted", said: "They have it. It is being reviewed." }
    const n = await service().ask(c.sentAs), cash = (x = 0) => `$${(x / 100).toFixed(2)}`
    if (n.state === "accepted") c.steps = c.steps.map((s) => (s.title === "Accepted" && s.state === "now" ? step("Accepted", "Today", "done") : s.title === "Paid" ? { ...s, state: "now" } : s))
    if (n.state === "sent-back" || n.state === "denied") { c.group = 2; c.mark = high(n.state === "denied" ? "Not paid" : "Sent back"); c.back = { why: n.said, have: "Open the claim to see which box it is about." }; c.form["22"] = "7"; c.steps = [...c.steps.filter((s) => s.state === "done"), step("Sent back", "Today", "now"), step("Paid", "", "later")]; insurerPaid(id, c.patient, "Claim sent back") }
    if (n.state === "paid" && c.group === 1) { const s = state(), p = `p${s.next++}`; s.payments.unshift({ id: p, plan: get(c.patient).coverage.plan, detail: "Today, 1 claim, matched", amount: n.paid ?? 0, many: 1, trace: n.trace ?? "", claims: [{ id, name: get(c.patient).name, billed: c.amount, price: (n.paid ?? 0) + (n.owes ?? 0), paid: n.paid ?? 0, owes: n.owes ?? 0, off: c.amount - (n.paid ?? 0) - (n.owes ?? 0) }] }); c.group = 3; c.payment = p; c.mark = ok(`Paid ${cash(n.paid)}`); c.steps = [...c.steps.filter((x) => x.state === "done"), step(`Paid ${cash(n.paid)}`, `Today. Patient owes ${cash(n.owes)}`, "done")] }
    return n
  },
  async appeal(who, id, x) { may(who); const c = find(id); if (c.group !== 2) throw new Error("There is nothing to appeal"); c.group = 1; c.mark = pend("Appeal sent"); c.steps = [...c.steps.filter((s) => s.state === "done"), step("Sent back", c.steps.find((s) => s.state === "now")?.detail ?? "", "done"), step("Appeal sent", `Today, by ${who.name}`, "done"), step("Answer", "Due in 30 days", "now")]; c.notes.unshift({ words: `Appeal: ${x.why}. ${x.words}`, reference: "", followUp: "", by: who.name, when: "Today" }) },
  async noteOnClaim(who, id, x) { may(who); find(id).notes.unshift({ ...x, by: who.name, when: `Today, ${clinicClock()}` }) },
  async followUp(who, id, day) { may(who); find(id).notes.unshift({ words: `Call the insurer if it is not paid by ${day}`, reference: "", followUp: day, by: who.name, when: "Today" }) },
  async askApproval(who, patient, x) { may(who); const s = state(); s.approvals.unshift({ id: `a${s.next++}`, patient, what: x.for.replace(/, [A-Z]?\d+$/, "").toLowerCase(), plan: get(patient).coverage.plan, detail: "Sent today, answer due in 3 days", mark: pend("Waiting"), ask: { for: x.for, diagnosis: x.diagnosis, when: x.when, many: x.many, why: x.why }, events: [{ what: `Asked by ${who.name}`, when: `Today, ${clinicClock()}` }] }) },
  async checkCoverage(who, patients) {
    may(who); const s = state(), v = service(); let active = 0, needed = 0
    for (const p of patients) {
      const c = get(p), payer = PAYERS[c.coverage.plan], [first, ...last] = c.name.split(" "); if (!payer || /needed|not given/i.test(c.coverage.member)) { needed++; continue }
      const a = await v.coverage({ payer, plan: c.coverage.plan, member: c.coverage.member, first, last: last.join(" "), born: isoOf(c.born) ?? "", npi: "1234567893", clinic: "Example Clinic" }); s.answers[p] = a; c.coverage.checked = a.active ? `Active, checked today ${clinicClock()}` : a.said; if (a.active) active++; else s.details[p] = a.said
    }
    if (patients.length > 1) s.checked = `Checked today at ${clinicClock()}`; return { active, needed }
  },
  async billRest(who, payment, claim) { may(who); const p = state().payments.find((x) => x.id === payment), c = p?.claims.find((x) => x.id === claim); if (!c || c.owes <= 0 || c.patientBilled) throw new Error("There is nothing to bill"); const patient = ["rowan", "finn", "maya", "iris", "theo", "esme", "noor", "ben"].find((x) => get(x).name === c.name); if (!patient) throw new Error("No such person"); c.patientBilled = true; return restInvoice(patient, c.owes, `What ${p?.plan} left for you, claim ${claim}`) },
}
