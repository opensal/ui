import * as React from "react"
import { Dictation } from "@/components/opensal/staff/dictation"
import type { DictatedPart, DictationState } from "@/components/opensal/shared/staff"

const LEVELS = Array.from({ length: 40 }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))

export default function Example() {
  // In your app the state, the words and the parts come from your own speech service. useLoudness gives the levels.
  const [state, setState] = React.useState<DictationState>("listening"), [into, setInto] = React.useState("found"), [parts, setParts] = React.useState<DictatedPart[]>([
    { id: "says", title: "What they say", text: "Headaches since October, worse after long days. Takes lisinopril every morning.", written: true },
    { id: "found", title: "What you found", text: "Pressure 136/82, pulse 78. No swelling." },
    { id: "plan", title: "Assessment and plan", text: "", written: true },
  ])
  const change = (id: string, next: Partial<DictatedPart>) => setParts((all) => all.map((p) => (p.id === id ? { ...p, ...next } : p)))
  return (
    <Dictation
      name="Rowan" state={state} agreed time={252} levels={LEVELS} parts={parts}
      heard="and the headaches are worse after a long day. I take the lisinopril every morning."
      onStart={() => setState("listening")} onPause={() => setState("paused")} onStop={() => setState("done")}
      into={into} onInto={setInto}
      onChange={(id, text) => change(id, { text })} onRead={(id) => change(id, { written: false })}
    />
  )
}
