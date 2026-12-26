"use client"

import * as React from "react"

import { addDays, addMonths, daysBetween, formatDate, formatMonth, monthOf, today as todayHere, type PlainDate } from "../../shared/dates"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { MonthGrid } from "./calendar"

type DateRange = { from: PlainDate; to: PlainDate }
type DateRangePickerProps = {
  value: DateRange
  /** Runs with the finished range, when someone presses the button. */
  onApply: (range: DateRange) => void
  /** More quick choices. "Last 7 days", "Last 30 days" and "This month" are always there. */
  presets?: (DateRange & { label: string })[]
  max?: PlainDate
  today?: PlainDate
  /** How many months to show, ending with this one. */
  months?: number
  applyLabel?: string
  locale?: string
  className?: string
}

function DateRangePicker({ value, onApply, presets = [], today = todayHere(), max = today, months = 3, applyLabel = "Show results", locale, className }: DateRangePickerProps) {
  const [from, setFrom] = React.useState(value.from), [to, setTo] = React.useState<PlainDate | null>(value.to)
  const quick = [...presets, { label: "Last 7 days", from: addDays(today, -6), to: today }, { label: "Last 30 days", from: addDays(today, -29), to: today }, { label: "This month", from: `${monthOf(today)}-01`, to: today }]
  const pick = (d: PlainDate) => { if (to || d < from) { setFrom(d); setTo(null) } else setTo(d) }
  const count = to ? daysBetween(from, to) : 0
  return (
    <div className={cn("@container flex w-full flex-col gap-3.5 text-sm", className)}>
      <div className="grid gap-7 @4xl:grid-cols-[176px_repeat(var(--months),minmax(0,1fr))]" style={{ "--months": months } as React.CSSProperties}>
        <div role="group" aria-label="Quick ranges" className="flex flex-col gap-1 border-border @max-4xl:flex-row @max-4xl:flex-wrap @4xl:border-r @4xl:pr-4">
          {quick.map((q) => <Button key={q.label} variant="ghost" aria-pressed={from === q.from && to === q.to} onClick={() => { setFrom(q.from); setTo(q.to) }} className="justify-start border-0 px-3.5 font-medium hover:bg-muted aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-accent-foreground">{q.label}</Button>)}
        </div>
        {Array.from({ length: months }, (_, i) => addMonths(monthOf(today), i - months + 1)).map((m, i) => (
          <div key={m} className={cn(i < months - 1 && "@max-4xl:hidden")}><div aria-hidden="true" className="text-center text-sm/10 font-semibold">{formatMonth(m, locale)}</div><MonthGrid month={m} from={from} to={to} today={today} locale={locale} onPick={pick} isDisabled={(d) => d > max} /></div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
        <span aria-live="polite" className="text-base/5.5"><b className="font-semibold">{formatDate(from, locale)} to {to ? formatDate(to, locale) : "..."}</b> <span className="text-muted-foreground">{to ? `${count} ${count === 1 ? "day" : "days"}` : "Pick the last day"}</span></span>
        <Button disabled={!to} onClick={() => { if (to) onApply({ from, to }) }}>{applyLabel}</Button>
      </div>
    </div>
  )
}

export { DateRangePicker, type DateRange, type DateRangePickerProps }
