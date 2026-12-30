// How the blocks reach a backend. An adapter is a plain object with these functions, and you can write one for your own.
// No React here, and nothing is stored or logged.
import type { Clinician, Service, Slot } from "../blocks/booking"
import type { CareProblem, ConsentAnswer, ConsentItem, ConsentWording, Goal, Immunization } from "../blocks/care"
import type { LabPanel } from "../blocks/labs"
import type { NoteText } from "../blocks/note"
import type { VitalId, VitalReading } from "../blocks/vitals"
import type { Allergy, NoteSummary, Patient, Prescription, Problem, ReportedMedicine, SaveOptions, SaveOutcome, SaveResult, Visit } from "../clinical"
import type { PlainDate } from "../dates"

/** Every kind of record in a chart, and its shape. */
export interface Records {
  allergies: Allergy
  problems: Problem
  reportedMedicines: ReportedMedicine
  prescriptions: Prescription
  immunizations: Immunization
  labs: LabPanel
  goals: Goal
  care: CareProblem
  consents: ConsentItem
  visits: Visit
  notes: NoteSummary
}
export type RecordType = keyof Records
/** What a form can add. There is no way to write a prescription, and no way to delete anything from a chart. */
export type AddableType = "allergies" | "problems" | "reportedMedicines" | "immunizations" | "goals"
export type NewRecord<T extends AddableType> = Omit<Records[T], "id" | "review" | "source" | "met">

export type AdapterError =
  /** One answer for both. Telling them apart would say which records exist. */
  | { kind: "not_found_or_not_permitted" }
  | { kind: "unsupported" }
  | { kind: "conflict"; reason: "changed" | "not_pending" | "taken" | "already_exists" }
  | { kind: "invalid"; message: string }
  | { kind: "rate_limited" }
  | { kind: "signed_out" }
  /** The answer never came. The same save can be sent again with the same key. */
  | { kind: "unreachable" }
export type Result<T> = { ok: true; value: T } | { ok: false; error: AdapterError }
export interface Page<T> { items: T[]; /** Hand it back to get the next page. */ next?: string }
/** `record` is what is on the record now, when the backend says. */
export interface Saved<T> { outcome: SaveOutcome; record?: T }

export interface Capabilities {
  read: Partial<Record<RecordType, boolean>>
  /** What adding does here: straight onto the record, or to a person to review. Left out means it can't be added. */
  add: Partial<Record<AddableType, "applied" | "pending_review">>
  /** Whether a pending record can be taken back. */
  withdraw: boolean
  vitals: boolean
  acknowledge: boolean
  consent: boolean
  goalsAndTasks: boolean
  /** For a backend that can mark a goal as met, but has no tasks. */
  goalMet?: boolean
  booking: boolean
  notes: boolean
  /** Who writes down that a chart was looked at. With "adapter", the hooks call `viewed`. With "none", nobody does yet, and in most places somebody has to. */
  readAudit: "backend" | "adapter" | "none"
}
/** Set by your server for one request. Never take it from the browser. */
export interface Context { /** Whose records these are: a clinic, a tenant. */ scope?: string; /** Who is asking. */ user?: string; signal?: AbortSignal }

