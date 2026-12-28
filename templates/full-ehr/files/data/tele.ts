import type { StaffMember } from "@/lib/session"
import type { Chart, Mark } from "./chart"
import type { Ticket } from "./video"
import type { Who } from "./work"

export type ReadyFor = "form" | "agree" | "camera" | "coverage" | "copay"
export type Ready = { for: ReadyFor; name: string; detail: string; ok: boolean }
export type VideoVisit = { id: string; group: "today" | "soon" | "past"; patient: Who; what: string; at: string; with: string; mark: Mark; now: string; ready: Ready[]; past?: { length: string; how: string; quality: string; place: string; billed: string; recording: string; note: string } }
export type Said = { who: string; words: string }
export type Recording = { id: string; patient: Who; what: string; length: string; mark: Mark; agreed: string; kept: string; seen: string; said: Said[]; asked?: boolean }
export const TELE_RULES = {
  ask: { group: "Waiting room", name: "Ask before anyone comes in", detail: "You let each person in" }, late: { group: "Waiting room", name: "Text them if you run late", detail: "After 10 minutes" },
  link: { group: "Before the visit", name: "Send the link when booked", detail: "By text and email" }, remind: { group: "Before the visit", name: "Remind them", detail: "1 day before and 1 hour before" }, camera: { group: "Before the visit", name: "Ask for a camera test", detail: "2 days before" }, agree: { group: "Before the visit", name: "Ask for agreement to video", detail: "If none is signed this year" },
  where: { group: "During the call", name: "Always ask where they are", detail: "You cannot sign the note without it" }, captions: { group: "During the call", name: "Captions on at the start", detail: "They can turn them off" }, drafts: { group: "During the call", name: "Drafts from the talk", detail: "Each person must agree on the call" }, record: { group: "During the call", name: "Recording", detail: "Off unless you turn it on for one call" },
  phone: { group: "If the call drops", name: "Show their phone number", detail: "Checked at the start of every call" }, expire: { group: "If the call drops", name: "Links stop working", detail: "1 hour after the visit" },
} as const
/** What happens when somebody is late for a video visit. */
export const NO_SHOW = { wait: ["5 minutes", "10 minutes", "15 minutes", "20 minutes"], then: ["Call them", "Send the link again", "Mark as did not come"] } as const
export type NoShow = { wait: (typeof NO_SHOW.wait)[number]; then: (typeof NO_SHOW.then)[number] }
export type TeleRule = keyof typeof TELE_RULES
export type License = { state: string; who: string; until: string | null }
export type Telehealth = { visits: VideoVisit[]; recordings: Recording[]; rules: Record<TeleRule, boolean>; waitingWords: string; noShow: NoShow; licenses: License[]; connected: number; service: { name: string; test: boolean } }

export const PLACES = ["Home", "Work or school", "In a car", "Elsewhere"] as const
export type Place = (typeof PLACES)[number]
/** What a clinician makes sure of before care starts. */
export type Safe = { who?: string; where?: { place: Place; address: string; state: string; at: string }; phone?: string; agreed?: string; others: "Nobody" | "Parent" | "Someone else" }
export type Shared = { kind: "chart"; title: string; bars: { label: string; value: number }[] } | { kind: "drawing"; lines: Line[] } | { kind: "handout"; title: string; words: string[] }
/** One line of a drawing, in a box of 600 by 300. */
export type Line = { d: string; marker: boolean }
export type RoomChat = { id: string; from: string; ours: boolean; words: string; at: string; file?: string; kept?: boolean }
export type Guest = { id: string; kind: "interpreter" | "family" | "clinician"; name: string; detail: string }
export type Room = {
  id: string; patient: string; what: string; at: string; with: string
  /** Whether the patient is in the waiting room or on the call. */
  here: boolean; waited: string; joined: string
  code: string; opened: string; locked: boolean
  wants: string[]; home: { name: string; value: string; when: string }[]; homeKept: boolean
  consent: string; copay: string; interpreter: string
  call: { started: string | null; /** Seconds on the call, counted by the server. */ seconds: number; ended: string | null; safe: Safe; recording: boolean; recorded: boolean; guests: Guest[]; shared: Shared | null; help: string | null; quality: string | null }
  chat: RoomChat[]; next: { id: string; name: string; at: string; now: string; face: Who["face"] } | null
  /** What the service heard. Empty when it can't hear, or nobody agreed. */
  said: Said[]; hearing: boolean; draft: string
  service: { name: string; test: boolean; hears: boolean; records: boolean }
}
/** What the patient's own page shows. Never more than this. */
export type PatientRoom = { clinic: string; with: string; at: string; name: string; face: Chart["face"]; phone: string; words: string; stage: "agree" | "camera" | "waiting" | "call" | "ended"; late: string | null; chat: RoomChat[]; shared: Shared | null; recording: boolean; caption: string | null; test: boolean }

