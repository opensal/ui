// Signing in through a hospital's record system: what the screens need to know. Shared by the web and React Native.
import * as React from "react"

import { AllergyIcon, CapsuleIcon, ImmunizationIcon, LabResultIcon, PlusIcon, ProblemListIcon, type IconShape } from "./icons"
import { ageOn, formatDate, formatWords, isPlainDate, type PlainDate } from "./dates"
import type { Patient } from "./clinical"
import { initialsOf } from "./names"

export type SignInTone = "blue" | "teal" | "amber" | "green" | "rose" | "neutral"
/** A hospital or clinic someone can connect. */
export interface CarePlace { id: string; name: string; /** "Rivertown", to tell two apart. */ town?: string; /** Its own logo. Initials show without one. */ logo?: string; /** The color behind the initials. Each place gets one of its own when you leave it out. */ tone?: SignInTone; connected?: boolean }
/** One kind of record, and why your app wants it, in the person's own words. */
export interface AccessKind { id: string; name: string; /** "So it can warn you" */ why: string; icon?: IconShape; tone?: SignInTone; /** The FHIR resources behind it. */ resources?: string[]; /** On when the screen opens. Leave it out for anything your app can do without. */ on?: boolean }
export interface AccessChoice { /** The ids of the kinds it may see. */ see: string[]; /** The ids of the kinds it may add. */ add: string[]; /** Until they stop it, and not only for today. */ keep: boolean }

/** Kinds to start from. Say why in your own words, and leave out what you don't need. */
export const ACCESS = {
  allergies: { id: "allergies", name: "Allergies", icon: AllergyIcon, tone: "amber", resources: ["AllergyIntolerance"] },
  medicines: { id: "medicines", name: "Medicines", icon: CapsuleIcon, tone: "blue", resources: ["MedicationRequest", "MedicationStatement", "Medication"] },
  labs: { id: "labs", name: "Lab results", icon: LabResultIcon, tone: "teal", resources: ["DiagnosticReport", "Observation"] },
  problems: { id: "problems", name: "Health conditions", icon: ProblemListIcon, tone: "green", resources: ["Condition"] },
  vaccines: { id: "vaccines", name: "Vaccines", icon: ImmunizationIcon, tone: "green", resources: ["Immunization"] },
  write: { id: "write", name: "Add what you write down", icon: PlusIcon, tone: "neutral", resources: ["AllergyIntolerance", "MedicationStatement"] },
} satisfies Record<string, Omit<AccessKind, "why">>

const TONES: SignInTone[] = ["blue", "teal", "amber", "green", "rose"]
/** The same place keeps its color, wherever it stands in the list. */
export const toneOf = (place: CarePlace): SignInTone => place.tone ?? TONES[[...place.id].reduce((n, c) => (n * 31 + c.codePointAt(0)!) % 9973, 7) % TONES.length]
export const placeInitials = (place: { name: string }) => initialsOf(place.name) || "?"

const flat = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
/** Every word has to be somewhere in the name or the town. */
export const findPlaces = (places: CarePlace[], words: string) => { const want = flat(words).split(/\s+/).filter(Boolean); return places.filter((p) => { const all = flat(`${p.name} ${p.town ?? ""}`); return want.every((w) => all.includes(w)) }) }

/** Where to send someone after they chose: your own start route from `smart-auth`, which asks the hospital for no more than this. */
export function startAddress(place: { id: string }, choice: AccessChoice, kinds: { see: AccessKind[]; add?: AccessKind[] }, path = "/smart/start") {
  const of = (all: AccessKind[] | undefined, ids: string[]) => [...new Set((all ?? []).filter((k) => ids.includes(k.id)).flatMap((k) => k.resources ?? []))].join(",")
  return `${path}?${new URLSearchParams({ server: place.id, see: of(kinds.see, choice.see), add: of(kinds.add, choice.add), ...(choice.keep && { keep: "1" }) })}`
}

const OFFLINE = "That didn’t open. Check your connection and try again."
/** Runs one thing at a time, and says so when it fails. */
function useOnce() {
  const [busy, setBusy] = React.useState<string | null>(null), [error, setError] = React.useState<string | null>(null), running = React.useRef(false), live = React.useRef(true)
  React.useEffect(() => { live.current = true; return () => { live.current = false } }, [])
  const run = async (id: string, work: () => unknown) => {
    if (running.current) return
    running.current = true; setBusy(id); setError(null)
    try { await work() } catch { if (live.current) setError(OFFLINE) } finally { running.current = false; if (live.current) setBusy(null) }
  }
  return { busy, error, run }
}

export interface ConnectOptions {
  /** The places you work with. With `onSearch`, the ones to show before someone types. */
  places: CarePlace[]
  /** For a long list that lives on your server. Without it, the search looks through `places`. */
  onSearch?: (words: string) => Promise<CarePlace[]>
  /** Someone picked a place. Show them what your app may see next, or go to its sign-in. */
  onPick: (place: CarePlace) => unknown
}
export function useConnect({ places, onSearch, onPick }: ConnectOptions) {
  const [words, setWords] = React.useState(""), [found, setFound] = React.useState<{ words: string; places: CarePlace[] | null } | null>(null), once = useOnce(), search = React.useRef(onSearch), typed = words.trim(), far = !!onSearch && typed.length > 1
  React.useEffect(() => { search.current = onSearch })
  React.useEffect(() => {
    if (!far) return
    let live = true
    const wait = setTimeout(async () => { let all: CarePlace[] | null = null; try { all = await search.current!(typed) } catch { /* Said below. */ } if (live) setFound({ words: typed, places: all }) }, 250)
    return () => { live = false; clearTimeout(wait) }
  }, [far, typed])
  const ready = !far || found?.words === typed, failed = far && ready && !found?.places, list = far ? (ready ? (found?.places ?? []) : []) : findPlaces(places, words)
  return { words, setWords, list, looking: !ready, busy: once.busy, error: once.error ?? (failed ? "The search didn’t answer. Try again in a minute." : null), none: ready && !failed && !!typed && !list.length, pick: (p: CarePlace) => once.run(p.id, () => onPick(p)) }
}

