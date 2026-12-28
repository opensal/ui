import "server-only"

import type { StaffMember } from "@/lib/session"
import { addDays, clockOf, type CalendarStaff, type FormRule, type FormTemplate, type Letter, type OrderRow, type Question, type Referral, type Sent, type Slot, type Waiting, type Who, type WorkSource } from "../work"
import { clinician, get } from "./chart"
import { FORMS, LETTERS, LIBRARY, ORDERS, REFERRALS, VISITS } from "./work-data"

type By<T> = Omit<T, "patient"> & { patient: string }
type SlotOf = { id: string; patient: string; what: string; day: string; from: number; minutes: number; with: string; confirmed: boolean; arrived: boolean }
type State = { slots: SlotOf[]; waitlist: By<Waiting>[]; letters: By<Letter>[]; sent: Sent[]; covering: boolean; orders: By<OrderRow>[]; reviewed: string[]; referrals: By<Referral>[]; forms: typeof FORMS; library: FormTemplate[]; rules: Record<FormRule, boolean>; next: number }
const TODAY = "2026-12-28", NOW = 9 * 60 + 41
const STAFF: CalendarStaff[] = [{ id: "dt", name: "Dr. Test", room: "Room 2" }, { id: "ds", name: "Dr. Sample", room: "Room 1" }, { id: "nd", name: "Nurse Demo", room: "Room 3" }]
const q = (id: string, kind: Question["kind"], ask: string, choices: string[] = [], must = true): Question => ({ id, kind, ask, choices, must })
const KNEE: Question[] = [q("q1", "one", "Which knee hurts?", ["Left", "Right", "Both"]), q("q2", "number", "How bad is it today?", ["0", "10"]), q("q3", "any", "What makes it worse?", ["Stairs", "Sitting", "Walking"]), q("q4", "short", "What have you taken for it?", [], false), q("q5", "signature", "Sign here")]
const place = globalThis as typeof globalThis & { sampleWork?: State }
const state = () => (place.sampleWork ??= {
  slots: VISITS.map(([d, who, from, minutes, patient, what, confirmed], i) => ({ id: `s${i}`, patient, what, day: addDays(TODAY, d), from, minutes, with: who, confirmed, arrived: d === 0 && who === "dt" && from <= 570 })),
  waitlist: [["ben", "Dr. Sample", "Hearing check", "After 3 PM", "4 days"], ["esme", "Dr. Test", "Earlier results visit", "Any morning", "2 days"], ["noor", "Nurse Demo", "Shingles vaccine", "Tuesday or Thursday", "1 day"], ["finn", "Dr. Test", "Physical", "Before 10 AM", "Today"]].map(([patient, w, wants, when, since], i) => ({ id: `w${i}`, patient, with: w, wants, when, since })),
  letters: structuredClone(LETTERS), sent: [], covering: true, orders: structuredClone(ORDERS), reviewed: [], referrals: structuredClone(REFERRALS), forms: structuredClone(FORMS),
  library: LIBRARY.map((t) => ({ ...t, questions: structuredClone(KNEE) })), rules: { new: true, yearly: true, video: true, remind: true }, next: 1,
})
const id = (p: string) => `${p}${Date.now().toString(36)}${state().next++}`
const who = (patient: string): Who => { const { id: i, name, face, born, record } = get(patient); return { id: i, name, face, born, record } }
const find = <T extends { id: string }>(list: T[], i: string) => { const x = list.find((y) => y.id === i); if (!x) throw new Error("Not found"); return x }
const staffOf = (name: string) => STAFF.find((s) => s.id === name || s.name === name) ?? STAFF[0]
const shown = (day: string, from: number) => `${day === TODAY ? "Today" : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`))}, ${clockOf(from)}`
const LUNCH = [750, 780], free = (staff: string, day: string, from: number, minutes: number, but = "") => !state().slots.some((s) => s.id !== but && s.with === staff && s.day === day && s.from < from + minutes && from < s.from + s.minutes)
const weekend = (day: string) => [0, 6].includes(new Date(`${day}T12:00:00Z`).getUTCDay())
/** The clinic is open 9 to 5 on weekdays, with a break at 12:30. */
function openTimes(staff: string, day: string) { const out: number[] = []; if (weekend(day) || day < TODAY || day === "2027-01-01") return out; for (let t = 540; t + 30 <= 1020; t += 30) if ((t < LUNCH[0] || t >= LUNCH[1]) && (day > TODAY || t > NOW) && free(staff, day, t, 30)) out.push(t); return out }
const freeDays = (staff: string, n = 5) => { const out: { day: string; times: number[] }[] = []; for (let d = TODAY, i = 0; out.length < n && i < 30; d = addDays(d, 1), i++) { const times = openTimes(staff, d); if (times.length) out.push({ day: d, times }) } return out }

export function bookSlot(patient: string, x: { what: string; with: string; why: string; day: string; from: number }) {
  const s = staffOf(x.with), minutes = x.what === "Yearly physical" ? 45 : 30
  if (!openTimes(s.id, x.day).includes(x.from) || !free(s.id, x.day, x.from, minutes)) throw new Error("Somebody took this time")
  state().slots.push({ id: id("s"), patient, what: x.what === "Video visit" ? `Video, ${x.why || "visit"}` : x.why || x.what, day: x.day, from: x.from, minutes, with: s.id, confirmed: false, arrived: false })
  const w = state().waitlist.findIndex((y) => y.patient === patient); if (w >= 0) state().waitlist.splice(w, 1)
  return shown(x.day, x.from)
}
export function dropSlot(patient: string, when: string) { const s = state(); s.slots = s.slots.filter((y) => y.patient !== patient || shown(y.day, y.from) !== when) }
export function addReferral(patient: string, x: { kind: string; to: string; soon: string; visits: string; ask: string }) { state().referrals.unshift({ id: id("re"), way: "sent", patient, where: `To ${x.kind.toLowerCase()}, ${x.to}`, at: "Today", mark: { level: "pending", text: "No reply yet" }, why: x.ask, soon: x.soon, approval: "Not checked", visits: `${x.visits} visits asked`, steps: [{ title: "Sent", detail: `Today ${clockOf(NOW)}`, state: "done" }, { title: "Received", detail: "", state: "now" }, { title: "Visit booked", detail: "", state: "later" }, { title: "Seen", detail: "", state: "later" }, { title: "Letter back in chart", detail: "", state: "later" }] }) }
export function addForm(patient: string, name: string) { const t = state().library.find((y) => y.name === name); state().forms.unshift({ id: id("fo"), kind: t?.kind ?? "form", name, patient, at: "Sent today", done: 0, mark: { level: "high", text: "Not started" }, next: "send" }); if (t) t.times++ }

/** What a chart says about a request, so the same thing never waits in two places. */
const refillDone = (l: { patient: string; medicine?: string }) => { const m = l.medicine && get(l.patient).medicines.find((y) => y.name.startsWith(l.medicine ?? "")); return m && (m.state.text === "Refill sent" || m.state.text === "Refill refused") ? m.state.text : m ? undefined : "Not on their list" }
function finished(l: By<Letter>) { if (l.done) return l.done; if (l.folder === "refill") return refillDone(l); if (l.folder === "result" && l.mark.level === "critical" && !get(l.patient).alert) return "Acknowledged"; if (l.folder === "finish" && get(l.patient).visit.closed) return "Visit closed"; return undefined }
const letter = (l: By<Letter>): Letter => { const done = finished(l); return { ...structuredClone(l), patient: who(l.patient), ...(done && { done }) } }

export const work: WorkSource = {
  async week(_who, day) {
    const s = state(), start = day ?? TODAY, back = (new Date(`${start}T12:00:00Z`).getUTCDay() + 6) % 7, monday = addDays(start, -back), days = [0, 1, 2, 3, 4].map((n) => addDays(monday, n))
    return {
      days, today: TODAY, now: days.includes(TODAY) ? NOW : null, staff: STAFF,
      visits: s.slots.filter((x) => days.includes(x.day)).sort((a, b) => a.day.localeCompare(b.day) || a.from - b.from).map((x): Slot => { const c = get(x.patient), video = x.what.startsWith("Video"); return { id: x.id, patient: who(x.patient), what: x.what, day: x.day, from: x.from, minutes: x.minutes, with: x.with, video, where: video ? "Video" : staffOf(x.with).room, reply: x.arrived ? { level: "ok", text: "Checked in" } : x.confirmed ? { level: "ok", text: "Confirmed" } : { level: "pending", text: "Not confirmed" }, coverage: c.coverage.plan, copay: c.coverage.copay, form: x.patient === "iris" ? "" : "Nothing new for the chart.", arrived: x.arrived } }),
      waitlist: s.waitlist.map((w) => ({ ...w, patient: who(w.patient) })), free: freeDays("dt", 3),
    }
  },
  async freeTimes(_who, staff) { return freeDays(staffOf(staff).id) },
  async moveVisit(_who, i, day, from) { const s = find(state().slots, i); if (!openTimes(s.with, day).includes(from) || !free(s.with, day, from, s.minutes, i)) throw new Error("Somebody took this time"); const old = shown(s.day, s.from), c = get(s.patient), a = c.appointments.find((x) => x.when === old); s.day = day; s.from = from; s.confirmed = false; if (a) a.when = shown(day, from); if (c.next === old) c.next = shown(day, from) },
  async cancelVisit(_who, i) { const st = state(), s = find(st.slots, i), when = shown(s.day, s.from), c = get(s.patient); st.slots = st.slots.filter((x) => x !== s); c.appointments = c.appointments.filter((a) => a.when !== when); if (c.next === when) c.next = c.appointments[0]?.when ?? "Nothing booked" },
  async remindVisit(_who, i) { find(state().slots, i) },
  async arrive(_who, i) { find(state().slots, i).arrived = true },
  async addToWaitlist(_who, x) { get(x.patient); state().waitlist.push({ id: id("w"), ...x, since: "Today" }) },

  async inbox() {
    const s = state(), all = s.letters.map(letter)
    return { open: all.filter((l) => !l.done), done: all.filter((l) => l.done), sent: s.sent, covering: s.covering ? { name: "Dr. Sample", initials: "DS", until: "January 2", waiting: [{ label: "Results", count: 2 }, { label: "Patient messages", count: 1 }, { label: "Refill requests", count: 0 }] } : null }
  },
  async reply(me: StaffMember, i, words) { const s = state(), l = find(s.letters, i); s.sent.unshift({ id: id("se"), to: l.folder === "staff" ? l.by : get(l.patient).name, words, at: `Today, ${clockOf(NOW)}` }); if (l.folder === "message") get(l.patient).messages.push({ from: me.name, when: `Today, ${clockOf(NOW)}`, text: words, ours: true }); l.done = "Replied" },
  async finish(_who, i) { const l = find(state().letters, i); if (l.mark.level === "critical" && get(l.patient).alert) throw new Error("Acknowledge it first"); if (l.folder === "refill" || l.folder === "finish" || l.folder === "cosign") throw new Error("This needs more than a tick"); l.done = "Done" },
  async cosign(me, i) { clinician(me); const l = find(state().letters, i); if (l.folder !== "cosign") throw new Error("Nothing to sign"); l.done = "Co-signed" },
  async writeToStaff(_who, x) { state().sent.unshift({ id: id("se"), to: x.to, words: x.words, at: `Today, ${clockOf(NOW)}` }) },
  async stopCovering() { state().covering = false },

  async orderList() {
    const s = state(), rows = s.orders.map((o): OrderRow => { const critical = o.mark.level === "critical" && !get(o.patient).alert, refill = o.group === "refill" ? refillDone(o) : undefined; return { ...structuredClone(o), patient: who(o.patient), mark: critical ? { level: "ok", text: "Acknowledged" } : s.reviewed.includes(o.id) ? { level: "ok", text: "Reviewed" } : refill ? { level: "ok", text: refill } : o.mark } })
    // What was signed in a visit today shows up here as well.
    const today = [...new Set(s.slots.map((x) => x.patient))].flatMap((p) => { const c = get(p); return c.records.filter((r) => r.when === "Today" && r.text.startsWith("Ordered and signed")).map((r): OrderRow => ({ id: r.id, group: "waiting", patient: who(p), title: r.what, by: r.by, at: "Today", mark: { level: "pending", text: "Sent" }, for: c.reason, next: r.about })) })
    return [...rows.slice(0, 1), ...today, ...rows.slice(1)]
  },
  async review(me, i) { clinician(me); const o = find(state().orders, i); if (o.mark.level === "critical" && get(o.patient).alert) throw new Error("Acknowledge it first"); state().reviewed.push(i) },
  async cancelOrder(_who, i) { const o = find(state().orders, i); o.mark = { level: "plain", text: "Cancelled" }; o.canCancel = false; o.next = "The lab or imaging center was told." },
  async remindOrder(_who, i) { find(state().orders, i) },

  async referrals() { return state().referrals.map((r) => ({ ...structuredClone(r), patient: who(r.patient) })) },
  async sendReferralAgain(_who, i) { const r = find(state().referrals, i), now = r.steps.find((s) => s.state === "now"); if (now) now.detail = `Sent again today, ${clockOf(NOW)}` },
  async sortPage(_who, i, page) {
    const r = find(state().referrals, i), p = find(r.pages ?? [], page), c = get(r.patient)
    if (p.done) return
    p.done = true
    if (p.kind === "allergy") { const [name, reaction] = p.what.replace(" allergy", "").split(", "); if (!c.allergies.some((a) => a.name === name)) c.allergies.push({ name, reaction: reaction.charAt(0).toUpperCase() + reaction.slice(1), severity: "Not known", checked: "From outside records, to confirm" }); c.allergyLine = c.allergies.map((a) => a.name).join(". ") } else c.documents.unshift({ name: p.what, when: "Today", state: { level: "ok", text: "On file" } })
    if (r.pages?.every((x) => x.done)) { r.mark = { level: "ok", text: "Sorted" }; for (const s of r.steps) s.state = "done" }
  },

  async forms() { const s = state(); return { sent: s.forms.map((f) => ({ ...f, patient: who(f.patient) })), library: structuredClone(s.library), rules: { ...s.rules }, onTime: "9 in 10" } },
  async saveForm(_who, f) { const s = state(), detail = `Form, ${f.questions.filter((x) => x.kind !== "section").length} questions`, old = f.id && s.library.find((t) => t.id === f.id); if (old) Object.assign(old, { name: f.name, questions: f.questions, detail }); else s.library.unshift({ id: id("li"), kind: f.questions.some((x) => x.kind === "signature") ? "document" : "form", name: f.name, detail, times: 0, questions: f.questions }) },
  async setFormRule(_who, rule, on) { state().rules[rule] = on },
}