export type RoomChange =
  | { do: "safe"; what: "who" | "phone" | "agreed" }
  | { do: "where"; place: Place; address: string; state: string }
  | { do: "others"; others: Safe["others"] }
  | { do: "home-kept" } | { do: "keep-file"; chat: string }
  | { do: "say"; words: string }
  | { do: "share"; shared: Shared | null }
  | { do: "invite"; kind: Guest["kind"]; name: string; detail: string } | { do: "remove"; guest: string }
  | { do: "record"; on: boolean } | { do: "hear"; on: boolean }
  | { do: "lock"; on: boolean } | { do: "new-link" }
  | { do: "help"; words: string } | { do: "quality"; words: string }
  | { do: "late"; minutes: number; words: string }
  | { do: "missed" }

export interface TeleSource {
  telehealth(who: StaffMember): Promise<Telehealth>
  /** A room without an appointment, for right now. Gives back its id. */
  callNow(who: StaffMember, patient: string): Promise<string>
  sendLink(who: StaffMember, id: string, how: string, words: string): Promise<void>
  setTeleRule(who: StaffMember, rule: TeleRule, on: boolean): Promise<void>
  setNoShow(who: StaffMember, noShow: NoShow): Promise<void>
  setWaitingWords(who: StaffMember, words: string): Promise<void>
  addLicense(who: StaffMember, license: { state: string; who: string; number: string; until: string }): Promise<void>
  askToDelete(who: StaffMember, recording: string, why: string): Promise<void>
  /** Null when there is no such room, or it isn't theirs to open. */
  room(who: StaffMember, id: string): Promise<Room | null>
  /** Lets the patient in and starts the clock. Gives back what the browser needs to join. */
  startCall(who: StaffMember, id: string): Promise<Ticket>
  changeRoom(who: StaffMember, id: string, change: RoomChange): Promise<void>
  /** For everybody. */
  endCall(who: StaffMember, id: string): Promise<void>

  /** The patient's side. `key` proves that this browser gave the right name and birth date. Never say which of the two was wrong. */
  patientEnter(code: string, name: string, born: string, x: { phone: string; place: string }): Promise<{ key: string } | null>
  patientRoom(code: string, key: string): Promise<PatientRoom | null>
  patientStep(code: string, key: string, step: { do: "agree"; name: string } | { do: "ready" } | { do: "say"; words: string } | { do: "interpreter" } | { do: "leave" }): Promise<void>
  patientTicket(code: string, key: string): Promise<Ticket | null>
  /** Whether a link still works, without saying whose it is. */
  linkWorks(code: string): Promise<{ clinic: string; with: string; at: string } | null>
}
export const clockTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
/** What a video visit is billed with. A person checks it: some plans want something else. */
export const billingOf = (place: Place | undefined, soundOnly: boolean) => ({ place: place === "Home" ? "10, at home" : "02, not at home", modifier: soundOnly ? "93, sound only" : "95, video" })
