import type { Day } from "@/lib/days"

/*
 * THE DOOR TO YOUR SERVER. The screens ask only what is written here, and sample.ts answers with made-up people.
 * For real patients, write an object like `sample` that asks your own server, and put it in index.ts. Your server decides who may see what, and writes down who looked: nothing in an app protects a record.
 */

/** Your server said no. Anything else that goes wrong counts as no connection. */
export class Refused extends Error { constructor(public why: "NOT_FOUND" | "SIGNED_OUT" | "WRONG_CODE" | "NOT_ALLOWED") { super(why) } }

export type FaceName = "ada" | "ben" | "mira" | "jonas" | "lena" | "omar" | "priya" | "tom" | "rowan" | "milo" | "june"
export interface Clinician { id: string; name: string; face?: FaceName; /** "Family medicine", "Your doctor" */ role: string }

// ---- Who uses the app ----
/** A record they may open: their own, and the ones they look after. */
export interface RecordOwner { id: string; name: string; /** "Your child, 7 years old" */ detail: string; face?: FaceName; /** It is them. */ me?: boolean }
export type Part = "visits" | "results" | "bills"
/** Somebody who may look at their record. */
export interface Viewer { id: string; name: string; face?: FaceName; /** "Your mother" */ relation: string; /** "May 2026" */ since: string; sees: Record<Part, boolean> }
export interface Notices { visits: boolean; results: boolean; messages: boolean; bills: boolean; medicines: boolean; phone: boolean; email: boolean }
export interface Share { id: string; name: string; detail: string; on: boolean }
export interface Device { id: string; name: string; detail: string; kind: "phone" | "computer"; here?: boolean }
export interface Profile {
  name: string; /** What to call them. */ nick: string; birthDate: Day; number: string; phone: string; email: string; address: string; reach: string
  emergency: { name: string; detail: string }
  language: string; interpreter: boolean
  insurer: string; member: string; group: string
  records: RecordOwner[]; viewers: Viewer[]; notices: Notices; shares: Share[]; devices: Device[]; passkey: boolean; locks: boolean
}

// ---- Visits ----
export type Way = "clinic" | "video"
export interface Visit {
  id: string; /** Whose visit it is. */ of: string; with: Clinician; way: Way; kind: string; minutes: number; day: Day; time: string
  state: "booked" | "finished" | "cancelled"; checkedIn?: boolean
  /** Said in short, when there is no whole summary. */ short?: string
  summary?: { short: string; todo: { title: string; detail?: string; to: "medicine" | "measure" | "visit" }[]; about: string; signed: string }
}
export interface FreeDay { day: Day; times: string[] }
export interface Order { of: string; why: string; way: Way; day: Day; time: string }
/** What they say at check-in. `untrue` are the lines they unticked. */
export interface CheckIn { untrue: string[]; feeling: string; about: string; signature: Signature }
/** Exactly one of them is set. */
export interface Signature { name?: string; /** The line they drew, as an SVG path. */ ink?: string }

// ---- Health ----
export interface Result {
  id: string; name: string; day: Day; value: number; unit: string; low?: number; high?: number; /** Where the arc ends. */ to: number
  /** From your clinic, in plain words. The app never decides this. */ says: string; flag: "Normal" | "High" | "Low"; isNew?: boolean; kind: string
  note?: { from: Clinician; on: Day; text: string }; about: string; before: { label: string; value: number }[]
}
export interface Medicine { id: string; name: string; how: string; why: string; refills: string; /** "Jan 24" */ until: string; by: string; tip: string; canRefill?: boolean; asked?: boolean; /** They told you about it, and nobody has looked yet. */ waiting?: boolean }
export interface TodayDose { id: string; name: string; detail: string; form: "tablet" | "capsule"; taken: boolean }
export interface Line { id: string; title: string; detail: string; waiting?: boolean; more?: string }
export interface Vaccine { id: string; name: string; detail: string; due?: boolean }
export type Measure = "pressure" | "weight"
/** Blood pressure has two numbers, and weight has one. */
export interface Reading { id: string; day: Day; values: number[] }
export interface Paper { id: string; title: string; day: Day; kind: "Visits" | "Letters" | "Results" | "Signed"; text: string; signedBy: string }
export interface Health {
  results: Result[]; medicines: Medicine[]; today: TodayDose[]; stopped: Line[]; allergies: Line[]; conditions: Line[]; vaccines: Vaccine[]; /** They want the one that is due at their next visit. */ vaccineAsked: boolean
  readings: Record<Measure, Reading[]>; /** Said by your clinic about the last reading. */ says: Record<Measure, { text: string; good: boolean }>
  plan: { goal: string; steps: { id: string; title: string; done: boolean }[]; team: Clinician[] } | null; papers: Paper[]
  growth?: [string, string][]
}
export interface Pharmacy { id: string; name: string; detail: string }

