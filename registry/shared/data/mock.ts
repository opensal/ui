// A backend made of made-up people, for demos and tests. It lives in memory and forgets everything when the page closes.
import type { Slot } from "../blocks/booking"
import type { Coded } from "../clinical"
import { sameName } from "../clinical"
import { addDays, formatDate, today as todayHere, weekday, type PlainDate } from "../dates"
import { fail, ok, type AddableType, type ClinicalAdapter, type Page, type Records, type RecordType, type Result } from "./adapter"

export interface MockOptions {
  /** How long every answer takes, in milliseconds. */
  delay?: number
  pageSize?: number
  today?: PlainDate
  /** Records of your own for a made-up person, shown before the ones they already have: `{ "demo-0042": { labs: [panel] } }`. */
  records?: Record<string, Partial<{ [T in RecordType]: Records[T][] }>>
  /** Return true to lose the answer to a call, the way a bad connection does. The save itself still happened. */
  drop?: (operation: string) => boolean
}
type Chart = { [T in RecordType]: Records[T][] } & { patient: { name: string; sex: string; birthDate: string; recordNumber: string } }

const coded = (system: string) => (text: string, code: string): Coded => ({ text, codings: [{ system, code }] }), icd = coded("http://hl7.org/fhir/sid/icd-10-cm"), cvx = coded("http://hl7.org/fhir/sid/cvx"), rx = coded("http://www.nlm.nih.gov/research/umls/rxnorm")
const TEST = { id: "dr-test", name: "Dr. Test" }, MOCK = { id: "dr-mock", name: "Dr. Mock" }
const empty = (): Omit<Chart, "patient"> => ({ allergies: [], problems: [], reportedMedicines: [], prescriptions: [], immunizations: [], labs: [], goals: [], care: [], consents: [], visits: [], notes: [] })
const people = (today: PlainDate): Record<string, Chart> => ({
  "demo-0042": {
    patient: { name: "Rowan Sample", sex: "Female", birthDate: "1968-03-14", recordNumber: "DEMO-0042" },
    allergies: [{ id: "a1", substance: rx("Penicillin", "70618"), reaction: "Hives", severity: "moderate", source: "Confirmed 3 Feb 2026" }, { id: "a2", substance: { text: "Shellfish" }, reaction: "Lip swelling", source: "From intake form", review: "pending" }],
    problems: [{ id: "p1", problem: icd("Type 2 diabetes", "E11.9"), since: "2019" }, { id: "p2", problem: icd("High blood pressure", "I10"), since: "2017" }, { id: "p3", problem: icd("Kidney disease, stage 3a", "N18.31"), since: "2024" }],
    reportedMedicines: [{ id: "m1", medicine: { text: "Ibuprofen" }, dose: "400 mg", frequency: "As needed", source: "Reported today", review: "pending" }],
    prescriptions: [{ id: "r1", medicine: rx("Lisinopril", "29046"), strength: "20 mg", directions: "One tablet, once a day", prescriber: "Dr. Test", date: "2026-02-03", refills: 3 }, { id: "r2", medicine: rx("Metformin", "6809"), strength: "500 mg", directions: "One tablet, twice a day with food", prescriber: "Dr. Test", date: "2026-02-03", refills: 3 }],
    immunizations: [{ id: "i1", vaccine: cvx("Flu, 2025 to 2026", "140"), status: "given", date: "2025-10-14", lot: "FX2201", arm: "left" }],
    labs: [{ id: "l1", name: "Blood chemistry", shortName: "chemistry", date: today, taken: "Taken today, 7:40 AM", results: [{ id: "k", name: "Potassium", value: "6.2", unit: "mmol/L", range: { low: 3.5, high: 5.1 }, critical: true, history: [{ label: "Oct", value: 4.9 }, { label: "Nov", value: 5.3 }] }, { id: "na", name: "Sodium", value: "139", unit: "mmol/L", range: { low: 135, high: 145 }, history: [{ label: "Oct", value: 141 }, { label: "Nov", value: 140 }] }] }],
    goals: [{ id: "g1", text: "Walk with my sister most days", progress: { from: 0, now: 3, to: 5 }, detail: "3 of 5 days last week", due: "By March 2027" }],
    care: [{ id: "bp", name: "High blood pressure", aim: "Aim: below 130/80", tasks: [{ id: "t1", text: "Repeat potassium test", owner: "Dr. Test", due: "Today" }, { id: "t2", text: "Ask about ibuprofen use", due: "By 28 Dec" }] }],
    consents: [{ id: "share", name: "Sharing with a specialist", status: "undecided", detail: "Not decided yet" }],
    visits: [{ id: "v1", reason: "Follow-up", at: `${addDays(today, 12)}T10:30`, clinician: "Dr. Test" }],
    notes: [{ id: "n1", title: "Follow-up", status: "draft" }],
  },
  // Someone with nothing recorded, because an empty chart has to look right too.
  "demo-0017": { patient: { name: "Ada Example", sex: "Female", birthDate: "1991-07-02", recordNumber: "DEMO-0017" }, ...empty() },
})
/** The ids of the made-up people. Rowan ("demo-0042") has a critical potassium result, two allergies (one waiting for review), three problems, medicines, a vaccine, a goal, a care plan and a visit. Ada ("demo-0017") has nothing recorded, so you can see an empty chart. */
export const MOCK_PATIENTS = { rowan: "demo-0042", ada: "demo-0017" }
const nameOf = (r: object) => { const { substance, problem, medicine, vaccine, text } = r as { substance?: Coded; problem?: Coded; medicine?: Coded; vaccine?: Coded; text?: string }; return (substance ?? problem ?? medicine ?? vaccine)?.text ?? text }
const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

