import * as React from "react"

import { toast } from "@/components/opensal/ui/toast"
import { source, startWith } from "@/data"
import type { Order, Profile, Search } from "@/data/source"
import { wantReminders } from "./reminders"
import { askAgain, forget } from "./use-ask"

/** The visit they are booking, or moving. */
export type Draft = Omit<Order, "day" | "time"> & { day: string | null; time: string | null; week: number; /** The visit they change the time of. */ moving: string | null; /** Sent with the booking, so pressing twice books once. */ key: string }
export const emptyDraft = (doctor: string): Draft => ({ doctor, way: "clinic", kind: "first", day: null, time: null, week: 0, who: "rowan", reason: "", more: "", pay: "insurance", remind: true, earlier: true, moving: null, key: newKey() })
export const newKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

type App = {
  ready: boolean
  signedIn: boolean
  profile: Profile
  /** Changes what the app knows about them, here and on your server. */
  change: (to: Partial<Profile>) => void
  signIn: (email: string, code: string) => Promise<void>
  signOut: () => Promise<void>
  remove: () => Promise<void>
  /** They went through the first pages, or skipped them. */
  started: boolean
  start: (on?: boolean) => void
  draft: Draft
  setDraft: (to: Partial<Draft>) => void
  search: Search
  setSearch: (to: Search) => void
  /** Where to go after signing in. */
  after: React.RefObject<string>
  /** Their own questions for a visit. Only in the phone's memory. */
  jot: string
  setJot: (text: string) => void
}
const Context = React.createContext<App | null>(null)
export const useApp = () => { const a = React.useContext(Context); if (!a) throw new Error("Put AppProvider around the app"); return a }

/** Who uses the app, what they chose, and the visit they are booking. Everything is in memory: your server keeps what has to stay. */
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = React.useState(false), [signedIn, setSignedIn] = React.useState(false), [started, start] = React.useState(false), [profile, setProfile] = React.useState(startWith), [draft, setDraft] = React.useState(() => emptyDraft("ada")), [search, setSearch] = React.useState<Search>({}), [jot, setJot] = React.useState(""), after = React.useRef("/")
  React.useEffect(() => { source.who().then((p) => { if (p) { setProfile(p); setSignedIn(true); start(true) } }, () => undefined).finally(() => setReady(true)) }, [])
  const out = () => { forget(); setSignedIn(false); setProfile(startWith); setDraft(emptyDraft("ada")); setSearch({}); setJot("") }
  const app: App = {
    ready, signedIn, profile, started, start: (on = true) => start(on), search, setSearch, after, jot, setJot, draft,
    setDraft: (to) => setDraft((was) => ({ ...was, ...to })),
    change: (to) => {
      const was = profile, next = { ...profile, ...to }; setProfile(next); if (to.notices) void wantReminders(next.notices)
      if (signedIn) source.saveProfile(next).then(askAgain, () => { setProfile(was); toast.error("That was not saved. Try again.") })
    },
    signIn: async (email, code) => { const p = await source.signIn(email, code, { ...profile, email }); setProfile(p); setSignedIn(true); start(true); askAgain() },
    signOut: async () => { try { await source.signOut() } finally { out() } },
    remove: async () => { await source.removeAccount(); out() },
  }
  return <Context.Provider value={app}>{children}</Context.Provider>
}
