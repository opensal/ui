import { useFocusEffect } from "expo-router"
import * as React from "react"

import { Refused } from "@/data/source"
import { useOnline } from "./online"

export type Asked<T> = { data?: T; /** Set when there is nothing to show. */ failed?: "OFFLINE" | "NOT_FOUND" | "FAILED"; again: () => void }
// Answers stay in memory while the app is open, so a screen they come back to is there at once. Nothing is written on the phone.
const kept = new Map<string, unknown>(), listeners = new Set<() => void>()
/** Something changed, so every open screen asks again. Call it after saving. */
export const askAgain = () => { for (const l of listeners) l() }
/** Forgets every answer: when somebody signs out. */
export const forget = () => { kept.clear(); askAgain() }

/** Asks your server something for a screen: when it opens, when it comes back, when something changed and when the connection returns. */
export function useAsk<T>(about: string, question: () => Promise<T>): Asked<T> {
  const online = useOnline(), [, draw] = React.useReducer((n: number) => n + 1, 0), [failed, setFailed] = React.useState<{ about: string; why: Asked<T>["failed"] } | null>(null), latest = React.useRef(question), turn = React.useRef(0)
  React.useEffect(() => { latest.current = question })
  const again = React.useCallback(() => {
    const mine = ++turn.current
    latest.current().then((data) => { kept.set(about, data); if (turn.current === mine) { setFailed(null); draw() } }, (e: unknown) => {
      if (turn.current !== mine) return
      const why = e instanceof Refused ? (e.why === "NOT_FOUND" ? "NOT_FOUND" : "FAILED") : "OFFLINE"
      if (why === "NOT_FOUND") kept.delete(about)
      setFailed({ about, why })
    })
  }, [about])
  useFocusEffect(React.useCallback(() => { if (online) again(); listeners.add(again); return () => { turn.current++; listeners.delete(again) } }, [again, online]))
  const data = kept.get(about) as T | undefined
  return { data, failed: data === undefined ? (failed?.about === about ? failed.why : online ? undefined : "OFFLINE") : undefined, again }
}
