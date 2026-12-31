// What the three dashboards show. Your app fills it in from the schedule, the floor and the bills.
import type { Picture } from "../art/picture"
import type { IconShape } from "../icons"
import type { StatusKind } from "../status"
import type { Hue } from "./hue"

export type VisitState = "done" | "now" | "booked"
export type DayVisit = {
  id: string
  /** Hours since midnight: 9.5 is half past nine. */
  start: number
  minutes: number
  /** A patient, or what is on, such as "Flu jabs". */
  name: string
  /** What fits in a narrow block, such as "Rowan". */
  short?: string
  reason: string
  state: VisitState
  /** A stand-in for their photo. */
  drawing?: Picture
  /** The line over the name, such as "With you now, room 2". */
  lead: string
  /** The one thing to know, for a phone, such as "Potassium 6.2, critical". */
  alert?: string
  before: { id: string; text: string; tone: "critical" | "warning" | "good" | "note" | "quiet" }[]
  /** What the second button says, such as "Start note". */
  action: string
}
export type DayPerson = { id: string; name: string; role: string; initials: string; hue: Hue; visits: DayVisit[] }
export type HomeTask = { id: string; icon: IconShape; hue: Hue; title: string; detail: string; status?: { kind: StatusKind; label?: string }; action: string }
export type HomeMessage = { id: string; name: string; text: string; when: string; drawing?: Picture; hue: Hue }
/** "9:30", or "9:30 AM" with `half`. */
export const clock = (hours: number, half?: boolean) => { const h = Math.floor(hours + 1e-6), m = Math.round((hours - h) * 60); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}${half ? (h < 12 ? " AM" : " PM") : ""}` }
export const hourName = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`
/** Where something starts across the day, and how wide it is, in percent. */
export const daySpot = (start: number, minutes: number, from: number, hours: number) => ({ left: `${Math.round(((start - from) / hours) * 10000) / 100}%`, width: `calc(${Math.round((minutes / 60 / hours) * 10000) / 100}% - 4px)` })

export type FloorPerson = { id: string; name: string; /** "Dr. Test". */ for: string; minutes: number; drawing?: Picture }
export type FloorRoom = { id: string; name: string; person?: FloorPerson }
/** Past this many minutes a room is shown in amber. */
export const LONG_VISIT = 15
export const firstName = (name: string) => name.split(" ")[0]
export const freeRooms = (rooms: FloorRoom[]) => { const n = rooms.filter((r) => !r.person).length; return n === 1 ? "1 room is free." : `${n} rooms are free.` }
export type FloorArrival = { id: string; when: string; name: string; reason: string; forms: "in" | "missing" }

export type NumbersDay = { label: string; inPerson: number; video: number; missed: number }
export type NumbersPeriod = {
  id: string
  label: string
  days: NumbersDay[]
  /** Under the total, such as "last week, 9 more than the week before". */
  note: string
  shortNote?: string
  missed: { count: number; note: string }
  wait: { minutes: number; note: string; /** By hour, first to last. */ hours: number[]; /** The first hour, such as 9, so each bar can say its hour. */ from?: number }
  /** Visits out of ten that had their forms in before. */
  forms: { outOfTen: number; note: string }
  results: { count: number; note: string; /** Days each one has waited. */ days: number[]; late: number }
  money: { paid: string; billed: string; /** Shares of what was billed, from 0 to 1. The rest is still to come. */ card: number; cash: number; insurance: number }
  people: { name: string; visits: number }[]
}
export const dayTotal = (d: NumbersDay) => d.inPerson + d.video + d.missed
export const daySays = (d: NumbersDay) => `${d.label}, ${d.inPerson} in person, ${d.video} by video, ${d.missed} did not come`
export const periodTotal = (p: NumbersPeriod) => p.days.reduce((n, d) => n + dayTotal(d), 0)
