"use client"

import * as React from "react"

import { resultArc, usualWords } from "../../shared/patient"
import { cn } from "../lib/utils"

type PlainResultProps = Omit<React.ComponentProps<"section">, "children" | "hidden"> & {
  /** In plain words, from your clinic: "A little high". */
  says: string
  /** "January 8, 2027" */
  date: string
  /** A number. Leave it out for a result in words. */
  value?: number
  unit?: string
  /** The lab's usual range for this person. Leave one side out when the lab gives none. */
  low?: number
  high?: number
  /** Where the arc begins and ends. */
  from?: number
  to?: number
}

/** One result, in plain words first. The arc shows where it sits beside the lab's own range, and says so in words too. */
function PlainResult({ says, date, value, unit, low, high, from = 0, to, className, ...props }: PlainResultProps) {
  const id = React.useId(), ranged = low !== undefined || high !== undefined, arc = value !== undefined && ranged ? resultArc({ value, low, high, from, to: to ?? Math.max(high ?? 0, low ?? 0, value) * 1.5 }) : null
  return (
    <section aria-labelledby={id} {...props} className={cn("flex w-full min-w-0 flex-col items-center gap-3.5 rounded-panel border border-border bg-card px-4 py-5.5 text-center text-base/5.5", className)}>
      <div><h2 id={id} className="text-[31px]/9 font-semibold tracking-[-0.4px] text-balance">{says}</h2><p className="text-muted-foreground">{date}</p></div>
      {value !== undefined && (arc ? <div className="relative w-full max-w-75"><svg aria-hidden="true" viewBox="0 0 300 166" className="block w-full" fill="none" strokeWidth="22">{arc.below && <path d={arc.below} stroke="var(--status-high-surface)" />}{arc.above && <path d={arc.above} stroke="var(--status-high-surface)" />}<path d={arc.usual} stroke="var(--green-soft)" /><circle cx={arc.x} cy={arc.y} r="15" fill="var(--card)" strokeWidth="0" /><circle cx={arc.x} cy={arc.y} r="10" fill="var(--foreground)" strokeWidth="0" /></svg><p className="absolute inset-x-0 bottom-0"><span className="text-[30px]/9 font-semibold">{value}</span>{unit && <span className="block text-sm/5 text-muted-foreground"> {unit}</span>}</p></div> : <p className="text-[30px]/9 font-semibold">{value}{unit && ` ${unit}`}</p>)}
      {ranged && <p className="flex items-center gap-2 text-sm/5"><span aria-hidden="true" className="size-3 rounded-sm bg-green-soft" />{`Usual is ${usualWords(low, high, unit)}`}</p>}
    </section>
  )
}

export { PlainResult, type PlainResultProps }
