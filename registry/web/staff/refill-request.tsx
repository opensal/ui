"use client"

import * as React from "react"

import type { SaveOptions } from "../../shared/clinical"
import { useRefill, type Refill, type RefillAnswer, type RefillCheck, type Sent } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Textarea } from "../ui/field"

type RefillRequestProps = Omit<React.ComponentProps<"section">, "children"> & {
  /** Whose medicine it is, so nobody answers for the wrong person. */
  name: string
  /** "Asked by Main Street Pharmacy" */
  from?: string
  refill: Refill
  /** What to look at first, from your own records and rules. */
  checks?: RefillCheck[]
  onAnswer: (answer: RefillAnswer, options: SaveOptions) => Sent | Promise<Sent>
  /** Set once somebody answered: "Approved by Dr. Test, today at 9:31". */
  answered?: string
}

/** Answering a request for more of a medicine. Only a person can answer. Saying no needs a reason, and so does saying yes to something critical. */
function RefillRequest({ name, from, refill, checks = [], onAnswer, answered, className, ...props }: RefillRequestProps) {
  const r = useRefill(checks, onAnswer), id = React.useId(), facts = [["How many", refill.amount], ["Refills after this", refill.refills === undefined ? "Not given" : refill.refills || "None"], ["Last given", refill.lastGiven ?? "Not given"]]
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/refill w-full min-w-0 text-base/5.5 text-foreground", className)}>
      <div className="grid gap-4 @3xl/refill:grid-cols-2 @3xl/refill:items-start">
        <div className="rounded-card border border-border bg-card px-4.5 pt-4 pb-1.5"><p className="text-sm text-muted-foreground">{[name, from].filter(Boolean).join(". ")}</p><h2 id={id} className="pt-0.5 text-xl/7 font-semibold tracking-[-0.3px] wrap-anywhere">{refill.medicine}</h2><p className="pb-2.5 text-pretty text-muted-foreground">{refill.directions}</p><dl>{facts.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-t border-border py-2.75"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-semibold tabular-nums">{v}</dd></div>)}</dl></div>
        {checks.length > 0 && <div className="flex min-w-0 flex-col gap-2.5"><h3 className="text-lg/6 font-semibold">Before you say yes</h3><ul className="overflow-hidden rounded-card border border-border bg-card">{checks.map((c) => <li key={c.id} className="flex min-h-15 items-center gap-3 border-t border-border px-4 py-2.5 first:border-t-0"><span className="min-w-0 flex-1"><b className="block font-semibold text-pretty">{c.label}</b>{c.detail && <span className="block text-sm text-pretty text-muted-foreground">{c.detail}</span>}</span><Status kind={c.status} size="sm">{c.word}</Status></li>)}</ul></div>}
        <div className="flex flex-col gap-3 @3xl/refill:col-span-2">
          {answered ? <Alert variant="success">{answered}</Alert> : <>
            {r.asking && <Field invalid={r.missing}><FieldLabel>{r.asking === "declined" ? "Why not? The pharmacy and the patient see this." : "Why is it safe this time?"}</FieldLabel><Textarea autoFocus value={r.reason} onValueChange={r.setReason} />{r.missing && <FieldError>Write a reason first</FieldError>}</Field>}
            {r.error && <Alert variant="destructive" title="Not answered yet.">{r.error}</Alert>}
            <div className="flex flex-wrap gap-2.5 @lg/refill:justify-end">{r.asking && <Button size="lg" variant="ghost" className="@max-lg/refill:flex-1" disabled={r.busy} onClick={r.back}>Back</Button>}{r.asking !== "approved" && <Button size="lg" personOnly variant={r.asking ? "destructive" : "secondary"} className="@max-lg/refill:flex-1" disabled={r.busy} onClick={r.decline}>{r.asking ? "Send the no" : "Say no"}</Button>}{r.asking !== "declined" && <Button size="lg" personOnly className="@max-lg/refill:flex-[2]" disabled={r.busy} onClick={r.approve}>Approve</Button>}</div>
          </>}
        </div>
      </div>
    </section>
  )
}

export { RefillRequest, type RefillRequestProps }