// ---- Messages, bills and forms ----
export interface Message { id: string; text: string; at: string; mine?: boolean; file?: string }
export type Desk = "doctor" | "nurse" | "desk" | "billing"
export interface Thread { id: string; name: string; face?: FaceName; about: string; isNew?: boolean; closed?: boolean; messages: Message[] }
export interface Bill {
  id: string; title: string; detail: string; /** Your server adds it up, and the app only shows it. */ owed: string; open: boolean; status: "To pay" | "In parts" | "Paid"; lines: [string, string][]; why: string; /** In cents, for the bar. */ shares: { insurance: number; you: number }
  /** What they can pay now. */ amounts: { id: string; label: string; amount: string }[]; parts: { id: string; label: string; detail: string }[]
  receipt?: { amount: string; card: string; number: string }
}
export interface PayCard { id: string; name: string; detail: string }
export interface Money { owed: string; bills: Bill[]; cards: PayCard[]; /** "$340 of $1,500" */ year: { words: string; paid: number; limit: number; note: string } }
export interface Forms { mood: boolean; pharmacy: boolean }
export interface Opening { id: string; who: string; kind: "person" | "nurse" | "pharmacy" | "you"; when: string; saw: string; why: string }
export interface News { id: string; kind: "result" | "message" | "visit" | "vaccine"; title: string; detail: string; isNew: boolean; /** The address of its screen. */ to: string }

export interface Source {
  /** Emails them six numbers. Answer the same way whether you know the address or not. */
  sendCode(email: string): Promise<void>
  /** Throws WRONG_CODE. */
  signIn(email: string, code: string): Promise<Profile>
  /** Start your passkey service here. Throws NOT_ALLOWED when they closed it. */
  usePasskey(): Promise<Profile>
  addPasskey(): Promise<void>
  /** The code from the clinic's letter and their birth date. It gives back only enough to know themselves. Throws WRONG_CODE. */
  findMe(code: string, birthDate: Day): Promise<{ name: string; about: string; face?: FaceName }>
  /** They said "this is me". */
  join(email: string): Promise<Profile>
  /** Who is signed in on this phone, or null. */
  who(): Promise<Profile | null>
  saveProfile(profile: Profile): Promise<void>
  invite(email: string, sees: Record<Part, boolean>): Promise<void>
  signOut(): Promise<void>

  /** `of` is always the id of a record they may open. */
  visits(of: string): Promise<Visit[]>
  visit(id: string): Promise<Visit>
  /** The next working days with their free times. */
  days(of: string): Promise<FreeDay[]>
  /** Books it once, however often the same key comes. `taken` when somebody was faster. */
  book(order: Order, key: string): Promise<{ booked: string } | { taken: true }>
  move(visit: string, to: { day: Day; time: string }): Promise<{ moved: true } | { taken: true }>
  cancel(visit: string, why: string | null): Promise<void>
  checkIn(visit: string, what: CheckIn): Promise<void>

  health(of: string): Promise<Health>
  /** They looked at a result. */
  sawResult(id: string): Promise<void>
  tookDose(id: string, taken: boolean): Promise<void>
  addMedicine(name: string, how: string): Promise<void>
  askRefill(id: string, pharmacy: string, change: string | null): Promise<void>
  pharmacies(): Promise<Pharmacy[]>
  addAllergy(name: string, what: string): Promise<void>
  addVaccine(name: string, day: Day): Promise<void>
  wantVaccine(want: boolean): Promise<void>
  addReading(kind: Measure, values: number[]): Promise<void>
  tickStep(id: string, done: boolean): Promise<void>
  /** A standard health file (FHIR) with these parts, as text. */
  copyForApps(parts: string[]): Promise<string>
  askCorrection(what: string, text: string): Promise<void>

  threads(): Promise<Thread[]>
  readThread(id: string): Promise<void>
  say(thread: string, text: string, key: string, file?: string): Promise<void>
  /** A new conversation. It gives back its id. */
  write(to: Desk, text: string, key: string, file?: string): Promise<string>
  closeThread(id: string): Promise<void>
  sendFile(name: string): Promise<void>

  money(): Promise<Money>
  /** Start your payment company here. Card numbers never go through the app or your server. */
  pay(bill: string, amount: string, card: string, key: string): Promise<void>
  payInParts(bill: string, parts: string): Promise<void>
  addCard(): Promise<string>

  forms(): Promise<Forms>
  sendMood(answers: { sleep: string; low: string; joy: string }): Promise<void>
  signPharmacy(signature: Signature): Promise<void>

  openings(): Promise<Opening[]>
  reportOpening(id: string): Promise<void>
  news(of: string): Promise<News[]>
  readNews(): Promise<void>
}
