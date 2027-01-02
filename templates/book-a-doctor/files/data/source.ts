import type { Day } from "@/lib/days"

/*
 * THE DOOR TO YOUR SERVER. The screens ask only what is written here, and sample.ts answers with made-up people.
 * For real patients, write an object like `sample` that asks your own server, and put it in index.ts. Your server decides who may see what: nothing in an app protects a record.
 */

/** Your server said no. Anything else that goes wrong counts as no connection. */
export class Refused extends Error { constructor(public why: "NOT_FOUND" | "SIGNED_OUT" | "WRONG_CODE" | "NOT_ALLOWED") { super(why) } }

export type FaceName = "ada" | "ben" | "mira" | "jonas" | "lena" | "omar" | "priya" | "tom" | "rowan" | "milo" | "june"
export type Way = "clinic" | "video"
export type Kind = "family" | "kids" | "women" | "skin" | "mind" | "teeth" | "eyes" | "heart"
export type VisitKind = "first" | "follow" | "yearly"

export interface Doctor {
  id: string; name: string; face?: FaceName; specialty: string; kind: Kind
  clinic: string; address: string; /** From where they are. Null for somebody who only sees people by video. */ miles: number | null
  /** What a first visit costs without insurance, in dollars. */ price: number; /** What each kind of visit costs without insurance: "First visit, 40 minutes", "$140.00". */ prices: [string, string][]
  languages: string[]; insurance: string[]; ways: Way[]; newPatients: boolean; years: number; school: string; about: string
  /** Where the clinic is on the map, in percent of it. */ map: { x: number; y: number }
  /** What it is like to go in. */ arriving: { title: string; detail: string; about: "door" | "steps" | "parking" }[]
}
/** A doctor with the next day that has free times. `next` is null when there is none. */
export interface FoundDoctor extends Doctor { next: { day: Day; times: string[] } | null }
export type When = "any" | "today" | "tomorrow" | "week"
export interface Search { text?: string; kind?: Kind; when?: When; way?: Way; insurance?: string; language?: string; newPatients?: boolean; stepFree?: boolean; /** No further than this. */ miles?: number; sort?: "soon" | "near" | "price" }
export interface FreeDay { day: Day; times: string[] }

/** What a visit costs. Your server adds it up, and the app only shows it. */
export interface Price { full: string; insurancePays: string | null; youPay: string; /** In cents, for the bar. */ shares: { insurance: number; you: number } }

export interface Visit {
  id: string; doctor: Doctor; way: Way; kind: string; minutes: number; day: Day; time: string; /** Who it is for. */ who: string
  state: "booked" | "finished" | "cancelled"; /** They sent the answers before the visit. */ answered?: boolean
  summary?: { short: string; todo: { title: string; detail?: string; icon: "rest" | "medicine" | "call" }[] }
  receipt?: { paid: string; on: Day; card: string; number: string; lines: [string, string][] }
}
export interface Order { doctor: string; way: Way; kind: VisitKind; day: Day; time: string; who: string; reason: string; more: string; /** From 1, none, to 5, the worst. */ pain?: number; pay: "insurance" | "self"; remind: boolean; earlier: boolean }
export interface Offer { visit: Visit; day: Day; time: string; /** "11:30 AM today" */ until: string }

export interface PersonILookAfter { id: string; name: string; detail: string; face?: FaceName; /** It is them. */ me?: boolean }
export interface Notices { dayBefore: boolean; hourBefore: boolean; earlier: boolean; clinicWrote: boolean; phone: boolean; email: boolean }
/** What the app knows about them. Before they sign in it is only in the phone's memory. */
export interface Profile {
  name: string; birthDate: Day; phone: string; email: string; area: string; miles: number
  people: PersonILookAfter[]; insurer: string; member: string; paysAlone: boolean
  /** A language the doctor should speak. English when it is empty. */ doctorSpeaks: string
  /** When they can usually go. */ parts: ("morning" | "afternoon" | "evening")[]
  saved: string[]; notices: Notices; language: string; interpreter: boolean
}
export interface News { id: string; kind: "earlier" | "today" | "summary"; title: string; detail: string; isNew: boolean; visit?: string }
export interface ChatLine { id: string; text: string; at: string; mine?: boolean }

export interface Source {
  find(search: Search): Promise<FoundDoctor[]>
  doctor(id: string): Promise<FoundDoctor>
  /** Five working days: 0 is this week, 1 is the next. */
  week(doctor: string, week: number): Promise<FreeDay[]>
  price(doctor: string, kind: VisitKind, pay: Order["pay"]): Promise<Price>

  /** Emails them six numbers. Answer the same way whether you know the address or not. */
  sendCode(email: string): Promise<void>
  /** Signs them in, and keeps what they chose before. Throws WRONG_CODE. */
  signIn(email: string, code: string, before: Profile): Promise<Profile>
  /** Who is signed in on this phone, or null. */
  who(): Promise<Profile | null>
  saveProfile(profile: Profile): Promise<void>
  signOut(): Promise<void>
  removeAccount(): Promise<void>

  visits(): Promise<Visit[]>
  visit(id: string): Promise<Visit>
  /** Books it once, however often the same key comes. `taken` when somebody was faster: the closest free times. */
  book(order: Order, key: string): Promise<{ booked: string } | { taken: string[] }>
  move(visit: string, to: { day: Day; time: string; way: Way }): Promise<{ moved: true } | { taken: string[] }>
  cancel(visit: string, why: string | null): Promise<void>
  sendAnswers(visit: string, answers: Record<string, string>): Promise<void>
  /** An earlier time that is held for them, or null. */
  offer(): Promise<Offer | null>
  answerOffer(take: boolean): Promise<void>

  news(): Promise<News[]>
  readNews(): Promise<void>
  chat(): Promise<ChatLine[]>
  say(text: string, key: string): Promise<void>
}
