// The daily work of a clinic, in the states the tests walk through. `?fail` loses the connection until `fine` is set.
import * as React from "react"
import { Dictation } from "../../registry/web/staff/dictation"
import { MessageThread } from "../../registry/web/staff/message-thread"
import { PatientFinder } from "../../registry/web/staff/patient-finder"
import { RefillRequest } from "../../registry/web/staff/refill-request"
import type { DictationState, ThreadMessage } from "../../registry/shared/staff"

const q = new URLSearchParams(location.search), W = globalThis as { said?: unknown[]; fine?: boolean }, note = (what: unknown) => { W.said = [...(W.said ?? []), what] }
const Hold = ({ children }: { children: React.ReactNode }) => <main data-ready="" className="min-h-svh bg-background p-5 text-foreground">{children}</main>

function Thread() {
  const [messages, setMessages] = React.useState<ThreadMessage[]>([{ id: "1", day: "Today", text: "Can I take it with food?", at: "9:22 AM" }])
  return <Hold><MessageThread name="Ada Example" messages={messages} suggestions={["Yes, they go together."]} onSend={async (text, o) => { note({ text, key: o.idempotencyKey }); if (q.has("fail") && !W.fine) throw new Error("no"); setMessages((all) => [...all, { id: String(all.length + 1), day: "Today", mine: true, text, at: "Now", state: "sent" }]) }} /></Hold>
}
function Dictate() {
  const [state, setState] = React.useState<DictationState>("ready"), [agreed, setAgreed] = React.useState(false), [written, setWritten] = React.useState(true), [into, setInto] = React.useState("says"), both = q.has("into")
  return <Hold><Dictation name="Rowan" state={state} agreed={agreed} onAgree={() => setAgreed(true)} parts={state === "ready" ? [] : [{ id: "says", title: "What they say", text: "Headaches since October.", written }, ...(both ? [{ id: "plan", title: "Assessment and plan", text: "" }] : [])]} {...(both && { into, onInto: (id: string) => { note({ into: id }); setInto(id) } })} onStart={() => setState("listening")} onPause={() => setState("paused")} onStop={() => setState("done")} onChange={() => undefined} onRead={() => setWritten(false)} /></Hold>
}
const Refill = () => <Hold><RefillRequest name="Ada Example" refill={{ medicine: "Metformin 500 mg", directions: "One tablet, twice a day", amount: "180 tablets" }} checks={[{ id: "k", label: "Kidneys", status: q.has("critical") ? "critical" : "normal" }]} onAnswer={note} /></Hold>
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), ROWAN = { id: "rowan", name: "Rowan Sample", born: "14 Mar 1968", recordNumber: "DEMO-0042" }
const Finder = () => <Hold><PatientFinder onOpen={() => undefined} onSearch={async (words) => { if (words === "slow") { await wait(700); return [{ id: "slow", name: "Slow Sample" }] } if (words === "lost" && !W.fine) throw new Error("no"); return words === "nobody" ? [] : [ROWAN] }} /></Hold>
export const DAILY = { "daily-thread": Thread, "daily-dictation": Dictate, "daily-refill": Refill, "daily-finder": Finder }
