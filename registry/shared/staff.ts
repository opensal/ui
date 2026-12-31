// The daily work of a clinic: the inbox, messages, today's visits, dictation and the calendar. What the parts need to know, shared by the web and React Native. Nothing here fetches or keeps anything.
import * as React from "react"

import type { SaveOptions } from "./clinical"
import { newKey } from "./blocks/use-entry"
import type { IconShape } from "./icons"
import { AllergyIcon, ArrowRightIcon, CapsuleIcon, CheckIcon, ClockIcon, CloseIcon, LabResultIcon, UserIcon, UsersIcon } from "./icons"
import { DoorIcon } from "./main-icons"
import type { Hue } from "./main/hue"
import { fold } from "./search"
import type { StatusKind } from "./status"

/** Somebody on the screen. Without a picture their initials show. */
export interface Someone { name: string; /** Their photo or a drawing. It fills a round frame. */ picture?: React.ReactNode; hue?: Hue }

/** What the backend says after sending. Nothing means it went. */
export type Sent = void | undefined | { error: string }
export const LOST = "Check your connection and try again."
/** Sends one thing at a time. The same thing sent again keeps its key, so it can't arrive twice. */
export function useSending() {
  const [busy, setBusy] = React.useState(false), [error, setError] = React.useState<string | null>(null), running = React.useRef(false), last = React.useRef<{ about: string; key: string } | null>(null), live = React.useRef(true)
  React.useEffect(() => { live.current = true; return () => { live.current = false } }, [])
  const send = async (about: string, work: (options: SaveOptions) => Sent | Promise<Sent>): Promise<boolean> => {
    if (running.current) return false
    running.current = true; setBusy(true); setError(null); if (last.current?.about !== about) last.current = { about, key: newKey() }
    let said: Sent = { error: LOST }
    try { said = await work({ idempotencyKey: last.current.key }) } catch { /* The words for a lost connection stay. */ }
    running.current = false; if (!said) last.current = null
    if (live.current) { setBusy(false); setError(said ? said.error : null) }
    return !said
  }
  return { busy, error, setError, send }
}

/** "HH:MM" as people say it: "9:40 AM". */
export const clock = (at: string, short?: boolean) => { const [h, m] = at.split(":").map(Number), time = `${h % 12 || 12}:${String(m).padStart(2, "0")}`; return short ? time : `${time} ${h < 12 ? "AM" : "PM"}` }
export const minutesOf = (at: string) => { const [h, m] = at.split(":").map(Number); return h * 60 + m }

// --- Today's visits
export type VisitState = "done" | "here" | "next" | "late" | "cancelled"
export const VISIT_STATE: Record<VisitState, { label: string; icon: IconShape; tone: "good" | "accent" | "warn" | "quiet" }> = { done: { label: "Done", icon: CheckIcon, tone: "good" }, here: { label: "Here", icon: DoorIcon, tone: "good" }, next: { label: "Next", icon: ArrowRightIcon, tone: "accent" }, late: { label: "Late", icon: ClockIcon, tone: "warn" }, cancelled: { label: "Cancelled", icon: CloseIcon, tone: "quiet" } }
export interface DayVisitItem extends Someone { id: string; /** "09:40", in the clinic's own time. */ time: string; reason: string; /** "Room 2" */ place?: string; video?: boolean; state?: VisitState }
export const visitWords = (v: Pick<DayVisitItem, "time" | "name" | "reason" | "place" | "video" | "state">) => [clock(v.time), v.name, v.reason, v.place, v.video && "video", v.state && VISIT_STATE[v.state].label.toLowerCase()].filter(Boolean).join(", ")

// --- Inbox
export type ThreadKind = "patient" | "result" | "refill" | "team"
export interface InboxThread extends Someone {
  id: string
  kind: ThreadKind
  /** The newest words, or what it is about. */
  preview: string
  /** "9:22" today, "Tue" this week, "12 Dec" before. */
  when: string
  /** How many are not read yet. */
  unread?: number
  /** Somebody could come to harm if it waits. It stays on top, with a shape and a word. */
  urgent?: boolean
}
export const THREAD_KINDS: Record<ThreadKind, { label: string; icon: IconShape; hue: Hue }> = { patient: { label: "Patients", icon: UserIcon, hue: "blue" }, result: { label: "Results", icon: LabResultIcon, hue: "rose" }, refill: { label: "Refills", icon: CapsuleIcon, hue: "teal" }, team: { label: "Team", icon: UsersIcon, hue: "violet" } }
export const threadWords = (t: InboxThread) => [t.urgent && "Urgent", t.name, t.preview, t.when, t.unread && `${t.unread} new`].filter(Boolean).join(", ")
export function useInbox(threads: InboxThread[]) {
  const [show, setShow] = React.useState<ThreadKind | "all">("all"), [words, setWords] = React.useState("")
  const kinds = (Object.keys(THREAD_KINDS) as ThreadKind[]).filter((k) => threads.some((t) => t.kind === k)), now = show !== "all" && !kinds.includes(show) ? "all" : show, q = fold(words.trim())
  const shown = threads.filter((t) => (now === "all" || t.kind === now) && (!q || fold(`${t.name} ${t.preview}`).includes(q))).map((t, i) => ({ t, i })).sort((a, b) => Number(!!b.t.urgent) - Number(!!a.t.urgent) || a.i - b.i).map(({ t }) => t)
  return { show: now, setShow, words, setWords, shown, waiting: threads.filter((t) => t.unread).length, options: [{ value: "all" as const, label: "All" }, ...kinds.map((k) => ({ value: k, label: THREAD_KINDS[k].label }))] }
}

