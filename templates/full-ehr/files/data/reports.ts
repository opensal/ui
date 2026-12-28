import type { StaffMember } from "@/lib/session"
import type { Who } from "./work"

export const PERIODS = ["Week", "Month", "Year"] as const
export type Period = (typeof PERIODS)[number]
export type Bar = { label: string; value: number; /** What to print, when it isn't the number itself. */ text?: string; href?: string }
export type Measure = { id: string; name: string; detail: string; now: number; goal: number; /** Less is better, such as a high A1c. */ fewer?: boolean; due: number }
export type Overview = { /** Such as "December". */ name: string; visits: [number, string]; collected: [number, string]; missed: [string, string]; fresh: [number, string]; money: { total: number; change: string; points: { label: string; value: number }[] }; claims: { detail: string; bars: Bar[] }; byClinician: Bar[]; times: Bar[] }
export const HAVE = ["Diabetes", "High blood pressure", "Asthma"] as const
export const ALSO = ["Anything", "A1c over 8%", "No visit in 6 months"] as const
export const SPLIT = ["Age", "Clinician", "Insurance"] as const
export type Question = { have: (typeof HAVE)[number]; also: (typeof ALSO)[number]; split: (typeof SPLIT)[number] }
export type Answer = { people: number; parts: Bar[] }
/** One person in a number, and why. */
export type InIt = { who: Who; doctor: string; why: string }
export type ReadyMade = { id: string; name: string; detail: string }
export type Reports = { overview: Record<Period, Overview>; measures: Measure[]; ready: ReadyMade[]; saved: Question[] }

export interface ReportSource {
  reports(who: StaffMember): Promise<Reports>
  /** Counts only. Nobody's name leaves the server for this. */
  askReport(who: StaffMember, q: Question): Promise<Answer>
  /** The people behind a number. Write in your access log who looked. */
  peopleIn(who: StaffMember, of: string): Promise<InIt[]>
  saveQuestion(who: StaffMember, q: Question): Promise<void>
  sendReports(who: StaffMember, x: { to: string; often: string; overview: boolean; quality: boolean; claims: boolean }): Promise<void>
  /** Leaves out everybody who asked not to be messaged. Gives back how many it goes to. */
  messageDue(who: StaffMember, list: string, words: string, book: boolean): Promise<number>
}
