"use client"

import * as React from "react"

import { diaryFigure, diaryTotals, type DiaryDay } from "../../shared/specialty/urology"
import { Figure } from "../charts/figure"
import { Status } from "../clinical/status"
import { VisitCard, type VisitCardProps } from "./visit"

type BladderDiaryProps = Omit<VisitCardProps, "children"> & { day: DiaryDay; /** Your clinic's line for how much of the total may come at night, in percent. The kit has none of its own. */ nightLimit?: number }
const Stat = ({ value, children }: { value: string; children: React.ReactNode }) => <span className="flex items-baseline gap-1.5"><b className="text-xl/6.5 font-semibold tabular-nums">{value}</b><span className="text-muted-foreground">{children}</span></span>

/** One day and night: what they drank, what they passed, and when it was urgent. */
function BladderDiary({ day, nightLimit, description, ...props }: BladderDiaryProps) {
  const t = diaryTotals(day), high = nightLimit !== undefined && t.nightShare > nightLimit, share = `${t.nightShare}% at night`
  return (
    <VisitCard description={<span className="inline-flex items-center gap-1.5"><svg width="14" height="13" viewBox="0 0 14 13" aria-hidden="true" className="shrink-0"><path d="M7 0l7 12H0z" className="fill-status-high" /></svg><span>marks a sudden urge.{description && <> {description}</>}</span></span>}
      action={<div className="flex flex-wrap items-center gap-x-5.5 gap-y-1"><Stat value={String(t.byDay)}>in the day</Stat><Stat value={String(t.byNight)}>at night</Stat><Stat value={t.total.toLocaleString("en-US")}>mL in total</Stat>{high ? <Status kind="high">{share}</Status> : <span className="text-muted-foreground">{share}</span>}</div>} {...props}>
      <Figure width={1232} minWidth={620} figure={(w) => diaryFigure(day, w)} label={`Passed urine ${t.byDay + t.byNight} times in 24 hours, ${t.total} mL in total. ${t.byNight} times at night. ${t.urgent} were urgent.`} />
    </VisitCard>
  )
}

export { BladderDiary, type BladderDiaryProps }
export type { DiaryDay, Drink, Void } from "../../shared/specialty/urology"
