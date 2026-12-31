// Whether this visit may be counted. Nothing is loaded, sent or stored before somebody says yes, and a no is kept as a no.
import * as React from "react"
import { Button } from "@/components/opensal/ui/button"
import { CookieChoice } from "./cookie-choice"
import { ONE_PAGE } from "./routes"

const KEY = "cookies"
/** How long an answer holds. After that the question comes back once. The cookie lives no longer. */
export const DAYS = 180
export type Answer = "yes" | "no" | undefined
/** Only the real site counts. A copy somebody runs, a preview and a test never do. */
const counts = () => typeof location !== "undefined" && location.hostname === "opensal.dev" && !ONE_PAGE
/** The browser itself can say no, for every site at once. */
const refuses = () => { const n = navigator as Navigator & { globalPrivacyControl?: boolean }; return n.globalPrivacyControl === true || n.doNotTrack === "1" }
function kept(): Answer {
  try { const [answer, day] = (localStorage.getItem(KEY) ?? "").split(" "), age = Date.now() - Date.parse(day); return (answer === "yes" || answer === "no") && age < DAYS * 86_400_000 ? answer : undefined } catch { return undefined }
}
let now: Answer, read = false
const listeners = new Set<() => void>(), listen = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }, answer = () => { if (!read) { read = true; now = kept() } return now }
const useAnswer = () => React.useSyncExternalStore(listen, answer, () => undefined)
const count = async (on: boolean) => { const m = await import("./counting"); if (on) m.start(); else m.stop() }
let counting = false
function choose(yes: boolean) {
  now = yes ? "yes" : "no"; read = true; try { localStorage.setItem(KEY, `${now} ${new Date().toISOString().slice(0, 10)}`) } catch { /* Then it asks again next time. */ }
  listeners.forEach((f) => f())
  if (yes || counting) { counting = yes; void count(yes).catch(() => undefined) }
}
/** The question, once, on the real site. */
export function Visits() {
  const said = useAnswer(), [ready, setReady] = React.useState(false)
  React.useEffect(() => { if (!counts() || refuses()) return; setReady(true); if (answer() === "yes" && !counting) { counting = true; void count(true).catch(() => { counting = false }) } }, [])
  if (!ready || said) return null
  return <CookieChoice title="May we count this visit?" onChoose={choose}>We’d like to see which pages help, and replay how they are used with everything typed hidden. It needs a cookie. <a href="/privacy" className="font-semibold text-accent-foreground underline-offset-3 hover:underline">Read what we collect</a></CookieChoice>
}
/** The same choice on the privacy page, to change at any time. */
export function VisitsSwitch() {
  const said = useAnswer(), [here, setHere] = React.useState<"asks" | "refused" | "never">("asks")
  React.useEffect(() => setHere(!counts() ? "never" : refuses() ? "refused" : "asks"), [])
  const words = here === "never" ? "This copy of the site counts nobody." : here === "refused" ? "Your browser asks sites not to track you, so we count nothing here." : said === "yes" ? "Your visits are counted on this device." : said === "no" ? "Your visits are not counted on this device." : "You haven’t answered yet, so nothing is counted."
  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-border bg-card px-5.5 py-5 sm:flex-row sm:items-center">
      <p role="status" className="font-semibold">{words}</p>
      {here === "asks" && <div className="flex gap-2.5"><Button variant="secondary" className="h-11" aria-pressed={said === "no"} onClick={() => choose(false)}>Don’t count</Button><Button variant="secondary" className="h-11" aria-pressed={said === "yes"} onClick={() => choose(true)}>Count my visits</Button></div>}
    </div>
  )
}
