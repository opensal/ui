import type { StaffMember } from "@/lib/session"
import type { FaceName } from "./types"

/** How something is. It is always shown with a shape and a word, never with a color alone. */
export type Level = "ok" | "pending" | "high" | "low" | "critical" | "plain"
export type Mark = { level: Level; text: string }
export type Allergy = { name: string; reaction: string; severity: string; checked: string }
export type Problem = { name: string; code: string; since: string; state: Mark; note: string }
export type Medicine = { name: string; how: string; for: string; by: string; filled: string; left: string; state: Mark; /** When they took it, as parts of the time the trends show: 0 is its start and 1 is now. */ span?: [number, number] }
export type Vitals = { when: string; pressure: string; pulse: string; temperature: string; oxygen: string; weight: string; bmi: string }
export type LabTest = { name: string; unit: string; low: number; high: number; /** Oldest first, one for each day in `labDays`. Null when it was not measured. */ values: (number | null)[]; flags: ("high" | "low" | "critical" | null)[] }
export type RecordKind = "Visits" | "Labs" | "Imaging" | "Procedures" | "Letters" | "Outside"
export type ChartRecord = { id: string; when: string; what: string; by: string; about: string; kind: RecordKind; text: string; /** True while the visit goes on: nobody has signed it yet. */ open?: boolean; bookmarked?: boolean; added?: { by: string; when: string; text: string }[] }
export type OrderKind = "Lab" | "Imaging" | "Medication" | "Procedure" | "Vaccine" | "Referral"
export type Order = { id: string; name: string; kind: OrderKind; detail: string; code: string; /** Why it was ordered after a warning. */ because?: string; /** Set for a prescription that goes to a pharmacy. */ rx?: Rx; /** Set when the order stops or holds a medicine they take. */ halts?: { medicine: string; how: "stop" | "hold" } }
export type Rx = { how: string; count: string; refills: string; words: string; generic: boolean }
export type CatalogItem = { id: string; name: string; kind: OrderKind; detail: string; code: string; /** Why this is not safe for this person, if it isn't. */ warning?: string; rx?: Rx; halts?: Order["halts"] }
export type Exam = "general" | "heart" | "lungs" | "joints"
export type NoteDraft = { /** On video nobody can listen or touch, so the exam has other words. */ byVideo?: boolean; history: string; exam: Record<Exam, { state: "normal" | "not-normal" | "not-examined"; found: string }>; plan: { name: string; code: string; text: string }[] }
export const REVIEWS = ["vitals", "allergies", "medicines", "problems", "diagnoses"] as const
export type Review = (typeof REVIEWS)[number]
/** The short questions of rooming, and the answers they allow. */
export const SCREENING = { falls: { ask: "Falls in the last year", answers: ["No", "Yes"] }, smoking: { ask: "Smoking or vaping", answers: ["Never", "Before", "Now"] }, mood: { ask: "Little interest, or feeling down", answers: ["Not at all", "Some days", "Most days"] }, safe: { ask: "Safe at home", answers: ["Yes", "No", "Prefer not to say"] } } as const
export type Screening = keyof typeof SCREENING

export type Chart = {
  id: string; name: string; face: FaceName; sex: string; age: string; born: string; record: string; language: string
  phone: string; email: string; address: string; contact: string; doctor: string; pharmacy: string
  coverage: { plan: string; member: string; group: string; copay: string; checked: string }
  owes: string; next: string; last: string; reason: string; allergyLine: string; teamNote: string; portal: string
  /** What nobody has acted on yet. */
  alert: string | null
  /** What helps to decide about it. */
  alertFacts?: { label: string; value: string }[]
  allergies: Allergy[]; problems: Problem[]; medicines: Medicine[]; vitals: Vitals[]; labDays: string[]; labs: { group: string; tests: LabTest[] }[]
  records: ChartRecord[]; gaps: { name: string; detail: string; state: Mark }[]; vaccines: { name: string; when: string; by: string }[]
  history: { name: string; text: string }[]; documents: { name: string; when: string; state: Mark }[]
  messages: { from: string; when: string; text: string; ours: boolean }[]; appointments: { when: string; what: string; with: string; state: string }[]
  mayKnow: string[]
  visit: {
    /** When each part was looked at today, or nothing. */
    reviewed: Partial<Record<Review, string>>
    critical?: { by: string; when: string; did: string }
    note: NoteDraft; signed?: { by: string; when: string }
    orders: Order[]; sent?: { count: number; when: string }
    words: string; screening: Partial<Record<Screening, string>>
    level?: string; closed?: string; comeBack: string; takeHome: string
  }
}
export type PatientRow = { id: string; name: string; face: FaceName; born: string; record: string; age: string; sex: string; next: string; last: string; doctor: string; plan: string; needs: Mark; today: boolean; diabetes: boolean; gap: boolean; /** The saved lists this person is on. */ lists: string[] }
/** A list that keeps itself up to date. */
export type SavedList = { id: string; name: string; problem: string; and: string; shared: boolean }
export const LIST_PROBLEMS = ["Diabetes", "High blood pressure", "Asthma"] as const, LIST_RULES = ["Care gap due", "Coming today", "Everyone with it"] as const
export type NewPerson = { name: string; born: string; sex: string; phone: string; email: string; plan: string; member: string }

