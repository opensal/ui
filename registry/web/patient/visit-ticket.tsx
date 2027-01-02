"use client"

import * as React from "react"

import type { Someone } from "../../shared/staff"
import { cn } from "../lib/utils"
import { TINT } from "../staff/parts"

type VisitTicketProps = Omit<React.ComponentProps<"section">, "hidden"> & Someone & {
  /** "Wed, Jan 20 at 9:00 AM" */
  when: string
  /** "Today", "In 9 days", "Cancelled" */
  badge?: string
  /** What is on the lower half: the kind of visit, where it is, who it is for. */
  parts: { label: string; value: string }[]
}

/** A visit as a ticket: who, when and where, easy to find again. Buttons go inside it. */
function VisitTicket({ name, picture, hue = "blue", when, badge, parts, children, className, ...props }: VisitTicketProps) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/ticket w-full min-w-0 overflow-hidden rounded-panel border border-border bg-card text-base/5.5", className)}>
      <div className={cn("flex min-h-33", TINT[hue].soft)}>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4">{badge ? <span className="self-start rounded-full bg-card px-2.5 py-0.75 text-sm/5 font-medium">{badge}</span> : <span />}<div><h2 id={id} className="text-xl/7 font-semibold text-pretty">{when}</h2><p>{name}</p></div></div>
        {picture && <div aria-hidden="true" className="flex w-29 shrink-0 items-end justify-center self-end pr-1 @max-[17rem]/ticket:hidden [&>*]:h-auto [&>*]:w-full">{picture}</div>}
      </div>
      <div aria-hidden="true" className="relative flex h-5.5 items-center px-5"><span className="w-full border-t-2 border-dashed border-border-strong" /><span className="absolute -left-3 size-5.5 rounded-full border border-border bg-background" /><span className="absolute -right-3 size-5.5 rounded-full border border-border bg-background" /></div>
      <div className="flex flex-col gap-3.5 px-4 pt-1 pb-4"><dl className="flex flex-wrap justify-between gap-x-4 gap-y-2">{parts.map((p) => <div key={p.label} className="min-w-0"><dt className="text-sm/5 text-muted-foreground">{p.label}</dt><dd className="font-semibold wrap-anywhere">{p.value}</dd></div>)}</dl>{children}</div>
    </section>
  )
}

export { VisitTicket, type VisitTicketProps }
