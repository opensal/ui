import * as React from "react"
import { AppState } from "react-native"

import { NOT_SIGNED, type Signing } from "@/components/opensal/shared/patient"
import { toast } from "@/components/opensal/ui/toast"
import { source, startWith } from "@/data"
import type { Desk, Profile, RecordOwner, Way } from "@/data/source"
import type { Day } from "./days"
import { wantReminders } from "./reminders"
import { askAgain, forget } from "./use-ask"

export const newKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
/** The visit they are asking for, or moving. */
export type Request = { why: string; way: Way; day: Day | null; time: string | null; /** The visit they change the time of. */ moving: string | null; /** Sent with it, so pressing twice books once. */ key: string }
const emptyRequest = (): Request => ({ why: "", way: "clinic", day: null, time: null, moving: null, key: newKey() })
/** What they said at check-in so far. */
export type Arriving = { visit: string; untrue: string[]; feeling: string | null; about: string; signing: Signing }
const emptyArriving = (visit: string): Arriving => ({ visit, untrue: [], feeling: null, about: "", signing: NOT_SIGNED })
export type Mood = { sleep?: string; low?: string; joy?: string }
/** A message that another screen began for them. */
export type Letter = { to: Desk; text: string }

type App = {
  ready: boolean
  signedIn: boolean
  /** The app covers itself until they unlock it. */
  locked: boolean
  lock: () => void
  unlock: () => Promise<void>
  /** They touched the screen, so the five minutes start again. */
  awake: () => void
  profile: Profile
  /** Whose record is open. */
  person: RecordOwner
  openRecord: (id: string) => void
  /** Changes what the app knows about them, here and on your server. */
  change: (to: Partial<Profile>) => void
  /** They signed in, one way or another. */
  enter: (profile: Profile) => void
  signOut: () => Promise<void>
  request: Request
  setRequest: (to: Partial<Request>) => void
  newRequest: (to?: Partial<Request>) => void
  arriving: Arriving
  setArriving: (to: Partial<Arriving>) => void
  arriveFor: (visit: string) => void
  mood: Mood
  setMood: (to: Mood) => void
  letter: Letter
  setLetter: (to: Partial<Letter>) => void
  /** Their own questions for a visit. Only in the phone's memory. */
  jot: string
  setJot: (text: string) => void
}
const Context = React.createContext<App | null>(null), QUIET = 5 * 60_000
export const useApp = () => { const a = React.useContext(Context); if (!a) throw new Error("Put AppProvider around the app"); return a }

/** Who uses the app, whose record is open and what they are in the middle of. Everything is in memory: your server keeps what has to stay. */
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = React.useState(false), [signedIn, setSignedIn] = React.useState(false), [locked, setLocked] = React.useState(false), [profile, setProfile] = React.useState(startWith), [open, setOpen] = React.useState("rowan")
  const [request, setRequest] = React.useState(emptyRequest), [arriving, setArriving] = React.useState(() => emptyArriving("")), [mood, setMood] = React.useState<Mood>({}), [letter, setLetter] = React.useState<Letter>({ to: "doctor", text: "" }), [jot, setJot] = React.useState(""), last = React.useRef(0)
  const clear = () => { setRequest(emptyRequest()); setArriving(emptyArriving("")); setMood({}); setLetter({ to: "doctor", text: "" }); setJot("") }
  const enter = (p: Profile) => { last.current = Date.now(); setProfile(p); setOpen(p.records.find((r) => r.me)?.id ?? p.records[0].id); setSignedIn(true); setLocked(false); askAgain() }
  React.useEffect(() => { source.who().then((p) => p && enter(p), () => undefined).finally(() => setReady(true)) }, [])
  // Five minutes without a touch, in the app or away from it, and it locks.
  const watches = signedIn && profile.locks && !locked
  React.useEffect(() => {
    if (!watches) return
    last.current = Date.now(); const look = () => { if (Date.now() - last.current >= QUIET) setLocked(true) }, clock = setInterval(look, 10_000), away = AppState.addEventListener("change", (s) => { if (s === "active") look() })
    return () => { clearInterval(clock); away.remove() }
  }, [watches])
  const app: App = {
    ready, signedIn, locked, profile, enter, request, arriving, mood, setMood, letter, jot, setJot,
    lock: () => setLocked(true), unlock: async () => { await source.usePasskey(); setLocked(false) }, awake: () => { last.current = Date.now() },
    person: profile.records.find((r) => r.id === open) ?? profile.records[0], openRecord: (id) => { setOpen(id); clear() },
    change: (to) => { const was = profile, next = { ...profile, ...to }; setProfile(next); if (to.notices) void wantReminders(next.notices); if (signedIn) source.saveProfile(next).then(askAgain, () => { setProfile(was); toast.error("That was not saved. Try again.") }) },
    signOut: async () => { try { await source.signOut() } finally { forget(); clear(); setSignedIn(false); setLocked(false); setProfile(startWith) } },
    setRequest: (to) => setRequest((was) => ({ ...was, ...to })), newRequest: (to) => setRequest({ ...emptyRequest(), ...to }),
    setArriving: (to) => setArriving((was) => ({ ...was, ...to })), arriveFor: (visit) => setArriving((was) => (was.visit === visit ? was : emptyArriving(visit))),
    setLetter: (to) => setLetter((was) => ({ ...was, ...to })),
  }
  return <Context.Provider value={app}>{children}</Context.Provider>
}
