// The records the blocks show, as plain data. No backend, no React. Dates are plain days like "2026-12-24".
import { formatDate, type PlainDate } from "./dates"
import { fold } from "./search"

/** A coded value keeps its code. `text` is what people read. */
export interface Coded { text: string; codings?: { system: string; code: string; display?: string }[] }
/** Pending means a person at the clinic has not accepted it yet. It always shows as pending. */
export type Review = "accepted" | "pending"
interface Item { id: string; review?: Review; /** Where it came from: "Confirmed 3 Feb 2026", "From intake form". */ source?: string }

export type Severity = "mild" | "moderate" | "severe" | "unknown"
export interface Allergy extends Item { substance: Coded; reaction?: string; severity?: Severity }
export interface Problem extends Item { problem: Coded; /** A year, or a day. */ since?: string }
/** What the patient says they take. Never a prescription. */
export interface ReportedMedicine extends Item { medicine: Coded; dose?: string; frequency?: string }
export interface Prescription { id: string; medicine: Coded; strength: string; /** "One tablet, once a day" */ directions: string; /** Short, for the summary: "once a day" */ frequency?: string; prescriber?: string; date?: PlainDate; refills?: number; /** What to know about it now, such as "Out of stock". */ status?: string; /** Set once it has ended. */ ended?: PlainDate; /** It has ended, and the backend doesn't say when. */ over?: boolean }
export interface Patient { name: string; sex?: string; birthDate?: PlainDate; recordNumber?: string }
export interface Visit { id: string; reason: string; /** "2027-01-05T10:30", in the clinic's own time. */ at: string; clinician?: string }
export interface NoteSummary { id: string; title: string; status: "draft" | "signed" | /** On the record. The backend doesn't say whether it was signed. */ "filed"; date?: PlainDate }

/** What the backend did with a save. A screen has to be able to say every one of these. */
export type SaveOutcome =
  /** On the record now. */
  | "applied"
  /** Received. A person at the clinic decides. */
  | "pending_review"
  /** Saved, unsigned. A clinician finishes it. */
  | "draft"
  /** On this device only, until it is online. */
  | "queued"
/** Return an error in plain words when nothing was saved. The form keeps what was typed. */
export type SaveResult = { outcome: SaveOutcome } | { error: string }
/** The key stays the same when the same entry is sent again, so a retry can't make a second record. */
export type SaveOptions = { idempotencyKey: string }

export const codeOf = (value: Coded) => value.codings?.[0]?.code
export const sameName = (a: string, b: string) => fold(a.trim()) === fold(b.trim())
const sentence = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(". ")

export const SEVERITIES: { value: Severity; label: string }[] = [{ value: "mild", label: "Mild" }, { value: "moderate", label: "Moderate" }, { value: "severe", label: "Severe" }, { value: "unknown", label: "Not sure" }]
export function allergyDetail({ reaction, severity, source, review }: Allergy) {
  const words = SEVERITIES.find((s) => s.value === severity)?.label.toLowerCase()
  // A new report says what is missing, so the clinician knows to ask.
  return sentence([reaction || (review === "pending" || severity ? "Reaction not given" : ""), severity === "unknown" ? "severity not known" : (words ?? (review === "pending" && !reaction ? "severity not given" : ""))].filter(Boolean).join(", "), source)
}
export const problemDetail = ({ problem, since, source }: Problem) => sentence([codeOf(problem), since && `since ${since}`].filter(Boolean).join(", "), source)
export const medicineName = ({ medicine, dose }: ReportedMedicine) => [medicine.text, dose].filter(Boolean).join(" ")
export const medicineDetail = ({ frequency, source }: ReportedMedicine) => sentence(frequency ?? "How often not given", source)

export const isOver = ({ ended, over }: Prescription) => !!ended || !!over
/** "Dr. Test, 3 Feb 2026", with whatever is known. */
export const prescribedBy = ({ prescriber, date }: Prescription) => [prescriber, date && formatDate(date)].filter(Boolean).join(", ") || "Not given"

/** Doses are where a misread point does harm: always "0.5", never ".5", and "5", never "5.0". Returns what to fix. */
export function doseProblem(text: string): string | null {
  const d = text.trim()
  if (!d) return "Add the dose"
  if (!/^\d*\.?\d*$/.test(d) || !/\d/.test(d)) return "Numbers only"
  if (d[0] === ".") return `Write 0${d}`
  if (/\.0*$/.test(d)) return `Write ${d.replace(/\.0*$/, "")}`
  if (/\.\d*0$/.test(d)) return `Write ${d.replace(/0+$/, "")}`
  if (/^0\d/.test(d)) return `Write ${d.replace(/^0+(?=\d)/, "")}`
  return Number(d) === 0 ? "Cannot be 0" : null
}

export function outcomeWords(name: string, outcome: SaveOutcome): { title: string; text?: string } {
  if (outcome === "applied") return { title: `${name} is on the record.` }
  if (outcome === "draft") return { title: `${name} is saved as a draft.`, text: "A clinician finishes it." }
  if (outcome === "queued") return { title: `${name} is on this device only.`, text: "It sends when you are online." }
  return { title: `${name} sent for review.`, text: "It joins the record once a clinician accepts it." }
}

const spoken = (at: string) => new Date(`${at.length === 10 ? `${at}T00:00` : at}Z`)
/** "Tuesday 5 January, 10:30 AM". Reads the time as written, so no time zone moves it. */
export function visitTime(at: string) {
  const d = spoken(at), day = `${d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })} ${d.getUTCDate()} ${d.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" })}`, h = d.getUTCHours()
  return at.length === 10 ? day : `${day}, ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}
export const visitDate = (at: string) => formatDate(at.slice(0, 10))
