"use client"

import * as React from "react"

import { diaryEntries, diaryFigure, diaryTotals, type DiaryDay } from "../../shared/specialty/urology"
import { Figure } from "../charts/figure"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { VisitCard, type VisitCardProps } from "./visit"

type BladderDiaryProps = Omit<VisitCardProps, "children"> & { day: DiaryDay; /** Your clinic's line for how much of the total may come at night, in percent. The kit has none of its own. */ nightLimit?: number }
const Stat = ({ value, children }: { value: string; children: React.ReactNode }) => <span className="flex items-baseline gap-1.5"><b className="text-xl/6.5 font-semibold tabular-nums">{value}</b><span className="text-muted-foreground">{children}</span></span>

/** The same day from top to bottom, for a phone. */
function DiaryList({ day }: { day: DiaryDay }) {
  const list = diaryEntries(day), high = Math.max(1, ...list.map((e) => e.ml))
  return (
    <ol className="@[620px]:hidden">
      {list.map((e, i) => (
        <React.Fragment key={`${e.at}${e.what ?? ""}`}>
          {e.bed && !list[i - 1]?.bed && <li className="mt-2 rounded-t-inset bg-muted px-3 pt-2.5 pb-1 font-semibold text-status-draft">In bed</li>}
          <li className={cn("flex min-h-9 items-center gap-2.5", e.bed && "bg-muted px-3", e.bed && !list[i + 1]?.bed && "rounded-b-inset pb-1.5")}>
            <span className="w-16.5 shrink-0 text-[13px]/4.5 text-muted-foreground tabular-nums">{e.clock}</span>
            <span className="flex min-w-0 flex-1 items-center gap-2"><span aria-hidden="true" className={cn("h-3.5 shrink-0 rounded-full", e.what ? "border border-status-low bg-status-low-surface" : e.bed ? "bg-foreground" : "bg-accent-foreground")} style={{ width: `${(e.ml / high) * 50}%` }} /><span className={cn("min-w-0 text-[13px]/4.5", e.what && "text-status-low")}><b className="font-semibold tabular-nums">{e.ml}</b> {e.what ? e.what : <span className="sr-only">mL passed</span>}</span></span>
            {e.urge && <svg width="14" height="13" viewBox="0 0 14 13" role="img" aria-label="Sudden urge" className="shrink-0"><path d="M7 0l7 12H0z" className="fill-status-high" /></svg>}
          </li>
        </React.Fragment>
      ))}
    </ol>
  )
}

/** One day and night: what they drank, what they passed, and when it was urgent. */
function BladderDiary({ day, nightLimit, description, ...props }: BladderDiaryProps) {
  const t = diaryTotals(day), high = nightLimit !== undefined && t.nightShare > nightLimit, share = `${t.nightShare}% at night`
  return (
    <VisitCard description={<span className="inline-flex items-center gap-1.5"><svg width="14" height="13" viewBox="0 0 14 13" aria-hidden="true" className="shrink-0"><path d="M7 0l7 12H0z" className="fill-status-high" /></svg><span>marks a sudden urge.{description && <> {description}</>}</span></span>}
      action={<div className="flex flex-wrap items-center gap-x-5.5 gap-y-1"><Stat value={String(t.byDay)}>in the day</Stat><Stat value={String(t.byNight)}>at night</Stat><Stat value={t.total.toLocaleString("en-US")}>mL in total</Stat>{high ? <Status kind="high">{share}</Status> : <span className="text-muted-foreground">{share}</span>}</div>} {...props}>
      <div className="@container"><DiaryList day={day} /><Figure className="hidden @[620px]:block" width={1232} figure={(w) => diaryFigure(day, w)} label={`Passed urine ${t.byDay + t.byNight} times in 24 hours, ${t.total} mL in total. ${t.byNight} times at night. ${t.urgent} were urgent.`} /></div>
    </VisitCard>
  )
}

export { BladderDiary, type BladderDiaryProps }
export type { DiaryDay, Drink, Void } from "../../shared/specialty/urology"