export interface AccessOptions {
  see: AccessKind[]
  /** What your app may write to the record. Always off until the person turns it on. */
  add?: AccessKind[]
  /** Offer to stay connected. Leave it out when your app only needs the record while it is open. */
  canKeep?: boolean
  /** Go to the hospital's own page. `startAddress` makes the address. */
  onContinue: (choice: AccessChoice) => unknown
}
export function useAccess({ see, add = [], canKeep, onContinue }: AccessOptions) {
  const [on, setOn] = React.useState(() => new Set(see.filter((k) => k.on).map((k) => `see ${k.id}`))), [keep, setKeep] = React.useState(false), once = useOnce(), pick = (kind: "see" | "add", all: AccessKind[]) => all.filter((k) => on.has(`${kind} ${k.id}`)).map((k) => k.id), choice: AccessChoice = { see: pick("see", see), add: pick("add", add), keep: !!canKeep && keep }
  return { isOn: (kind: "see" | "add", id: string) => on.has(`${kind} ${id}`), turn: (kind: "see" | "add", id: string, to: boolean) => setOn((o) => { const n = new Set(o); n[to ? "add" : "delete"](`${kind} ${id}`); return n }), keep, setKeep, nothing: !choice.see.length && !choice.add.length, busy: !!once.busy, error: once.error, go: () => once.run("go", () => onContinue(choice)) }
}

export interface OpenChartOptions {
  patient: Patient
  /** Their allergies, by name. An empty list says none are recorded. Leave it out when you couldn't read them, and it says that. */
  allergies?: string[]
  today: PlainDate
  /** When the sign-in ends, as an instant: `endsAt` from `smart.session`. */
  endsAt?: string
  /** How many minutes before that to say so. */
  warnAt?: number
  /** Called once when the time is up. Close the chart and show `SessionEnded`. */
  onEnded?: () => void
}
export function useOpenChart({ patient, allergies, today, endsAt, warnAt = 5, onEnded }: OpenChartOptions) {
  const [now, setNow] = React.useState(() => Date.now()), end = endsAt ? Date.parse(endsAt) : NaN, left = end - now, done = React.useRef<string | null>(null), ended = React.useRef(onEnded)
  React.useEffect(() => { ended.current = onEnded })
  React.useEffect(() => {
    if (Number.isNaN(end)) return
    const look = () => { const t = Date.now(); setNow(t); if (t >= end && done.current !== endsAt) { done.current = endsAt!; ended.current?.() } }
    look(); const every = setInterval(look, 1000); return () => clearInterval(every)
  }, [end, endsAt])
  const minutes = Math.max(1, Math.ceil(left / 60000)), born = patient.birthDate && isPlainDate(patient.birthDate) ? patient.birthDate : undefined, age = born ? ageOn(born, today) : null
  return {
    ending: left <= warnAt * 60000 ? (left <= 0 ? "Your sign-in has ended." : `Your sign-in ends in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`) : null,
    who: [born && formatWords(born), age !== null && `${age} ${age === 1 ? "year" : "years"}`, patient.sex?.toLowerCase()].filter(Boolean).join(", ") || "Birth date not known", bornShort: born ? formatDate(born) : "Birth date not known",
    allergy: !allergies ? "Allergies not known" : !allergies.length ? "No allergies recorded" : `${allergies.slice(0, 2).join(", ")}${allergies.length > 2 ? ` and ${allergies.length - 2} more` : ""}`, /** The same inside a sentence: "Allergic to penicillin". "NSAIDs" stays as it is. */ allergyLine: !allergies?.length ? (allergies ? "No allergies recorded" : "Allergies not known") : `Allergic to ${allergies.slice(0, 2).map((a) => (/^\p{Lu}\p{Ll}/u.test(a) ? a[0].toLowerCase() + a.slice(1) : a)).join(", ")}${allergies.length > 2 ? ` and ${allergies.length - 2} more` : ""}`, calm: !!allergies && !allergies.length,
  }
}

/** Why a sign-in ended, in words for the person. */
export const ENDED = { idle: (minutes?: number) => `${minutes ? `It’s been ${minutes} minutes` : "It’s been a while"}, so we closed the chart to keep it private.`, expired: () => "Your sign-in ran out, so we closed the chart to keep it private.", other: () => "You signed out somewhere else, so we closed the chart here too." }
export type EndedReason = keyof typeof ENDED
export interface EndedOptions { /** Goes to the sign-in again. */ onSignIn: () => unknown; /** Leave, and lose what wasn't saved. */ onLeave: () => unknown }
export function useEnded({ onSignIn, onLeave }: EndedOptions) { const once = useOnce(); return { busy: once.busy, error: once.error, signIn: () => once.run("in", onSignIn), leave: () => once.run("out", onLeave) } }