/** Everything somebody can change in a chart. Signing is not here: only a person can do that, one thing at a time. */
export type ChartChange =
  | { do: "review"; what: Review; undo: boolean }
  | { do: "why-here"; reason: string; words: string }
  | { do: "screening"; what: Screening; answer: string }
  | { do: "vitals"; pressure: string; pulse: string; temperature: string; oxygen: string; weight: string; pain: string }
  | { do: "allergy"; name: string; reaction: string; severity: string; from: string }
  | { do: "problem"; old: string; name: string; since: string; state: string; note: string; today: boolean }
  | { do: "resolve"; name: string; ended: string; toHistory: boolean }
  | { do: "stop-medicine"; name: string; why: string; tellPharmacy: boolean }
  | { do: "refill"; name: string; count: string; refills: string }
  | { do: "refuse-refill"; name: string; why: string; words: string; offerVisit: boolean }
  | { do: "order"; item: string; because: string }
  | { do: "prescribe"; name: string; how: string; count: string; refills: string; words: string; generic: boolean }
  | { do: "unorder"; order: string }
  | { do: "order-code"; order: string; code: string }
  | { do: "vaccine"; name: string; lot: string; expires: string; where: string; by: string; sheet: boolean; safe: boolean }
  | { do: "history"; medical: string; surgical: string; family: string; social: string }
  | { do: "team-note"; words: string }
  | { do: "details"; name: string; phone: string; email: string; address: string; contact: string; language: string }
  | { do: "pharmacy"; name: string }
  | { do: "may-know"; person: string; on: boolean }
  | { do: "note"; byVideo?: boolean; history: string; exam: NoteDraft["exam"]; plan: NoteDraft["plan"] }
  | { do: "level"; level: string }
  | { do: "plan-after"; comeBack: string; takeHome: string }
  | { do: "close" }
  | { do: "bookmark"; record: string; on: boolean }
  | { do: "answers-checked"; document: string }
  | { do: "document"; name: string; kind: string }
  | { do: "message"; about: string; words: string; mayReply: boolean }
  | { do: "call"; how: string; words: string; again: boolean }
  | { do: "book"; what: string; with: string; why: string; day: string; from: number }
  | { do: "refer"; kind: string; to: string; soon: string; visits: string; ask: string }
  | { do: "cancel-visit"; when: string; why: string; offer: boolean }
  /** Something that leaves the chart: a copy, a letter, a task, a form, a request for records. */
  | { do: "send"; what: "copy" | "letter" | "task" | "form" | "records" | "handout" | "results" | "reminder" | "summary"; to: string; words: string }

export interface ChartSource {
  patients(who: StaffMember): Promise<PatientRow[]>
  lists(who: StaffMember): Promise<SavedList[]>
  addList(who: StaffMember, list: Omit<SavedList, "id">): Promise<void>
  /** Writes to everybody on a list who allows it. Gives back how many. */
  messageList(who: StaffMember, list: "all" | "today" | "diabetes" | "gaps" | (string & {}), words: string): Promise<number>
  addPatient(who: StaffMember, person: NewPerson): Promise<string>
  /** Null when there is no such person, or this person may not see them. Never say which. Write every opening in the access log. */
  chart(who: StaffMember, id: string): Promise<Chart | null>
  /** Orders whose name holds these words, with what makes each one unsafe for this person. */
  orderables(who: StaffMember, patient: string, words: string, kind: OrderKind | null): Promise<CatalogItem[]>
  /** Refuse an order with a warning when there is no reason. */
  changeChart(who: StaffMember, patient: string, change: ChartChange): Promise<void>
  /** Only a clinician. Keep what they did, their name and the time. */
  acknowledge(who: StaffMember, patient: string, did: string): Promise<void>
  signNote(who: StaffMember, patient: string): Promise<void>
  /** Sends the orders out. Refuse when `orders` is not exactly what waits: the person has to have seen every one. */
  signOrders(who: StaffMember, patient: string, orders: string[]): Promise<void>
  addToRecord(who: StaffMember, patient: string, record: string, words: string): Promise<void>
  /** A draft written from the talk in the room, if you have a service for that and the patient agreed. Null when there is none. A person reads it, changes it and signs. */
  draftNote(who: StaffMember, patient: string): Promise<{ words: string; agreed: string; unsure: { what: string; why: string }[] } | null>
  /** Vaccines that the state registry knows of and this chart does not. */
  checkRegistry(who: StaffMember, patient: string): Promise<{ name: string; when: string }[]>
  accessLog(who: StaffMember, patient: string): Promise<{ who: string; when: string }[]>
}
