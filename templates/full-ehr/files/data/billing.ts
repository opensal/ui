import type { StaffMember } from "@/lib/session"
import type { Mark } from "./chart"
import type { PayStart } from "./payments"
import type { Who } from "./work"

export const KINDS = ["Visit", "Procedure", "Lab", "Vaccine", "Other"] as const
export type Kind = (typeof KINDS)[number]
/** Something the clinic charges for. The price is in cents. */
export type Service = { what: string; code: string; modifier: string; kind: Kind; price: number }
export type InvoiceLine = Service & { diagnosis: string; quantity: number; /** In percent. */ off: number }
export const PAY_BY = { today: "Today", "15": "15 days", "30": "30 days", "60": "60 days" } as const
export type PayBy = keyof typeof PAY_BY
export const PLACES_OF_CARE = ["Main Street", "Video visit"] as const
/** What somebody fills in for an invoice. */
export type Draft = {
  patient: string; date: string; payBy: PayBy; clinician: string; place: (typeof PLACES_OF_CARE)[number]; reference: string
  insuranceFirst: boolean; lines: InvoiceLine[]; discount: number; tax: number; why: string; note: string; ways: { online: boolean; desk: boolean; mail: boolean }
}
export type Payment = { id: string; at: string; amount: number; how: string; /** The payment company's number, for a refund. */ ref?: string }
export type Invoice = Draft & {
  id: string; who: Who & { email: string; address: string; plan: string; member: string; copayWords: string }; status: "draft" | "sent" | "replaced" | "cancelled"; due: string
  copay: { percent: number } | { cents: number } | null
  /** What the insurer really pays. Null while it is an estimate. */ insurancePart: number | null
  takenOff: number; payments: Payment[]; mark: Mark; replaces?: string; plan?: { months: number; from: string }; reminders: Reminders
  history: { what: string; when: string }[]
}
export type Reminders = { before: boolean; onDay: boolean; late: boolean; task: boolean }
export type Unbilled = Service & { id: string; from: string; diagnosis: string }
/** A closed visit whose charge nobody sent on yet. */
export type Charge = { id: string; who: Who; when: string; level: string; codes: { what: string; code: string }[]; about: string; ready: boolean }
export type Received = { id: string; title: string; detail: string; amount: number; by: "card" | "insurer" | "check" | "cash" }
export type Day = { opened: { by: string; at: string; drawer: number }; cards: number; cash: number; checks: number; cardCount: number; missing: { invoice: string; name: string; amount: number }[]; closed?: { by: string; at: string; counted: number } }
export const LATE = ["Not due yet", "1 to 30 days", "31 to 60 days", "Over 60 days"] as const
export type Billing = {
  invoices: Invoice[]; owed: number[]; paidThisMonth: number; charges: Charge[]; received: Received[]; day: Day
  service: { name: string; test: boolean; reader: boolean }
}
export type PayFor = "Copay, today" | "Older balance" | "Payment plan"
export const PAY_FOR: PayFor[] = ["Copay, today", "Older balance", "Payment plan"]
export const PAY_HOW = { reader: "Card reader", typed: "Type the card", saved: "Card on file", cash: "Cash", check: "Check" } as const
export type PayHow = keyof typeof PAY_HOW
export const OFF_KINDS = ["Money off for hardship", "Small balance", "Our mistake", "Prompt payment"] as const
export const REFUND_WHY = ["Paid twice", "Insurance paid later", "Visit cancelled"] as const
export type Correction = { do: "copy"; why: string } | { do: "less"; amount: number; reason: string; why: string } | { do: "cancel"; why: string }
/** What the page behind a pay link shows. It says nothing about the visit. */
export type PayPage = { clinic: string; invoice: string; name: string; due: number; payBy: string; test: boolean; paid: boolean }

export interface BillingSource {
  billing(who: StaffMember): Promise<Billing>
  invoice(who: StaffMember, id: string): Promise<Invoice | null>
  /** Everybody an invoice can be for, and what is not billed yet. */
  billable(who: StaffMember): Promise<{ who: Who; unbilled: number }[]>
  /** What a new invoice for this person starts with. */
  startInvoice(who: StaffMember, patient: string): Promise<{ invoice: Invoice; unbilled: Unbilled[]; saved: string | null }>
  unbilled(who: StaffMember, patient: string): Promise<Unbilled[]>
  services(who: StaffMember): Promise<Service[]>
  /** Gives back its number. Refuse one that was sent. */
  saveInvoice(who: StaffMember, id: string | null, draft: Draft): Promise<string>
  sendInvoice(who: StaffMember, id: string, how: { by: string; to: string; words: string; link: boolean; pdf: boolean; remind: boolean }): Promise<void>
  remind(who: StaffMember, id: string, by: string, words: string): Promise<void>
  setReminders(who: StaffMember, id: string, to: Reminders): Promise<void>
  /** Gives back the number of the new invoice when it makes one. */
  correct(who: StaffMember, id: string, how: Correction): Promise<string | null>
  takeOff(who: StaffMember, id: string, kind: string, amount: number, why: string): Promise<void>
  payPlan(who: StaffMember, id: string, months: number, sign: boolean): Promise<void>
  sendEstimate(who: StaffMember, draft: Draft, by: string): Promise<void>

  /** The last digits of a card they agreed to keep, or null. */
  savedCard(who: StaffMember, patient: string): Promise<string | null>
  /** Cash, a check and a saved card are done at once, and give null. Anything else waits for the payment company. */
  startPayment(who: StaffMember, id: string, x: { amount: number; how: PayHow; for: PayFor; receipt: boolean; keep: boolean; check: string }): Promise<PayStart | null>
  /** Asks the payment company itself, and writes it down only once. Never trust what a browser says about money. */
  settlePayment(payment: string): Promise<"paid" | "waiting" | "failed">
  stopPayment(who: StaffMember, payment: string): Promise<void>
  refund(who: StaffMember, id: string, payment: string, amount: number, why: string): Promise<void>

  fixCharge(who: StaffMember, id: string, level: string): Promise<void>
  askAboutCharge(who: StaffMember, id: string, words: string): Promise<void>
  /** Gives back how many went on to insurance. */
  sendCharges(who: StaffMember, ids: string[]): Promise<number>
  closeDay(who: StaffMember, counted: number, note: string): Promise<void>

  /** For somebody with a link, and no account. */
  payPage(code: string): Promise<PayPage | null>
  payByLink(code: string, back: string): Promise<PayStart | null>
  payCode(who: StaffMember, id: string): Promise<string>
}