// --- Messages
export interface ThreadMessage {
  id: string
  /** Yours stand on the right. */
  mine?: boolean
  /** Who wrote it, when more than two people write. */
  by?: string
  text: string
  /** "9:22 AM" */
  at: string
  /** "Today", "Monday". The day shows once, above its first message. */
  day?: string
  /** What happened to one of yours. */
  state?: "sending" | "sent" | "read" | "failed"
  files?: { name: string; onOpen?: () => unknown }[]
}
export const MESSAGE_STATE = { sending: "sending", sent: "sent", read: "read", failed: "Not sent" } as const
export function useReply({ onSend, defaultText = "" }: { onSend?: (text: string, options: SaveOptions) => Sent | Promise<Sent>; defaultText?: string }) {
  const [text, setText] = React.useState(defaultText), s = useSending(), words = text.trim()
  const send = async () => { if (!words || !onSend) return false; const sent = text; if (await s.send(words, (o) => onSend(words, o))) { setText((now) => (now === sent ? "" : now)); return true } return false }
  return { text, setText: (t: string) => { s.setError(null); setText(t) }, ready: !!words && !s.busy, busy: s.busy, error: s.error, send }
}

// --- Dictation
/** ready: nothing is heard. writing: it has stopped listening and the note is being written. */
export type DictationState = "ready" | "listening" | "paused" | "writing" | "done"
export interface DictatedPart { id: string; title: string; text: string; /** Written by software. It says so until a person has read it. */ written?: boolean }
export const seconds = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`
export const DICTATION_WORDS: Record<DictationState, string> = { ready: "Nothing is being heard", listening: "Listening", paused: "Paused. Nothing is being heard", writing: "Writing the note", done: "Finished. Nothing is being heard" }
/** The last levels, from 0 to 1, as so many bars. Silence is a row of dots. */
export const bars = (levels: readonly number[], count: number) => Array.from({ length: count }, (_, i) => Math.min(1, Math.max(0.08, levels[levels.length - count + i] ?? 0)))

// --- Calendar
export interface ScheduleColumn extends Someone { id: string }
export interface ScheduleVisit { id: string; column: string; /** "09:40", in the clinic's own time. */ start: string; minutes: number; /** Who, or what: "Team meeting". */ name: string; detail?: string; hue?: Hue | "none"; state?: VisitState; picture?: React.ReactNode; /** Time nobody can book, such as lunch. */ blocked?: boolean }
export interface PlacedVisit { visit: ScheduleVisit; /** Minutes from the top. */ from: number; minutes: number; /** Its place beside the ones at the same time. */ lane: number; lanes: number }
/** Puts visits at the same time side by side, so none hides another. */
export function placeVisits(visits: ScheduleVisit[], start: string, end: string): PlacedVisit[] {
  const a = minutesOf(start), z = minutesOf(end), out: PlacedVisit[] = []; let group: PlacedVisit[] = [], until = -1
  const close = () => { const lanes = Math.max(0, ...group.map((g) => g.lane)) + 1; group.forEach((g) => { g.lanes = lanes }); group = [] }
  for (const visit of [...visits].sort((x, y) => minutesOf(x.start) - minutesOf(y.start) || y.minutes - x.minutes)) {
    const s = Math.max(a, minutesOf(visit.start)), e = Math.min(z, minutesOf(visit.start) + visit.minutes); if (e <= s) continue
    if (s - a >= until) { close(); until = -1 }
    let lane = 0; while (group.some((g) => g.lane === lane && g.from + g.minutes > s - a)) lane++
    const placed = { visit, from: s - a, minutes: e - s, lane, lanes: 1 }; group.push(placed); out.push(placed); until = Math.max(until, e - a)
  }
  close(); return out
}
export const hoursBetween = (start: string, end: string) => { const out: { at: string; from: number }[] = [], a = minutesOf(start); for (let h = Math.ceil(a / 60); h * 60 <= minutesOf(end); h++) out.push({ at: `${h % 12 || 12} ${h % 24 < 12 ? "AM" : "PM"}`, from: h * 60 - a }); return out }
const until = (v: ScheduleVisit) => { const m = minutesOf(v.start) + v.minutes; return `${Math.floor(m / 60)}:${m % 60}` }
export const scheduleWords = (v: ScheduleVisit) => [`${clock(v.start)} to ${clock(until(v))}`, v.name, v.detail, v.state && VISIT_STATE[v.state].label.toLowerCase()].filter(Boolean).join(", ")
/** Under the name: "9:40, blood pressure". */
export const scheduleLine = (v: ScheduleVisit) => [clock(v.start, true), v.detail, v.state && VISIT_STATE[v.state].label.toLowerCase()].filter(Boolean).join(", ")

// --- Finding a patient
export interface FoundPatient extends Someone { id: string; /** "14 Mar 1968" */ born?: string; recordNumber?: string; /** "9:40, Room 2" */ detail?: string }
/** What tells two people with one name apart. */
export const patientMarks = (p: FoundPatient) => [p.born, p.recordNumber].filter(Boolean).join(", ")
export const patientLine = (p: FoundPatient) => [p.detail, patientMarks(p)].filter(Boolean).join(", ")
/** Asks your server a moment after they stop typing. An answer that comes back late never replaces a newer one. */
export function usePatientSearch(onSearch: (words: string) => Promise<FoundPatient[]>, wait = 250) {
  const [words, setWords] = React.useState(""), [found, setFound] = React.useState<FoundPatient[] | null>(null), [state, setState] = React.useState<"idle" | "looking" | "failed">("idle"), [again, setAgain] = React.useState(0), ask = React.useRef(onSearch), q = words.trim()
  React.useEffect(() => { ask.current = onSearch })
  React.useEffect(() => {
    if (q.length < 2) { setFound(null); setState("idle"); return }
    let old = false; setState("looking"); setFound(null)
    const timer = setTimeout(() => { Promise.resolve().then(() => ask.current(q)).then((r) => { if (!old) { setFound(r); setState("idle") } }, () => { if (!old) setState("failed") }) }, wait)
    return () => { old = true; clearTimeout(timer) }
  }, [q, wait, again])
  return { words, setWords, searching: q.length >= 2, found, state, retry: () => setAgain((n) => n + 1) }
}

// --- The patient on top of the page
/** "none" means somebody asked and there are none. Leave it out when nobody asked. */
export type KnownAllergies = string[] | "none"
export const allergyLine = (a?: KnownAllergies) => (a === "none" ? { icon: CheckIcon, alarm: false, text: "No known allergies" } : a?.length ? { icon: AllergyIcon, alarm: true, text: `Allergic to ${a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0]}` } : { icon: AllergyIcon, alarm: false, text: "Allergies not asked yet" })

// --- Vitals at a glance
export interface VitalTile { id: string; label: string; /** Leave it out when it was not measured. */ value?: string; unit?: string; /** "Today", "October" */ when?: string; status?: StatusKind; hue?: Hue }
export const vitalWords = (v: VitalTile) => [v.label, v.value ? [v.value, v.unit].filter(Boolean).join(" ") : "not measured", v.status, v.when].filter(Boolean).join(", ")

// --- Answering a refill
export interface RefillCheck { id: string; label: string; detail?: string; status: StatusKind; /** The word beside the shape: "Fine", "Late". */ word?: string }
export interface Refill { medicine: string; directions: string; /** "180 tablets" */ amount: string; refills?: number; /** "October 1, for 90 days" */ lastGiven?: string }
export type RefillAnswer = { answer: "approved"; reason?: string } | { answer: "declined"; reason: string }
export function useRefill(checks: RefillCheck[], onAnswer: (answer: RefillAnswer, options: SaveOptions) => Sent | Promise<Sent>) {
  const [asking, setAsking] = React.useState<"declined" | "approved" | null>(null), [reason, write] = React.useState(""), [missing, setMissing] = React.useState(false), s = useSending(), danger = checks.some((c) => c.status === "critical")
  const answer = async (to: "approved" | "declined") => {
    const why = reason.trim(); if ((to === "declined" || danger) && (asking !== to || !why)) { setMissing(asking === to); s.setError(null); setAsking(to); return }
    await s.send(`${to} ${why}`, (o) => onAnswer(to === "declined" ? { answer: to, reason: why } : why && asking === to ? { answer: to, reason: why } : { answer: to }, o))
  }
  return { asking, reason, setReason: (t: string) => { setMissing(false); write(t) }, missing, danger, busy: s.busy, error: s.error, approve: () => answer("approved"), decline: () => answer("declined"), back: () => { setAsking(null); setMissing(false); s.setError(null) } }
}
