import type { StaffMember } from "@/lib/session"
import type { Mark } from "./chart"
import type { FaceName } from "./types"

/** Just enough to be sure it is the right person. */
export type Who = { id: string; name: string; face: FaceName; born: string; record: string }

// ------------------------------------------------------------ calendar
export type Slot = { id: string; patient: Who; what: string; /** 2026-12-28 */ day: string; /** Minutes after midnight. */ from: number; minutes: number; with: string; video: boolean; where: string; reply: Mark; coverage: string; copay: string; form: string; arrived: boolean }
export type CalendarStaff = { id: string; name: string; room: string }
export type Waiting = { id: string; patient: Who; with: string; wants: string; when: string; since: string }
export type FreeDay = { day: string; times: number[] }
export type Week = { days: string[]; today: string; now: number | null; staff: CalendarStaff[]; visits: Slot[]; waitlist: Waiting[]; free: FreeDay[] }

// ------------------------------------------------------------ inbox
export const FOLDERS = { result: "Results", message: "Patient messages", refill: "Refill requests", call: "Phone calls", finish: "Visits to finish", cosign: "Orders to co-sign", copy: "Copies of charts", staff: "Staff messages", letter: "Referral letters", task: "Tasks" } as const
export type Folder = keyof typeof FOLDERS
export type Letter = { id: string; folder: Folder; patient: Who; title: string; at: string; mark: Mark; words: string; by: string; background: string; /** A reply to start from. A person reads it and changes it first. */ draft?: string; result?: { value: string; unit: string; range: string; before: string }; medicine?: string; done?: string }
export type Sent = { id: string; to: string; words: string; at: string }
export type Inbox = { open: Letter[]; done: Letter[]; sent: Sent[]; covering: { name: string; initials: string; until: string; waiting: { label: string; count: number }[] } | null }

// ------------------------------------------------------------ orders and results
export type OrderRow = { id: string; group: "review" | "waiting" | "refill"; patient: Who; title: string; by: string; at: string; mark: Mark; for: string; value?: string; unit?: string; range?: string; comment?: string; drawn?: string; lines?: { name: string; value: string; range: string; mark: Mark | null }[]; next?: string; medicine?: string; canCancel?: boolean }

// ------------------------------------------------------------ referrals and records
export type Step = { title: string; detail: string; state: "done" | "now" | "later" }
export type Referral = { id: string; way: "sent" | "came"; patient: Who; where: string; at: string; mark: Mark; why: string; soon: string; approval: string; visits: string; steps: Step[]; /** Pages that somebody has to look at before they go into the chart. */ pages?: { id: string; kind: "allergy" | "vaccine" | "labs" | "notes"; what: string; page: string; done: boolean }[] }

// ------------------------------------------------------------ forms and signatures
export type FormRow = { id: string; kind: "form" | "document"; name: string; patient: Who; at: string; done: number; mark: Mark; /** A paper that can be signed here. */ paper?: string; next: "sign" | "check" | "send" | "read" }
export const QUESTIONS = { one: "Choose one", any: "Choose any", short: "Short answer", number: "Number or scale", date: "Date", photo: "Photo", signature: "Signature", section: "Section" } as const
export type QuestionKind = keyof typeof QUESTIONS
export type Question = { id: string; kind: QuestionKind; ask: string; choices: string[]; must: boolean }
export type FormTemplate = { id: string; kind: "form" | "document"; name: string; detail: string; times: number; questions: Question[] }
export const FORM_RULES = { new: { name: "New patients", detail: "Intake, consent and privacy notice, as soon as they book" }, yearly: { name: "Before a yearly visit", detail: "Health check, 3 days before" }, video: { name: "Before a video visit", detail: "Telehealth consent, if none is on file" }, remind: { name: "Remind people who have not finished", detail: "After 2 days, then the morning of the visit" } } as const
export type FormRule = keyof typeof FORM_RULES
export type Forms = { sent: FormRow[]; library: FormTemplate[]; rules: Record<FormRule, boolean>; onTime: string }

/** The daily work of the clinic. Every method decides for itself what this person may see and do. */
export interface WorkSource {
  /** The week that holds this day. */
  week(who: StaffMember, day: string | null): Promise<Week>
  freeTimes(who: StaffMember, staff: string): Promise<FreeDay[]>
  /** Refuse a time that somebody took a moment ago. */
  moveVisit(who: StaffMember, id: string, day: string, from: number): Promise<void>
  cancelVisit(who: StaffMember, id: string, why: string, offer: boolean): Promise<void>
  remindVisit(who: StaffMember, id: string): Promise<void>
  arrive(who: StaffMember, id: string): Promise<void>
  addToWaitlist(who: StaffMember, x: { patient: string; with: string; wants: string; when: string }): Promise<void>
  inbox(who: StaffMember): Promise<Inbox>
  reply(who: StaffMember, id: string, words: string): Promise<void>
  /** Refuse for a critical result that nobody acknowledged. */
  finish(who: StaffMember, id: string): Promise<void>
  cosign(who: StaffMember, id: string): Promise<void>
  writeToStaff(who: StaffMember, x: { to: string; about: string; words: string; high: boolean }): Promise<void>
  stopCovering(who: StaffMember): Promise<void>
  orderList(who: StaffMember): Promise<OrderRow[]>
  review(who: StaffMember, id: string): Promise<void>
  cancelOrder(who: StaffMember, id: string, why: string): Promise<void>
  remindOrder(who: StaffMember, id: string): Promise<void>
  referrals(who: StaffMember): Promise<Referral[]>
  sendReferralAgain(who: StaffMember, id: string): Promise<void>
  sortPage(who: StaffMember, id: string, page: string): Promise<void>
  forms(who: StaffMember): Promise<Forms>
  saveForm(who: StaffMember, form: { id: string | null; name: string; questions: Question[] }): Promise<void>
  setFormRule(who: StaffMember, rule: FormRule, on: boolean): Promise<void>
}
/** 570 as 9:30 */
export const clockOf = (m: number) => `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`
const at = (day: string) => new Date(`${day}T12:00:00Z`)
const format = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat("en-US", { ...o, timeZone: "UTC" }); return (day: string) => f.format(at(day)) }
export const weekdayOf = format({ weekday: "short" }), longDay = format({ month: "long", day: "numeric" }), shortDay = format({ weekday: "short", month: "short", day: "numeric" }), dateOf = (day: string) => String(at(day).getUTCDate())
export const addDays = (day: string, n: number) => { const d = at(day); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