type Reply<T> = Promise<Result<T>>
export interface ClinicalAdapter {
  capabilities(ctx?: Context): Reply<Capabilities>
  patient(patientId: string, ctx?: Context): Reply<Patient>
  list<T extends RecordType>(patientId: string, type: T, page?: { cursor?: string }, ctx?: Context): Reply<Page<Records[T]>>
  add<T extends AddableType>(patientId: string, type: T, record: NewRecord<T>, options: SaveOptions, ctx?: Context): Reply<Saved<Records[T]>>
  /** Only a record that still waits for review. */
  withdraw(patientId: string, type: AddableType, id: string, ctx?: Context): Reply<null>
  saveVitals?(patientId: string, readings: VitalReading[], options: SaveOptions & { confirmed: VitalId[] }, ctx?: Context): Reply<Saved<never>>
  acknowledge?(patientId: string, panelId: string, note: string | undefined, options: SaveOptions, ctx?: Context): Reply<LabPanel>
  consentWording?(patientId: string, consentId: string, ctx?: Context): Reply<ConsentWording>
  answerConsent?(patientId: string, consentId: string, answer: ConsentAnswer, options: SaveOptions, ctx?: Context): Reply<ConsentItem>
  withdrawConsent?(patientId: string, consentId: string, options: SaveOptions, ctx?: Context): Reply<ConsentItem>
  setGoalMet?(patientId: string, goalId: string, met: boolean, ctx?: Context): Reply<Goal>
  setTask?(patientId: string, taskId: string, change: { done?: boolean; owner?: string }, ctx?: Context): Reply<null>
  services?(ctx?: Context): Reply<{ services: Service[]; clinicians: Clinician[] }>
  slots?(patientId: string, query: { serviceId: string; clinicianId: string | null; from?: PlainDate }, ctx?: Context): Reply<Slot[]>
  /** A slot that was just taken answers with the conflict "taken", and books nothing. */
  book?(patientId: string, request: { serviceId: string; slotId: string; replaces?: string }, options: SaveOptions, ctx?: Context): Reply<{ id: string; outcome: SaveOutcome }>
  cancelVisit?(patientId: string, visitId: string, ctx?: Context): Reply<null>
  saveNote?(patientId: string, noteId: string, text: NoteText, options: SaveOptions, ctx?: Context): Reply<Saved<never>>
  /** Hands a draft to a clinician. There is no function that signs. */
  sendNote?(patientId: string, noteId: string, text: NoteText, clinicianId: string, options: SaveOptions, ctx?: Context): Reply<Saved<never>>
  takeBackNote?(patientId: string, noteId: string, ctx?: Context): Reply<null>
  viewed?(patientId: string, type: RecordType, ctx?: Context): Reply<null>
}
export type Operation = keyof ClinicalAdapter

/**
 * Whether records and keys may travel to this address: https, or a server on the same machine while you build. It reads the
 * address strictly, because a browser also accepts spaces, backslashes and "http:clinic.example", and takes them all as http.
 */
export const isPrivateAddress = (url: string) => /^https:\/\/[^\s\\/?#@]+(?:[/?#][^\s\\]*)?$/i.test(url) || /^http:\/\/(?:localhost|127\.0\.0\.1|10\.0\.2\.2|\[::1\])(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(url)
export const ok = <T>(value: T): Result<T> => ({ ok: true, value })
export const fail = (error: AdapterError): { ok: false; error: AdapterError } => ({ ok: false, error })

/** What a person reads: why, and what to do next. The block says what failed in front of it, like "Not saved." */
export function errorWords(error: AdapterError): string {
  switch (error.kind) {
    case "not_found_or_not_permitted": return "This could not be found, or you do not have access to it."
    case "unsupported": return "This can't be done here."
    case "conflict": return { changed: "Someone changed this while you were working. Load it again, then decide.", not_pending: "Someone already reviewed this, so it can't be taken back.", taken: "That time was just taken.", already_exists: "This is already on the list." }[error.reason]
    case "invalid": return error.message
    case "rate_limited": return "Too many tries. Wait a minute and try again."
    case "signed_out": return "You are signed out. Sign in and try again."
    default: return "Check your connection and try again."
  }
}
/** Never lets an adapter's own exception reach the screen. It could hold anything. */
export async function attempt<T>(work: () => Promise<Result<T>> | undefined): Promise<Result<T>> {
  try { return (await work()) ?? fail({ kind: "unsupported" }) } catch { return fail({ kind: "unreachable" }) }
}
/** For a block's save callbacks. */
export const asSave = (result: Result<{ outcome: SaveOutcome }>): SaveResult => (result.ok ? { outcome: result.value.outcome } : { error: errorWords(result.error) })
/** For a block's other callbacks. */
export const asDone = (result: Result<unknown>): { ok: true } | { error: string } => (result.ok ? { ok: true } : { error: errorWords(result.error) })
