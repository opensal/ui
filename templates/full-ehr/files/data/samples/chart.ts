import "server-only"

import { prescribing } from "../connections"
import type { StaffMember } from "@/lib/session"
import type { Chart, ChartSource, Level, PatientRow, SavedList } from "../chart"
import { claimFrom } from "./insurance"
import { placeIsKnown } from "./tele"
import { CATALOG, WRITTEN } from "./charts"
import { addForm, addReferral, bookSlot, dropSlot } from "./work"

const NEEDS: Record<string, [Level, string]> = { rowan: ["critical", "Critical result"], finn: ["pending", "Refill asked"], maya: ["pending", "Waiting on video"], iris: ["high", "Form not in"], theo: ["high", "Letter missing"], esme: ["high", "Screening due"], noor: ["high", "Vaccine due"], ben: ["high", "Call back"] }
const normal = { state: "normal" as const, found: "" }
function start(): Record<string, Chart> {
  return Object.fromEntries(Object.entries(structuredClone(WRITTEN)).map(([id, { story, plan, orders, ...c }]) => [id, { ...c, visit: { reviewed: {}, note: { history: story, exam: { general: normal, heart: normal, lungs: normal, joints: normal }, plan }, orders, words: "", screening: {}, comeBack: "1 week", takeHome: id === "rowan" ? "Stop ibuprofen. Do not take lisinopril until we call you. Call 911 for chest pain, fainting or a pounding heartbeat." : "" } }]))
}
type State = { charts: Record<string, Chart>; seen: Record<string, { who: string; when: string }[]>; lists: SavedList[]; next: number }
const place = globalThis as typeof globalThis & { sampleCharts?: State }
const state = () => (place.sampleCharts ??= { charts: start(), seen: {}, lists: [], next: 1 })
const CLOCK = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }), clock = () => CLOCK.format(new Date())
const newId = (p: string) => `${p}${Date.now().toString(36)}${state().next++}`
export const get = (id: string) => { const c = Object.hasOwn(state().charts, id) ? state().charts[id] : undefined; if (!c) throw new Error("No such chart"); return c }
export const clinician = (who: StaffMember) => { if (who.role !== "clinician") throw new Error("Only a clinician can do this") }
const open = (c: Chart) => { if (c.visit.closed) throw new Error("The visit is closed") }
const LEVELS: Record<string, Level> = { Stable: "ok", Watch: "high", "Needs a plan": "pending" }

