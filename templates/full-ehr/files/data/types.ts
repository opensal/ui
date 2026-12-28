import type { SignedMark } from "@/components/opensal/shared/signature"

/** A made-up face stands in for a photo. */
export type FaceName = "rowan" | "maya" | "finn" | "theo" | "esme" | "iris" | "noor"
export type Person = { id: string; name: string; face: FaceName; age: number; born: string; record: string; address: string; phone: string; contact: string }
/** One person in a search: just enough to be sure it is the right one. */
export type Found = { id: string; name: string; face: FaceName; age: string; born: string; record: string }
export type Coverage = { plan: string; member: string; status: string; copay: string; owes: string }
export type VisitState = "done" | "roomed" | "waiting" | "booked"
export type Visit = { id: string; person: Person; time: string; reason: string; room: string; form: string; state: VisitState; stateText: string }
export type Need = { id: string; kind: "critical" | "message" | "refill" | "note" | "sign"; title: string; detail: string; action: string; href: string }
export type Form = { name: string; detail: string; state: "signed" | "to-do" }
export type Arrival = { visit: string; person: Person; detail: string; minutes: number; coverage: Coverage; forms: Form[]; checkedIn: boolean }
export type Room = { id: string; name: string; now: { person: Person; detail: string; minutes: number; long: boolean } | null }
export type Leaving = { visit: string; person: Person; detail: string; facts: { label: string; value: string }[] }
export type WeekDay = { day: string; inPerson: number; video: number; missed: number }

export type Day = {
  greeting: string
  date: string
  now: { visit: Visit; summary: string; alert?: string; where: string } | null
  visits: Visit[]
  needs: Need[]
  next: { visit: Visit; summary: string; facts: { label: string; value: string }[] } | null
  desk: { checkedIn: number; expected: number; copays: string; arrivals: Arrival[]; rooms: Room[]; leaving: Leaving[] }
  clinic: { moneyIn: string; missed: number; averageWait: number; formsOnTime: string; week: WeekDay[]; look: { id: string; kind: "claims" | "bills" | "phone" | "calendar"; title: string; detail: string; action: string; href: string }[] }
}

export type Signer = { id: string; name: string; part: string }
export type PaperEvent = { at: string; what: string }
export type Paper = {
  id: string
  title: string
  person: Person
  parts: { title: string; text: string }[]
  initialsFor: string
  /** The initials, once they are on the paper. */
  initials: string | null
  patient: Signer
  clinician: Signer
  marks: Record<string, SignedMark & { when: string }>
  events: PaperEvent[]
  finished: boolean
}
