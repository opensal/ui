import type { SaveOptions } from "@/components/opensal/shared/clinical"
import type { LabPanel } from "@/components/opensal/shared/blocks/labs"
import type { DayVisitItem, DictatedPart, FoundPatient, InboxThread, KnownAllergies, Refill, RefillAnswer, RefillCheck, ScheduleColumn, ScheduleVisit, ThreadMessage, VitalTile } from "@/components/opensal/shared/staff"
import type { StatusKind } from "@/components/opensal/shared/status"

/** The made-up faces. Send a photo's address from your own server instead, and show it in features/parts.tsx. */
export type FaceName = "rowan" | "ada" | "ben" | "cleo" | "test"
type With = { face?: FaceName }
/** Where a row leads. */
export type Place = { to: "patient" | "result" | "refill" | "visit"; id: string; patient: string }

export type Today = { hello: string; date: string; next: ({ when: string; patient: string; name: string; reason: string } & With) | null; visits: (Omit<DayVisitItem, "picture"> & With & { patient: string })[]; needs: { id: string; kind: "result" | "refill" | "note"; title: string; detail: string; critical?: boolean; place: Place }[] }
export type Thread = Omit<InboxThread, "picture"> & With & { detail?: string; patient?: string; messages: ThreadMessage[]; suggestions?: string[]; /** A result or a refill opens here instead. */ place?: Place }
export type RefillAsk = { id: string; patient: string; name: string; from: string; refill: Refill; checks: RefillCheck[]; answered?: string }
export type CalendarDay = { /** Today, as your clinic counts it. */ today?: string; columns: (Omit<ScheduleColumn, "picture"> & With)[]; visits: (ScheduleVisit & { patient?: string })[]; start: string; end: string; now?: string }
export type Found = Omit<FoundPatient, "picture"> & With
export type Fact = { id: string; title: string; detail?: string; value?: string; status?: { kind: StatusKind; label?: string } }
export const PARTS = { problems: "Problems", medicines: "Medicines", results: "Results", visits: "Visits and notes", documents: "Documents" } as const
export type PartName = keyof typeof PARTS
export type Chart = With & {
  id: string; name: string; age: string; recordNumber: string; allergies?: KnownAllergies
  /** A critical result nobody has acknowledged. */
  alert?: { result: string; title: string; detail: string }
  /** The result to keep an eye on, as a graph on a tablet. Oldest first. */
  trend?: { result: string; title: string; name: string; unit: string; range?: { low: number; high: number }; points: { at: string; value: number; status?: "critical"; label?: string }[] }
  vitals: VitalTile[]; parts: Record<PartName, { line: string; facts: Fact[] }>
}
export type Result = { id: string; patient: string; name: string; recordNumber: string; panel: LabPanel; earlier: { date: string; value: string }[]; summary?: string }
export type VisitNote = { patient: string; name: string; parts: DictatedPart[]; /** What was added on a computer and is signed with it, such as the exam and the diagnoses. The screen shows it, and can't change it. */ beside?: { title: string; text: string }[]; signed?: string; /** True when your server can turn speech into words for this visit. Without it the note is typed. */ listens?: boolean }

/** What went wrong, in a word your server and the screens agree on. */
export class Refused extends Error { constructor(readonly why: "NEEDS_PROOF" | "NOT_ALLOWED" | "SIGNED_OUT" | "LOCKED" | "NOT_FOUND" | "OFFLINE" | "FAILED", words?: string) { super(words ?? why) } }

/**
 * Everything the screens ask for. Write your own to use real records: each function is one question to your own server.
 * Your server knows who is asking from the sign-in, checks that they may see or do this, and writes it in the access log.
 * Throw `Refused`. Nothing here is ever kept on the device.
 */
export interface Source {
  today(): Promise<Today>
  inbox(): Promise<Thread[]>
  /** Save it once for each key. */
  send(thread: string, text: string, options: SaveOptions): Promise<void>
  read(thread: string): Promise<void>
  refill(id: string): Promise<RefillAsk>
  /** Needs a fresh proof of who it is: throw NEEDS_PROOF, and the app asks. */
  answerRefill(id: string, answer: RefillAnswer, options: SaveOptions): Promise<string>
  calendar(day: string): Promise<CalendarDay>
  /** Search on your server. Only people this person may see. */
  findPatients(words: string): Promise<Found[]>
  /** Before anybody types: today's, and the ones opened lately. */
  knownPatients(): Promise<{ title: string; patients: Found[] }[]>
  chart(patient: string): Promise<Chart>
  result(patient: string, id: string): Promise<Result>
  /** Only a person can acknowledge a result. Keep what they did, their name and the time. */
  acknowledge(patient: string, id: string, did: string | undefined, options: SaveOptions): Promise<{ by: string; when: string; note?: string }>
  note(patient: string): Promise<VisitNote>
  saveNote(patient: string, parts: DictatedPart[]): Promise<void>
  /** Keep who asked for the yes to listen, and when. */
  agreed(patient: string): Promise<void>
  /** One stretch of speech, and the words in it. Sound in base64: one channel, 16,000 samples a second, two bytes each. Refuse it before the patient said yes, and keep neither. */
  heard?(patient: string, sound: string): Promise<string>
  /** Needs a fresh proof. Refuse while a part the software wrote has not been read. */
  signNote(patient: string, parts: DictatedPart[], options: SaveOptions): Promise<string>
}
