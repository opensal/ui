"use client"

import * as React from "react"

import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Tick, VisitCard, type VisitCardProps } from "./visit"

type ScreeningTest = { id: string; /** "2023" */ when: string; /** "HPV test, negative" */ result: string; /** Set when the result needed something more. */ followUp?: boolean }
type ScreeningHistoryProps = Omit<VisitCardProps, "children"> & { /** Oldest first. */ tests: ScreeningTest[]; /** Worked out by your clinic's rules. The kit has none of its own. */ next?: { when: string; note?: string }; /** Whether it is up to date, as your clinic's rules say. */ due?: boolean }
const DOT = "flex size-7 shrink-0 items-center justify-center rounded-full"

/** Past screening tests on one line, and when the next one is due. */
function ScreeningHistory({ tests, next, due, ...props }: ScreeningHistoryProps) {
  return (
    <VisitCard action={due === undefined ? undefined : due ? <Status kind="pending">Due now</Status> : <Status kind="normal">Up to date</Status>} {...props}>
      {!tests.length && <p className="text-muted-foreground">No tests on record. Ask her, and add what she tells you.</p>}
      <ol className="flex flex-col gap-3 @3xl:flex-row @3xl:gap-0">
        {tests.map((t) => (
          <li key={t.id} className="flex flex-1 gap-2.5 @3xl:flex-col">
            <span className="flex items-center"><span className={cn(DOT, t.followUp ? "bg-status-high-surface text-base font-semibold text-status-high" : "bg-status-normal text-card")}>{t.followUp ? "!" : <Tick className="size-4" />}</span><span aria-hidden="true" className="hidden h-0.5 flex-1 bg-border @3xl:block" /></span>
            <span><b className="font-semibold">{t.when}</b><br /><span className="text-muted-foreground">{t.result}{t.followUp && ". Followed up"}</span></span>
          </li>
        ))}
        {next && <li className="flex gap-2.5 @3xl:w-52.5 @3xl:flex-col"><span className={cn(DOT, "border-[1.5px] border-input")} /><span><b className="font-semibold">Next in {next.when}</b>{next.note && <><br /><span className="text-muted-foreground">{next.note}</span></>}</span></li>}
      </ol>
    </VisitCard>
  )
}

export { ScreeningHistory, type ScreeningHistoryProps, type ScreeningTest }
