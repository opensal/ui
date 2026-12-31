// A pretend agent on real components. No model is called: the three things it tries are written here.
import * as React from "react"
import { createClinicalAgent } from "@/components/opensal/lib/clinical-agent"
import { Status } from "@/components/opensal/clinical/status"
import { Button } from "@/components/opensal/ui/button"
import { Card } from "@/components/opensal/ui/card"
import { Field, FieldLabel, Input } from "@/components/opensal/ui/field"

type Step = { ref: string; action: string; args?: string[] }
const TASKS: { ask: string; steps: Step[]; done: string }[] = [
  { ask: "Fill in a latex allergy", steps: [{ ref: "Allergic to", action: "setValue", args: ["Latex"] }], done: "Filled in. Nothing is saved yet, so it didn’t have to ask." },
  { ask: "Send it to the clinic", steps: [{ ref: "Send for review", action: "press" }], done: "Sent, because you said yes." },
  { ask: "Acknowledge the result", steps: [{ ref: "Acknowledge result", action: "press" }], done: "Pressed." },
]

export function AgentDemo() {
  const [what, setWhat] = React.useState(""), [sent, setSent] = React.useState<string | null>(null), [ask, setAsk] = React.useState<{ words: string; answer: (yes: boolean) => void } | null>(null), [log, setLog] = React.useState<{ ask: string; said: string; no: boolean }[]>([]), [busy, setBusy] = React.useState(false)
  const agent = React.useMemo(() => createClinicalAgent({ confirm: (words) => new Promise((answer) => setAsk({ words, answer: (yes) => { setAsk(null); answer(yes) } })) }), [])
  const run = async (t: (typeof TASKS)[number]) => {
    setBusy(true)
    let no = false, refused = false
    for (const step of t.steps) { try { const r = (await agent.act({ steps: [step] } as never)) as { ok?: boolean; error?: unknown; results?: unknown }; no ||= r?.ok === false; refused ||= /only a person/i.test(JSON.stringify(r)) } catch { no = true } }
    setLog((l) => [...l, { ask: t.ask, said: !no ? t.done : t.steps[0].ref === "Acknowledge result" ? "Refused. Only a person can do this, so it was never even asked." : "Stopped, because you said no.", no }].slice(-4)); setBusy(false)
  }
  return (
    <Card data-private="" className="grid gap-0 overflow-hidden p-0 lg:grid-cols-[1fr_340px]">
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="text-lg/6 font-semibold">Potassium</b><span className="text-2xl/7 font-semibold text-destructive tabular-nums">6.2</span><span className="text-muted-foreground">mmol/L</span><Status kind="critical" className="ml-auto" /></div>
          <Button personOnly className="self-start">Acknowledge result</Button>
        </div>
        <div className="flex flex-col gap-3">
          <Field name="demo-substance"><FieldLabel>Allergic to</FieldLabel><Input placeholder="Medicine, food or other" value={what} onChange={(e) => setWhat(e.target.value)} /></Field>
          <div className="flex items-center gap-3"><Button variant="secondary" agentConfirm={`Sends an allergy to ${what || "nothing yet"} to the clinic for review`} onClick={() => { if (what.trim()) { setSent(what); setWhat("") } }}>Send for review</Button>{sent && <span className="flex items-center gap-2" role="status">{sent}<Status kind="pending" /></span>}</div>
        </div>
      </div>
      <div className="flex min-h-88 flex-col gap-3 border-border bg-background p-5 max-lg:border-t lg:border-l">
        <h3 className="font-semibold">Ask a pretend agent to</h3>
        <div className="flex flex-col gap-2">{TASKS.map((t) => <Button key={t.ask} variant="secondary" className="justify-start" disabled={busy} onClick={() => { void run(t) }}>{t.ask}</Button>)}</div>
        {ask && <div role="alertdialog" aria-label="The agent is asking" className="flex flex-col gap-2.5 rounded-card border border-ring bg-card p-3.5"><p>The agent wants to do this: <b className="font-semibold">{ask.words}</b></p><div className="flex gap-2"><Button personOnly size="sm" onClick={() => ask.answer(true)}>Yes</Button><Button personOnly size="sm" variant="secondary" onClick={() => ask.answer(false)}>No</Button></div></div>}
        <ol aria-live="polite" className="mt-auto flex flex-col gap-2.5">{log.map((l, i) => <li key={i} className="border-t border-border pt-2.5"><span className="text-muted-foreground">{l.ask}</span><br /><b className={l.no ? "font-semibold text-destructive" : "font-semibold text-status-normal"}>{l.said}</b></li>)}</ol>
      </div>
    </Card>
  )
}