export const chart: ChartSource = {
  async patients() {
    return Object.values(state().charts).map((c): PatientRow => { const [level, text] = NEEDS[c.id] ?? ["plain", "Nothing"], done = c.id === "rowan" && !c.alert; return { id: c.id, name: c.name, face: c.face, born: c.born, record: c.record, age: c.age, sex: c.sex, next: c.next, last: c.last, doctor: c.doctor, plan: c.coverage.plan, needs: done ? { level: "ok", text: "Acted on" } : { level, text }, today: c.next.startsWith("Today"), diabetes: c.problems.some((p) => p.name.includes("diabetes")), gap: c.gaps.some((g) => g.state.level === "high"), lists: state().lists.filter((l) => c.problems.some((p) => p.name.toLowerCase().includes(l.problem.toLowerCase())) && (l.and === "Care gap due" ? c.gaps.some((g) => g.state.level === "high") : l.and === "Coming today" ? c.next.startsWith("Today") : true)).map((l) => l.id) } })
  },
  async lists() { return structuredClone(state().lists) },
  async addList(_who, l) { state().lists.push({ ...l, id: newId("list") }) },
  async messageList(who, list) { return (await chart.patients(who)).filter((p) => (list === "all" ? true : list === "today" ? p.today : list === "diabetes" ? p.diabetes : list === "gaps" ? p.gap : p.lists.includes(list))).length },
  async addPatient(_who, p) {
    const s = state(), id = newId("p"), faces = ["maya", "finn", "iris", "noor"] as const, age = Math.max(0, new Date().getFullYear() - Number(/\d{4}/.exec(p.born)?.[0] ?? 0))
    s.charts[id] = { ...structuredClone(get("iris")), id, name: p.name, face: faces[s.next % 4], sex: p.sex, age: String(age), born: p.born, record: `DEMO-${String(100 + s.next).padStart(4, "0")}`, phone: p.phone, email: p.email, address: "Not given", contact: "Not given", coverage: { plan: p.plan || "Not checked", member: p.member || "Not given", group: "", copay: "Not known", checked: "Not checked yet" }, reason: "First visit", next: "Nothing booked", records: [], appointments: [], documents: [] }
    return id
  },
  async chart(who, id) { const s = state(); if (!Object.hasOwn(s.charts, id)) return null; const seen = (s.seen[id] ??= []), now = `Today, ${clock()}`; if (seen[0]?.who !== who.name || seen[0].when !== now) seen.unshift({ who: who.name, when: now }); return structuredClone(s.charts[id]) },
  async orderables(_who, patient, words, kind) { const w = words.toLowerCase(); return CATALOG.filter((o) => (!o.only || o.only === patient) && (!kind || o.kind === kind) && o.name.toLowerCase().includes(w)).map(({ warnings, only: _only, ...o }) => ({ ...o, ...(warnings?.[patient] && { warning: warnings[patient] }) })) },
  async acknowledge(who, id, did) { clinician(who); const c = get(id); c.alert = null; c.visit.critical = { by: who.name, when: clock(), did } },
  async signNote(who, id) {
    clinician(who); const c = get(id); open(c); if (c.visit.signed) throw new Error("Already signed")
    if (!placeIsKnown(id)) throw new Error("Ask where they are first")
    c.visit.signed = { by: who.name, when: clock() }
    c.records = c.records.filter((r) => !r.open)
    c.records.unshift({ id: newId("r"), when: "Today", what: "Visit note", by: who.name, about: c.reason, kind: "Visits", text: `${c.visit.note.history}\n\n${c.visit.note.plan.map((p, i) => `${i + 1}. ${p.name}: ${p.text}`).join("\n")}` })
  },
  async signOrders(who, id, orders) {
    clinician(who); const c = get(id); open(c)
    if (orders.length !== c.visit.orders.length || !c.visit.orders.every((o) => orders.includes(o.id))) throw new Error("The list changed. Look at it again.")
    // Pharmacies first. If the service says no, nothing here is marked as signed. The order's own id is the key, so trying again never sends twice.
    const by = { id: who.id, name: who.name, npi: who.npi ?? "" }, about = { id: c.id, name: c.name, born: c.born, sex: c.sex, address: c.address }, went: Record<string, string> = {}
    for (const o of c.visit.orders) {
      if (o.rx) went[o.id] = (await prescribing().send(o.id, { patient: about, medicine: o.name, ...o.rx, pharmacy: c.pharmacy, diagnosis: o.code }, by)).reference
      if (o.halts) await prescribing().cancel(o.id, { patient: c.id, medicine: o.halts.medicine, pharmacy: c.pharmacy, why: o.name }, by)
    }
    for (const o of c.visit.orders) {
      const h = o.halts, m = h && c.medicines.find((y) => y.name === h.medicine); if (m) m.state = { level: "plain", text: h.how === "stop" ? "Stopped" : "On hold" }
      if (o.rx) c.medicines.unshift({ name: o.name, how: o.rx.how, for: c.problems.find((y) => y.code === o.code)?.name ?? "This visit", by: who.name, filled: "", left: `${o.rx.refills} left`, state: { level: "ok", text: "Sent" } })
    }
    c.records.unshift(...c.visit.orders.map((o) => ({ id: newId("r"), when: "Today", what: o.name, by: who.name, about: o.detail, kind: (o.kind === "Lab" ? "Labs" : o.kind === "Imaging" ? "Imaging" : "Procedures") as "Labs", text: `Ordered and signed today at ${clock()}.${went[o.id] ? ` Sent to ${c.pharmacy}, reference ${went[o.id]}.` : ""}${o.because ? ` Reason given after a warning: ${o.because}` : ""}` })))
    c.visit.sent = { count: (c.visit.sent?.count ?? 0) + orders.length, when: clock() }; c.visit.orders = []
  },
  async addToRecord(who, id, record, words) { const r = get(id).records.find((x) => x.id === record); if (!r) throw new Error("No such record"); (r.added ??= []).push({ by: who.name, when: `Today, ${clock()}`, text: words }) },
  async draftNote(_who, id) { const w = WRITTEN[id]; return id === "rowan" ? { words: w.story, agreed: "9:30", unsure: [{ what: "How long she has taken ibuprofen", why: "She said both three and four weeks" }] } : null },
  async checkRegistry(_who, id) { get(id); return [] },
  async accessLog(_who, id) { get(id); return [...(state().seen[id] ?? []).slice(0, 20), { who: "Nurse Demo", when: "Today, 9:22, vitals" }, { who: "Frankie Desk", when: "Today, 9:14, check-in" }, { who: "Bo Trial", when: "December 23, claim" }] },
  async changeChart(who, id, x) {
    const c = get(id), v = c.visit
    switch (x.do) {
      case "review": open(c); if (x.undo) delete v.reviewed[x.what]; else v.reviewed[x.what] = clock(); return
      case "why-here": open(c); c.reason = x.reason; v.words = x.words; return
      case "screening": open(c); v.screening[x.what] = x.answer; return
      case "vitals": { open(c); const lb = Number(x.weight), old = c.vitals[c.vitals.length - 1], bmi = old && lb ? (Number(old.bmi) * lb / Number(old.weight)).toFixed(1) : "", now = { when: "Today", pressure: x.pressure, pulse: x.pulse, temperature: x.temperature, oxygen: x.oxygen, weight: x.weight, bmi }; c.vitals = [...c.vitals.filter((y) => y.when !== "Today"), now]; v.reviewed.vitals = clock(); return }
      case "allergy": c.allergies = [...c.allergies.filter((a) => a.name !== x.name), { name: x.name, reaction: x.reaction, severity: x.severity, checked: `Today, from the ${x.from.toLowerCase()}` }]; c.allergyLine = c.allergies.map((a) => a.name).join(". "); return
      case "problem": { const p = { name: x.name, code: c.problems.find((y) => y.name === x.old)?.code ?? "To code", since: x.since, state: { level: LEVELS[x.state] ?? "plain", text: x.state }, note: x.note }; c.problems = c.problems.some((y) => y.name === x.old) ? c.problems.map((y) => (y.name === x.old ? p : y)) : [...c.problems, p]; if (x.today && !v.signed && !v.note.plan.some((y) => y.name === x.name)) v.note.plan.push({ name: x.name, code: p.code, text: x.note }); return }
      case "resolve": { const p = c.problems.find((y) => y.name === x.name); if (!p) throw new Error("No such problem"); c.problems = c.problems.filter((y) => y !== p); const h = c.history.find((y) => y.name === "Medical"); if (x.toHistory && h) h.text += ` ${p.name}, ended ${x.ended}.`; return }
      case "stop-medicine": { const m = c.medicines.find((y) => y.name === x.name); if (!m) throw new Error("No such medicine"); c.medicines = c.medicines.filter((y) => y !== m); const h = c.history.find((y) => y.name === "Medical"); if (h) h.text += ` ${m.name} stopped today: ${x.why.toLowerCase()}.`; return }
      case "refill": { clinician(who); const m = c.medicines.find((y) => y.name === x.name); if (!m) throw new Error("No such medicine"); await prescribing().send(newId("refill"), { patient: { id: c.id, name: c.name, born: c.born, sex: c.sex, address: c.address }, medicine: m.name, how: m.how, count: x.count, refills: x.refills, words: "", generic: true, pharmacy: c.pharmacy, diagnosis: "" }, { id: who.id, name: who.name, npi: who.npi ?? "" }); m.filled = "Today"; m.left = `${x.refills} left`; m.state = { level: "ok", text: "Refill sent" }; return }
      case "refuse-refill": { clinician(who); const m = c.medicines.find((y) => y.name === x.name); if (m) m.state = { level: "plain", text: "Refill refused" }; c.messages.push({ from: who.name, when: `Today, ${clock()}`, text: x.words, ours: true }); return }
      case "order": { open(c); const o = CATALOG.find((y) => y.id === x.item); if (!o) throw new Error("No such order"); const w = o.warnings?.[id]; if (w && !x.because.trim()) throw new Error("Say why, after a warning"); if (v.orders.some((y) => y.name === o.name)) return; v.orders.push({ id: newId("o"), name: o.name, kind: o.kind, detail: o.detail, code: o.code || (v.note.plan[0]?.code ?? ""), ...(w && { because: x.because }), ...(o.rx && { rx: o.rx }), ...(o.halts && { halts: o.halts }) }); return }
      case "prescribe": open(c); v.orders.push({ id: newId("o"), name: x.name, kind: "Medication", detail: `${x.how}, ${x.count}, ${x.refills} refills`, rx: { how: x.how, count: x.count, refills: x.refills, words: x.words, generic: x.generic }, code: v.note.plan[0]?.code ?? "" }); return
      case "unorder": v.orders = v.orders.filter((o) => o.id !== x.order); return
      case "order-code": { const o = v.orders.find((y) => y.id === x.order); if (!o) throw new Error("No such order"); o.code = x.code; return }
      case "vaccine": if (!x.sheet || !x.safe) throw new Error("Check both first"); c.vaccines.unshift({ name: x.name, when: "Today", by: x.by }); c.gaps = c.gaps.map((g) => (x.name.split(",")[0] && g.name.toLowerCase().startsWith(x.name.split(",")[0].toLowerCase()) ? { ...g, detail: "Given today", state: { level: "ok", text: "Done" } } : g)); return
      case "history": c.history = [["Medical", x.medical], ["Surgical", x.surgical], ["Family", x.family], ["Social", x.social]].map(([name, text]) => ({ name, text })); return
      case "team-note": c.teamNote = x.words; return
      case "details": Object.assign(c, { name: x.name, phone: x.phone, email: x.email, address: x.address, contact: x.contact, language: x.language }); return
      case "pharmacy": c.pharmacy = x.name; return
      case "may-know": c.mayKnow = x.on ? [...new Set([...c.mayKnow, x.person])] : c.mayKnow.filter((p) => p !== x.person); return
      case "note": open(c); if (v.signed) throw new Error("A signed note can't change"); v.note = { ...(x.byVideo && { byVideo: true }), history: x.history, exam: x.exam, plan: x.plan }; return
      case "level": clinician(who); open(c); v.level = x.level; return
      case "plan-after": open(c); v.comeBack = x.comeBack; v.takeHome = x.takeHome; return
      case "close": { clinician(who); open(c); if (c.alert || !v.signed || v.orders.length || !v.level || !v.reviewed.vitals || !v.reviewed.allergies || !v.reviewed.medicines || !v.reviewed.diagnoses) throw new Error("Something is still open"); v.closed = clock(); claimFrom(c.id, "Today", v.level, v.note.plan[0]?.code ?? ""); return }
      case "bookmark": { const r = c.records.find((y) => y.id === x.record); if (!r) throw new Error("No such record"); r.bookmarked = x.on; return }
      case "answers-checked": { const d = c.documents.find((y) => y.name === x.document); if (!d) throw new Error("No such document"); d.state = { level: "ok", text: "Checked" }; return }
      case "document": c.documents.unshift({ name: x.name || x.kind, when: `Today, ${clock()}`, state: { level: "ok", text: "On file" } }); return
      case "message": c.messages.push({ from: who.name, when: `Today, ${clock()}`, text: x.words, ours: true }); return
      case "call": c.records.unshift({ id: newId("r"), when: "Today", what: "Phone call", by: who.name, about: x.how, kind: "Visits", text: x.words || x.how }); return
      case "book": { const when = bookSlot(id, x); c.appointments.push({ when, what: x.what, with: x.with, state: "Booked" }); if (c.next === "Nothing booked") c.next = when; return }
      case "refer": clinician(who); addReferral(id, x); return
      case "cancel-visit": dropSlot(id, x.when); c.appointments = c.appointments.filter((a) => a.when !== x.when); return
      case "send": if (x.what === "form") addForm(id, x.words); return
    }
  },
}
