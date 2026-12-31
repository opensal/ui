import { useFocusEffect } from "expo-router"
import * as React from "react"

import { Refused } from "@/data/source"
import { useOnline } from "./online"
import { useSession } from "./session"

export type Asked<T> = { data?: T; /** Set when there is nothing to show. */ failed?: "OFFLINE" | "NOT_FOUND" | "FAILED"; again: () => void }
/** Asks your server something for a screen, again each time the screen comes back, and when the connection does. The answer lives in this screen and nowhere else. */
export function useAsk<T>(question: () => Promise<T>, about: string): Asked<T> {
  const [got, setGot] = React.useState<{ about: string; data?: T; failed?: Asked<T>["failed"] }>({ about }), online = useOnline(), { left, locked } = useSession(), latest = React.useRef(question), turn = React.useRef(0)
  React.useEffect(() => { latest.current = question })
  const again = React.useCallback(() => {
    const mine = ++turn.current
    latest.current().then((data) => { if (turn.current === mine) setGot({ about, data }) }, (e: unknown) => {
      if (turn.current !== mine) return
      const why = e instanceof Refused ? e.why : "OFFLINE"
      if (why === "SIGNED_OUT" || why === "LOCKED") return left(why)
      const failed = why === "OFFLINE" || why === "NOT_FOUND" ? why : "FAILED"
      // Somebody who may not see it any more sees nothing of it.
      setGot((was) => (was.about === about && was.data !== undefined && failed !== "NOT_FOUND" && why !== "NOT_ALLOWED" ? was : { about, failed }))
    })
  }, [about, left])
  useFocusEffect(React.useCallback(() => { if (!locked) again(); return () => { turn.current++ } }, [again, online, locked])) // eslint-disable-line react-hooks/exhaustive-deps
  return got.about === about ? { data: got.data, failed: got.failed, again } : { again }
}
