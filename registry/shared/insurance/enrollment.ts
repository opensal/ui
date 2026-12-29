// Asking an insurer for something a clinician needs: to send and get electronic files, or to join its network.
import { isDay, isNpi } from "../claims/claim"
import type { Address } from "../claims/claim"
import { newId } from "./words"

/** The electronic files between a clinic and an insurer, with the number of each. */
export const FILES = {
  eligibility: { name: "Coverage checks", detail: "Ask if a plan is active", code: "270/271" }, status: { name: "Claim status", detail: "Ask where a claim is", code: "276/277" }, professional: { name: "Professional claims", detail: "Office visits, on the CMS-1500", code: "837P" },
  institutional: { name: "Institutional claims", detail: "Hospitals, on the UB-04", code: "837I" }, dental: { name: "Dental claims", detail: "Dental offices", code: "837D" }, payments: { name: "Payment reports", detail: "What was paid and why (ERA)", code: "835" },
  asked: { name: "Papers they asked for", detail: "Attachments to a claim, on request", code: "275" }, unasked: { name: "Papers with a claim", detail: "Attachments you send yourself", code: "275" },
} as const
export type FileKind = keyof typeof FILES
export const FILE_IDS = Object.keys(FILES) as FileKind[]
/** Why somebody writes to join: the reasons of the Medicare application, which other insurers use too. */
export const REASONS = { new: { name: "Join", detail: "For the first time" }, group: { name: "Bill through a clinic", detail: "Give your payments to a group, or stop it" }, change: { name: "Change something", detail: "A new address, name, bank or place" }, again: { name: "Prove it again", detail: "They asked you to, every few years" }, back: { name: "Start again", detail: "After it was switched off" }, end: { name: "Leave", detail: "Stop being in their network" } } as const
export type Reason = keyof typeof REASONS
export const STATES = {
  draft: { name: "Not sent", kind: "draft", detail: "You can still change or delete it." }, sent: { name: "Sent", kind: "pending", detail: "The clearinghouse or insurer has it." }, working: { name: "With the insurer", kind: "pending", detail: "They are working on it." }, yours: { name: "Needs you", kind: "high", detail: "It waits until you did the next step." },
  live: { name: "Live", kind: "normal", detail: "You can use it now." }, refused: { name: "Refused", kind: "high", detail: "Read why, put it right and ask again." }, stopped: { name: "Stopped", kind: "stale", detail: "Nobody works on it now." },
} as const
export type EnrollmentState = keyof typeof STATES
export type TaskField = { key: string; name: string; about?: string; kind: "text" | "paper"; /** Never shown again once it is sent, such as a bank account. */ secret?: boolean }
/** Something to do before the insurer goes on. */
export type EnrollmentTask = { id: string; title?: string; what: string; whose: "you" | "them"; done?: boolean; doneOn?: string; links?: { name: string; href: string }[]; fields: TaskField[] }
export type EnrollmentPaper = { id: string; name: string; on: string; href?: string }
export type EnrollmentContact = { /** A person or a company, as the insurer has it on file. */ name: string; company?: boolean; email: string; phone: string; address: Address }
type Both = {
  id: string; provider: { id: string; name: string; npi: string; /** Only the last four digits. */ tax: string }; insurer: { name: string; payer: string }; state: EnrollmentState; contact: EnrollmentContact; /** Who hears about news. */ email: string
  /** The Medicare number a clinician already has. */ ptan?: string; /** The first day it should count. */ from?: string; made: string; sent?: string; /** What the insurer said about it. */ why?: string
  tasks: EnrollmentTask[]; papers: EnrollmentPaper[]; steps: { state: EnrollmentState; on: string; by?: string }[]
}
export type FileEnrollment = Both & { kind: "files"; files: FileKind[]; /** How the insurer should bundle payment reports. */ bundle?: { by: "npi" | "tax"; /** The whole number. A browser may hold only the last four digits of a tax ID: fill it in on your server. */ id: string }; /** The last payment report that came. */ last?: string }
export type NetworkEnrollment = Both & { kind: "network"; reason: Reason; about?: string; /** The clinic that gets the payments. */ group?: { name: string; npi: string }; /** Papers that are ready, from `papersFor`. */ ready: string[]; signed?: { by: string; on: string } }
export type Enrollment = FileEnrollment | NetworkEnrollment
export const titleOf = (e: Enrollment) => (e.kind === "files" ? e.files.map((f) => FILES[f].name).join(", ") : REASONS[e.reason].name)
export const waiting = (e: Enrollment) => e.tasks.filter((t) => t.whose === "you" && !t.done)

