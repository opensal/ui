import * as React from "react"
import { createRoot } from "react-dom/client"
import { Button } from "../registry/web/ui/button"
import { Checkbox } from "../registry/web/ui/checkbox"
import { Field, FieldDescription, FieldLabel, Input } from "../registry/web/ui/field"
import { Status } from "../registry/web/clinical/status"
import { ShapeProvider } from "../registry/shared/shape"
import { BOARDS } from "./boards"
import "./style.css"

const q = new URLSearchParams(location.search)
if (q.has("dark")) document.documentElement.classList.add("dark")
declare const __EDITION__: string

function Demo() {
  const [log, setLog] = React.useState<string[]>([])
  const add = (s: string) => setLog((l) => [...l, s])
  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-6">
      <section className="flex flex-col gap-3 rounded-card border border-border bg-card p-5">
        <div className="flex items-center justify-between"><h1 className="text-lg font-semibold">Potassium 6.2 mmol/L</h1><Status kind="critical" /></div>
        <Button personOnly onClick={() => add("acknowledged")}>Acknowledge result</Button>
      </section>
      <section className="flex flex-col gap-4 rounded-card border border-border bg-card p-5">
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Record allergy</h2><Status kind="pending" /></div>
        <Field name="substance"><FieldLabel>Allergic to</FieldLabel><Input placeholder="Medicine, food or other" /><FieldDescription>A clinician reviews this before it joins the record.</FieldDescription></Field>
        <Field name="record" agentSecret><FieldLabel>Record number</FieldLabel><Input className="font-mono" defaultValue="DEMO-0042" /></Field>
        <label className="flex items-center gap-2.5 text-sm"><Checkbox aria-label="Told to me by the patient" />Told to me by the patient</label>
        <div className="flex gap-2"><Button agentConfirm="Sends this allergy to the clinic for review" onClick={() => add("sent")}>Send for review</Button><Button variant="secondary" onClick={() => add("cancelled")}>Cancel</Button></div>
      </section>
      <div className="flex flex-wrap gap-2">{(["normal", "high", "low", "draft", "stale"] as const).map((k) => <Status key={k} kind={k} />)}</div>
      <output data-testid="log" className="text-sm text-muted-foreground">{__EDITION__}: {log.join(",") || "nothing saved"}</output>
    </main>
  )
}

async function start() {
  const w = window as unknown as Record<string, unknown>
  // Only the UI SDK edition has an agent, and only when the app switches it on.
  if (__EDITION__ === "sdk" && q.has("agent")) {
    const { createClinicalAgent } = await import("../registry/web/lib/clinical-agent")
    const asked: string[] = []
    w.asked = asked
    w.answer = false
    w.agent = createClinicalAgent({ confirm: async (s) => { asked.push(s); return w.answer as boolean } })
  }
  if (__EDITION__ === "sdk" && q.has("loose")) {
    const { createAgent } = await import("@ui-sdk/react/agent")
    w.agent = createAgent({ allow: () => true })
  }
  const Board = BOARDS[q.get("board") ?? ""]
  createRoot(document.getElementById("root")!).render(<ShapeProvider shape={q.has("rounded") ? "rounded" : "pill"}>{Board ? <Board /> : <Demo />}</ShapeProvider>)
}
start()
