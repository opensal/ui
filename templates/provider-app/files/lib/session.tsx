import * as React from "react"
import { AppState, Platform, View } from "react-native"
import * as ScreenCapture from "expo-screen-capture"

import { useIdleLock } from "@/components/opensal/signin/lock-screen"
import { door } from "@/data"
import type { Staff } from "@/data/door"
import { dropAll } from "./drafts"

type Session = {
  me: Staff | null
  /** Look again who is signed in: after signing in, or after choosing a place. */
  refresh: () => Promise<void>
  locked: boolean
  /** They locked it themselves. */
  chosen: boolean
  lock: () => void
  opened: () => void
  signOut: () => Promise<void>
  /** Your server said they are signed out, or locked. */
  left: (why: "SIGNED_OUT" | "LOCKED") => void
  /** Words on a screen that are not saved yet: "Your note for Rowan". The lock screen says that they are still here. */
  unsaved: string | null
  setUnsaved: (what: string | null) => void
  /** True while a visit is being recorded: somebody is there without touching anything. */
  setBusy: (on: boolean) => void
}
const Context = React.createContext<Session | null>(null)
export const useSession = () => { const s = React.useContext(Context); if (!s) throw new Error("Put SessionProvider around the app"); return s }
/** Who is signed in. Only for screens that are shown after signing in. */
export const useMe = () => { const { me } = useSession(); if (!me) throw new Error("Nobody is signed in"); return me }

/** Who is signed in, the lock, and the cover that hides the app in the list of open apps. */
export function SessionProvider({ children, cover }: { children: React.ReactNode; cover: React.ReactNode }) {
  const [me, setMe] = React.useState<Staff | null | undefined>(undefined), [locked, setLocked] = React.useState(false), [chosen, setChosen] = React.useState(false), [unsaved, setUnsaved] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), [away, setAway] = React.useState(false)
  const lock = React.useCallback((byHand = true) => { setChosen(byHand); setLocked(true); void door.lock().catch(() => undefined) }, [])
  const idle = useIdleLock({ minutes: Math.min(5, me?.lockAfter ?? 5), paused: busy, onLock: () => { if (me) lock(false) } }), { opened: start } = idle
  const refresh = React.useCallback(async () => { try { const who = await door.who(); setMe(who); if (who?.locked) { setChosen(false); setLocked(true) } } catch { setMe((was) => was ?? null) } }, [])
  React.useEffect(() => { void refresh() }, [refresh])
  React.useEffect(() => { const s = AppState.addEventListener("change", (to) => setAway(to !== "active")); return () => s.remove() }, [])
  // Nobody can photograph a chart from inside the phone, and Android shows nothing of it in the list of open apps.
  React.useEffect(() => { if (Platform.OS === "web") return; void ScreenCapture.preventScreenCaptureAsync("staff").catch(() => undefined); return () => { void ScreenCapture.allowScreenCaptureAsync("staff").catch(() => undefined) } }, [])
  const value = React.useMemo<Session>(() => ({
    me: me ?? null, locked, chosen, unsaved, setUnsaved, setBusy, lock: () => lock(), refresh, opened: () => { start(); setLocked(false) },
    signOut: async () => { dropAll(); try { await door.signOut() } finally { setMe(null); setLocked(false); setUnsaved(null); setBusy(false) } },
    left: (why) => { if (why === "LOCKED") { setChosen(false); setLocked(true); return }; dropAll(); setMe(null); setLocked(false); setUnsaved(null) },
  }), [me, locked, chosen, unsaved, lock, refresh, start])
  if (me === undefined) return <>{cover}</>
  return <Context.Provider value={value}><View {...idle.touch} className="flex-1 bg-background">{children}</View>{away && Platform.OS !== "web" && <View className="absolute inset-0">{cover}</View>}</Context.Provider>
}