/** What an application to join usually needs. The Medicare list follows section 12 of the CMS-855I. Ask the insurer for its own. */
export function papersFor(e: { reason: Reason; medicare?: boolean; person?: boolean }): { id: string; name: string; detail?: string }[] {
  if (e.reason === "end") return []
  const all = [{ id: "irs", name: "IRS letter with your tax ID", detail: "Such as CP-575. The name has to match." }, { id: "bank", name: "Voided check or bank letter", detail: e.medicare ? "With form CMS-588, for direct deposit" : "For direct deposit" }]
  if (e.reason === "change") return [{ id: "proof", name: "Proof of the change", detail: "Such as a new lease or a new bank letter" }]
  return [...(e.person !== false ? [{ id: "license", name: "State license", detail: "Valid today" }, { id: "school", name: "School and certificates" }] : []), ...all, ...(e.medicare ? [{ id: "460", name: "Form CMS-460", detail: "Only to take what Medicare pays as full payment" }, { id: "legal", name: "Papers about legal actions", detail: "Only if there were any" }] : [{ id: "liability", name: "Liability insurance", detail: "The page with dates and amounts" }, { id: "w9", name: "W-9", detail: "Signed and dated" }])]
}
const digits = (s = "") => s.replace(/\D/g, "")
export type EnrollmentProblem = { step: "who" | "what" | "details"; text: string }
/** Half a year after a day, or the last day of that month when it is shorter. */
export const halfYear = (day: string) => { const [y, m, d] = day.split("-").map(Number), last = new Date(Date.UTC(y, m + 6, 0)).getUTCDate(); return new Date(Date.UTC(y, m + 5, Math.min(d, last))).toISOString().slice(0, 10) }
/** What to put right before it can go out. Run it on your server too. `needsPtan` comes from the insurer. */
export function checkEnrollment(e: Enrollment, { today, needsPtan }: { today: string; needsPtan?: boolean }): EnrollmentProblem[] {
  const out: EnrollmentProblem[] = [], add = (step: EnrollmentProblem["step"], bad: boolean, text: string) => { if (bad) out.push({ step, text }) }, c = e.contact, a = c.address
  add("who", !e.provider.id, "Choose who it is for."); add("who", !!e.provider.id && !isNpi(e.provider.npi), "Their NPI isn’t valid."); add("what", !e.insurer.payer, "Choose the insurer.")
  if (e.kind === "files") { add("what", !e.files.length, "Choose at least one file."); add("details", !!e.bundle && !e.files.includes("payments"), "Bundling is only for payment reports."); add("details", !!e.bundle && !(e.bundle.by === "npi" ? [10] : [4, 9]).includes(digits(e.bundle.id).length), e.bundle?.by === "npi" ? "The NPI for bundling has 10 digits." : "The tax ID for bundling has 9 digits."); add("details", !!e.from && (!isDay(e.from) || e.from < today || e.from > halfYear(today)), "The first day is today or up to six months from now.") }
  else { add("what", e.reason === "group" && !isNpi(e.group?.npi ?? ""), "Name the clinic and its NPI."); add("details", !!e.from && !isDay(e.from), "The first day isn’t a date.") }
  add("details", !c.name.trim(), "The contact’s name is missing."); add("details", !/^\S+@\S+\.\S+$/.test(c.email), "The contact’s email is missing."); add("details", digits(c.phone).length !== 10, "The contact’s phone has 10 digits."); add("details", !a.street.trim() || !a.city.trim() || !/^[A-Z]{2}$/.test(a.state) || !/^\d{5}(-?\d{4})?$/.test(a.zip), "The contact’s address isn’t complete.")
  add("details", !/^\S+@\S+\.\S+$/.test(e.email), "Say who hears about news."); add("details", e.ptan ? !/^[A-Za-z0-9]{4,10}$/.test(e.ptan) : !!needsPtan, e.ptan ? "A PTAN has 4 to 10 letters and digits." : "This insurer needs your PTAN.")
  return out
}

// ------------------------------------------------------------ starting one
/** Somebody who can be enrolled. `tax` can be only the last four digits: then your server fills in the rest. It is never shown in full. */
export type Enrollable = { id: string; name: string; npi: string; tax: string; person?: boolean; contact: EnrollmentContact; ptan?: string }
/** What an insurer wants. `files` are the ones that need an enrollment: the others work without one. */
export type EnrollingInsurer = { name: string; payer: string; files: FileKind[]; network?: boolean; medicare?: boolean; needsPtan?: boolean; /** Moves every NPI of the tax ID at once. */ movesAll?: boolean; /** Can start on a day you ask for. */ dates?: boolean; /** Such as "1 to 2 days". */ takes?: string }
/** A new draft. With `start` it begins at one insurer. */
export function freshEnrollment(providers: Enrollable[], insurers: EnrollingInsurer[], today: string, email: string, start?: { payer: string; kind: Enrollment["kind"] }): Enrollment {
  const p = providers[0], i = insurers.find((x) => x.payer === start?.payer), base = { id: newId(), provider: enrolled(p), insurer: { name: i?.name ?? "", payer: i?.payer ?? "" }, state: "draft" as const, contact: p?.contact ?? { name: "", email: "", phone: "", address: { street: "", city: "", state: "", zip: "" } }, email, ...(p?.ptan && i?.needsPtan && { ptan: p.ptan }), made: today, tasks: [], papers: [], steps: [{ state: "draft" as const, on: today }] }
  return start?.kind === "network" ? { ...base, kind: "network", reason: "new", ready: [] } : { ...base, kind: "files", files: [] }
}
/** Who an enrollment is for. It keeps only the last four digits of the tax ID. */
export const enrolled = (p?: Enrollable) => ({ id: p?.id ?? "", name: p?.name ?? "", npi: p?.npi ?? "", tax: p?.tax.replace(/\D/g, "").slice(-4) ?? "" })
/** A refused one, as a new draft with the same answers. */
export function askAgain(e: Enrollment, today: string): Enrollment { const { why: _, sent: _s, ...rest } = e; return { ...rest, id: newId(), state: "draft", made: today, tasks: [], papers: [], steps: [{ state: "draft", on: today }], ...(e.kind === "network" && { signed: undefined }) } as Enrollment }