/** A backend of made-up people in memory. Saves work, and are gone when the page closes. */
export function createMockAdapter({ delay = 0, pageSize = 50, today = todayHere(), records = {}, drop }: MockOptions = {}): ClinicalAdapter {
  const charts = people(today), answered = new Map<string, { asked: string; result: Result<unknown> }>(), taken = new Set<string>(), sent = new Set<string>()
  for (const [id, extra] of Object.entries(records)) for (const [type, list] of Object.entries(extra)) { const chart = charts[id]; if (!chart) throw new Error(`The mock has nobody called ${id}. Use one of MOCK_PATIENTS.`); Object.assign(chart, { [type]: [...(copy(list) as object[]), ...(chart[type as RecordType] as object[])] }) }
  let count = 0
  const reply = async <T,>(operation: string, result: Result<T>): Promise<Result<T>> => { if (delay) await new Promise((d) => setTimeout(d, delay)); return drop?.(operation) ? fail({ kind: "unreachable" }) : copy(result) }
  const on = <T,>(operation: string, id: string, work: (chart: Chart) => Result<T>) => reply(operation, Object.hasOwn(charts, id) ? work(charts[id]) : fail({ kind: "not_found_or_not_permitted" }))
  /** The same key gives the same answer and does the work once. The same key with other words is a mistake. */
  const once = <T,>(operation: string, id: string, key: string, asked: unknown, work: (chart: Chart) => Result<T>) => on(operation, id, (chart) => {
    if (!key) return fail({ kind: "invalid", message: "A save needs a key." })
    const at = `${id} ${operation} ${key}`, words = JSON.stringify(asked), before = answered.get(at)
    if (before) return before.asked === words ? (before.result as Result<T>) : fail({ kind: "conflict", reason: "changed" })
    const result = work(chart); if (result.ok) answered.set(at, { asked: words, result: copy(result) }); return result
  })
  const change = <T extends { id: string }>(list: T[], id: string, next: (item: T) => T): Result<T> => { const i = list.findIndex((x) => x.id === id); if (i < 0) return fail({ kind: "not_found_or_not_permitted" }); list[i] = next(list[i]); return ok(list[i]) }
  const free = (id: string) => !taken.has(id) && !id.endsWith("09:30")

  return {
    capabilities: () => reply("capabilities", ok({ read: { allergies: true, problems: true, reportedMedicines: true, prescriptions: true, immunizations: true, labs: true, goals: true, care: true, consents: true, visits: true, notes: true }, add: { allergies: "pending_review", problems: "pending_review", reportedMedicines: "pending_review", immunizations: "applied", goals: "applied" }, withdraw: true, vitals: true, acknowledge: true, consent: true, goalsAndTasks: true, booking: true, notes: true, readAudit: "backend" })),
    patient: (id) => on("patient", id, (c) => ok(c.patient)),
    list: <T extends RecordType>(id: string, type: T, page?: { cursor?: string }) => on("list", id, (c): Result<Page<Records[T]>> => {
      const all = c[type] as Records[T][] | undefined, from = Number(page?.cursor ?? 0)
      if (!all) return fail({ kind: "unsupported" })
      return ok({ items: all.slice(from, from + pageSize), ...(all.length > from + pageSize && { next: String(from + pageSize) }) })
    }),
    add: (id, type, record, { idempotencyKey }) => once("add", id, idempotencyKey, [type, record], (c) => {
      const list = c[type] as Records[typeof type][], name = nameOf(record)
      if (!list || !name?.trim()) return fail({ kind: "invalid", message: "Nothing was filled in." })
      if (type !== "immunizations" && list.some((r) => sameName(nameOf(r) ?? "", name))) return fail({ kind: "conflict", reason: "already_exists" })
      const review = type === "allergies" || type === "problems" || type === "reportedMedicines", saved = { ...copy(record), id: `new-${++count}`, ...(review && { source: "Reported today", review: "pending" }) } as unknown as Records[typeof type]
      list.push(saved); return ok({ outcome: review || (saved as { status?: string }).status === "pending" ? "pending_review" : "applied", record: saved })
    }),
    withdraw: (id, type: AddableType, recordId) => on("withdraw", id, (c) => {
      const list = c[type] as { id: string; review?: string }[], i = list?.findIndex((r) => r.id === recordId) ?? -1
      if (i < 0) return fail({ kind: "not_found_or_not_permitted" })
      if (list[i].review !== "pending") return fail({ kind: "conflict", reason: "not_pending" })
      list.splice(i, 1); return ok(null)
    }),
    saveVitals: (id, readings, { idempotencyKey, confirmed }) => once("saveVitals", id, idempotencyKey, readings, () => {
      const unsure = readings.find((r) => r.level === "critical" && !confirmed.includes(r.id))
      return !readings.length ? fail({ kind: "invalid", message: "Nothing was filled in." }) : unsure ? fail({ kind: "invalid", message: "Measure the critical number again first." }) : ok({ outcome: "applied" })
    }),
    acknowledge: (id, panelId, note, { idempotencyKey }) => once("acknowledge", id, idempotencyKey, [panelId, note], (c) => {
      const panel = c.labs.find((p) => p.id === panelId)
      if (!panel) return fail({ kind: "not_found_or_not_permitted" })
      if (panel.acknowledged) return fail({ kind: "conflict", reason: "changed" })
      if (panel.preliminary) return fail({ kind: "invalid", message: "This result is not final yet." })
      if (panel.results.some((r) => r.critical) && !note?.trim()) return fail({ kind: "invalid", message: "Write what you did about the critical result." })
      return change(c.labs, panelId, (p) => ({ ...p, acknowledged: { by: TEST.name, when: "just now", ...(note && { note }) } }))
    }),
    consentWording: (id, consentId) => on("consentWording", id, (c) => (c.consents.some((x) => x.id === consentId) ? ok({ version: "3", paragraphs: ["Sample wording. It is not for real use.", "Your clinic would like to share parts of your record with a specialist who is helping with your care.", "You can change your mind at any time, in the same place you agreed."] }) : fail({ kind: "not_found_or_not_permitted" }))),
    answerConsent: (id, consentId, a, { idempotencyKey }) => once("answerConsent", id, idempotencyKey, [consentId, a], (c) => (a.agree && !sameName(a.signedName ?? "", c.patient.name) ? fail({ kind: "invalid", message: "The name has to match." }) : change(c.consents, consentId, (x) => ({ ...x, status: a.agree ? "agreed" : "declined", detail: `${a.agree ? "Agreed" : "Said no"} ${formatDate(today)}, version ${a.wording.version}` })))),
    withdrawConsent: (id, consentId, { idempotencyKey }) => once("withdrawConsent", id, idempotencyKey, consentId, (c) => change(c.consents, consentId, (x) => ({ ...x, status: "withdrawn", detail: `Withdrawn ${formatDate(today)}` }))),
    setGoalMet: (id, goalId, met) => on("setGoalMet", id, (c) => change(c.goals, goalId, (g) => ({ ...g, met }))),
    setTask: (id, taskId, next) => on("setTask", id, (c) => {
      const task = c.care.flatMap((p) => p.tasks).find((t) => t.id === taskId)
      if (!task) return fail({ kind: "not_found_or_not_permitted" })
      if (next.done && !(next.owner ?? task.owner)) return fail({ kind: "invalid", message: "Give this task an owner first." })
      Object.assign(task, next); return ok(null)
    }),
    services: () => reply("services", ok({ services: [{ id: "follow-up", name: "Follow-up", minutes: 30 }, { id: "new", name: "New problem", minutes: 45 }], clinicians: [TEST, MOCK] })),
    slots: (id, { serviceId, clinicianId, from = addDays(today, 1) }) => on("slots", id, () => ok(Array.from({ length: 21 }, (_, i) => addDays(from, i)).filter((d) => weekday(d) % 6 !== 0).flatMap((d) => ["09:00", "09:30", "10:00", "14:00"].flatMap((t) => [TEST, MOCK].filter((who) => !clinicianId || who.id === clinicianId).slice(0, 1).map((clinician): Slot => ({ id: `${serviceId}|${clinician.id}|${d}T${t}`, start: `${d}T${t}`, clinician, taken: !free(`${serviceId}|${clinician.id}|${d}T${t}`) }))))),
    ),
    book: (id, { serviceId, slotId, replaces }, { idempotencyKey }) => once("book", id, idempotencyKey, [serviceId, slotId, replaces], (c) => {
      const [, who, at] = slotId.split("|")
      if (!at) return fail({ kind: "invalid", message: "Pick a time." })
      if (!free(slotId)) return fail({ kind: "conflict", reason: "taken" })
      if (replaces && !c.visits.some((v) => v.id === replaces)) return fail({ kind: "not_found_or_not_permitted" })
      taken.add(slotId); if (replaces) c.visits = c.visits.filter((v) => v.id !== replaces)
      const visit = { id: `visit-${++count}`, reason: serviceId === "new" ? "New problem" : "Follow-up", at, clinician: who === MOCK.id ? MOCK.name : TEST.name }
      c.visits.push(visit); return ok({ id: visit.id, outcome: "applied" })
    }),
    cancelVisit: (id, visitId) => on("cancelVisit", id, (c) => { if (!c.visits.some((v) => v.id === visitId)) return fail({ kind: "not_found_or_not_permitted" }); c.visits = c.visits.filter((v) => v.id !== visitId); return ok(null) }),
    saveNote: (id, noteId, text, { idempotencyKey }) => once("saveNote", id, idempotencyKey, [noteId, text], (c) => (!c.notes.some((n) => n.id === noteId) ? fail({ kind: "not_found_or_not_permitted" }) : sent.has(noteId) ? fail({ kind: "conflict", reason: "changed" }) : ok({ outcome: "draft" }))),
    sendNote: (id, noteId, text, clinicianId, { idempotencyKey }) => once("sendNote", id, idempotencyKey, [noteId, text, clinicianId], (c) => { if (!c.notes.some((n) => n.id === noteId)) return fail({ kind: "not_found_or_not_permitted" }); sent.add(noteId); return ok({ outcome: "pending_review" }) }),
    takeBackNote: (id, noteId) => on("takeBackNote", id, (c) => (!c.notes.some((n) => n.id === noteId) ? fail({ kind: "not_found_or_not_permitted" }) : sent.delete(noteId) ? ok(null) : fail({ kind: "conflict", reason: "not_pending" }))),
  }
}
