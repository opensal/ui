"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { addDays, addMonths, decades, formatLong, formatMonth, monthDays, monthNames, monthOf, today as todayHere, weekdayNames, type PlainDate } from "../../shared/dates"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"

type MonthProps = {
  /** "2026-12" */
  month: string
  from?: PlainDate | null
  /** With `from`, marks a range. */
  to?: PlainDate | null
  onPick: (date: PlainDate) => void
  isDisabled?: (date: PlainDate) => boolean
  /** Days with something on them, and what it is, for example { "2027-01-05": "visit booked" }. */
  marks?: Record<PlainDate, string>
  today?: PlainDate
  firstDay?: number
  locale?: string
  /** Runs when the arrow keys leave the month. */
  onLeave?: (date: PlainDate) => void
  className?: string
}

const MOVE: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/** One month of days. The arrow keys move by day and week, and it has a single tab stop. */
function MonthGrid({ month, from, to, onPick, isDisabled, marks = {}, today = todayHere(), firstDay = 1, locale, onLeave, className }: MonthProps) {
  const days = monthDays(month, firstDay), real = days.filter((d) => d !== null), ranged = !!from && !!to && to > from
  const pill = usePill(), [at, setAt] = React.useState<PlainDate | null>(null), grid = React.useRef<HTMLDivElement>(null)
  const open = real.filter((d) => !isDisabled?.(d)), stop = at && open.includes(at) ? at : from && open.includes(from) ? from : open.includes(today) ? today : open[0]
  const key = (event: React.KeyboardEvent<HTMLElement>, day: PlainDate) => {
    const by = MOVE[event.key], leave = event.key === "PageUp" ? -1 : event.key === "PageDown" ? 1 : 0
    if (leave) { event.preventDefault(); return onLeave?.(`${addMonths(month, leave)}-01`) }
    if (!by && event.key !== "Home" && event.key !== "End") return
    event.preventDefault()
    let next = event.key === "Home" ? real[0] : event.key === "End" ? real[real.length - 1] : addDays(day, by)
    const step = event.key === "Home" ? 1 : event.key === "End" ? -1 : by
    while (monthOf(next) === month && isDisabled?.(next)) next = addDays(next, step)
    if (monthOf(next) !== month) return onLeave?.(next)
    setAt(next)
    grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus()
  }
  return (
    <div className={className}>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-[13px]/7 text-muted-foreground">{weekdayNames(firstDay, locale).map((w) => <span key={w.long} title={w.long}>{w.short}</span>)}</div>
      <div ref={grid} role="group" aria-label={formatMonth(month, locale)} className="grid grid-cols-7 gap-y-0.5">
        {days.map((d, i) => {
          if (!d) return <span key={`blank-${i}`} aria-hidden="true" />
          const on = d === from || d === (to || from), mark = ranged ? undefined : marks[d], now = d === today
          return (
            <ButtonPrimitive
              key={d}
              data-day={d}
              tabIndex={d === stop ? 0 : -1}
              aria-label={formatLong(d, locale) + (now ? ", today" : "") + (mark ? `, ${mark}` : "")}
              aria-pressed={on}
              disabled={isDisabled?.(d)}
              onClick={() => { setAt(d); onPick(d) }}
              onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => key(e, d)}
              className={cn(
                mark && "after:absolute after:bottom-1.25 after:left-1/2 after:size-1.25 after:-translate-x-1/2 after:rounded-full after:bg-current",
                "relative h-10 cursor-pointer rounded-control text-sm font-medium outline-offset-1 hover:bg-muted focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-transparent disabled:text-input",
                pill && "mx-auto w-full max-w-10 rounded-full",
                now && !on && "font-semibold text-accent-foreground inset-ring inset-ring-ring",
                ranged && from && to && d > from && d < to && "max-w-none rounded-none bg-accent",
                on && "bg-primary font-semibold text-primary-foreground hover:bg-primary",
                ranged && d === from && "max-w-none rounded-r-none",
                ranged && d === to && "max-w-none rounded-l-none"
              )}
            >
              {Number(d.slice(8))}
            </ButtonPrimitive>
          )
        })}
      </div>
    </div>
  )
}

type CalendarProps = Omit<MonthProps, "month" | "from" | "to" | "onPick" | "onLeave"> & {
  value?: PlainDate | null
  onValueChange?: (date: PlainDate) => void
  defaultMonth?: string
  min?: PlainDate
  max?: PlainDate
  /** The month's name opens the years, for a date far from today. */
  jump?: boolean
  /** With `jump`: open on the years, and choose year, month and then day. */
  yearFirst?: boolean
}

type Pick = { value: number; label: string; name?: string; off?: boolean }
/** Buttons in rows. The arrow keys move between them, and they have a single tab stop. */
function PickGrid({ label, groups, columns, value, start, onPick }: { label: string; groups: { name?: string; picks: Pick[] }[]; columns: number; value?: number; start: number; onPick: (value: number) => void }) {
  const box = React.useRef<HTMLDivElement>(null), all = groups.flatMap((g) => g.picks).filter((p) => !p.off), [at, setAt] = React.useState(() => (all.some((p) => p.value === (value ?? start)) ? (value ?? start) : all[all.length - 1]?.value)), pill = usePill()
  // It opens where somebody would look first, and the keyboard is already there.
  React.useLayoutEffect(() => { const on = box.current?.querySelector<HTMLElement>("[tabindex='0']"), pane = box.current; if (!on || !pane) return; pane.scrollTop = on.offsetTop - pane.clientHeight / 2; on.focus({ preventScroll: true }) }, [])
  const key = (e: React.KeyboardEvent, i: number) => {
    const by = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns, PageUp: -10, PageDown: 10 } as Record<string, number>)[e.key], to = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : by ? i + by : -1
    if (!by && e.key !== "Home" && e.key !== "End") return
    e.preventDefault(); const next = all[to]; if (!next) return
    setAt(next.value); box.current?.querySelector<HTMLElement>(`[data-pick="${next.value}"]`)?.focus()
  }
  return (
    <div ref={box} role="group" aria-label={label} className="relative -mx-1 flex max-h-66 flex-col gap-2.5 overflow-y-auto overscroll-contain px-1 pb-1">
      {groups.map((g) => (
        <div key={g.name ?? "all"}>
          {g.name && <div aria-hidden="true" className="pb-1 text-[13px]/5 text-muted-foreground">{g.name}</div>}
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {g.picks.map((p) => <ButtonPrimitive key={p.value} data-pick={p.value} aria-label={p.name} aria-pressed={p.value === value} disabled={p.off} tabIndex={p.value === at ? 0 : -1} onClick={() => onPick(p.value)} onKeyDown={(e: React.KeyboardEvent) => key(e, all.indexOf(p))} className={cn("h-10 cursor-pointer rounded-control bg-muted text-sm font-medium tabular-nums outline-offset-1 hover:bg-accent focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-transparent disabled:text-input aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground pointer-coarse:h-11", pill && "rounded-full")}>{p.label}</ButtonPrimitive>)}
          </div>
        </div>
      ))}
    </div>
  )
}

function Calendar({ value, onValueChange, defaultMonth, min, max, isDisabled, jump, yearFirst, className, locale, ...props }: CalendarProps) {
  const now = props.today ?? todayHere(), [view, setView] = React.useState<"day" | "month" | "year">(jump && yearFirst && !value ? "year" : "day")
  const [month, setMonth] = React.useState(defaultMonth ?? monthOf(value ?? props.today ?? todayHere())), root = React.useRef<HTMLDivElement>(null)
  const go = (to: string) => { if ((!min || to >= monthOf(min)) && (!max || to <= monthOf(max))) setMonth(to) }
  const year = +month.slice(0, 4), from = +(min ?? `${+now.slice(0, 4) - 100}`).slice(0, 4), to = +(max ?? `${+now.slice(0, 4) + 50}`).slice(0, 4)
  const focusDay = () => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-day][tabindex='0']")?.focus())
  if (view !== "day") {
    const years = view === "year"
    return (
      <div ref={root} className={cn("flex flex-col gap-3.5 text-sm", className)}>
        <div className="flex h-10 items-center gap-1">
          {!years && <Button variant="ghost" size="icon" aria-label="Back to the years" onClick={() => setView("year")}><Icon icon={ChevronLeftIcon} /></Button>}
          <b aria-live="polite" className={cn("font-semibold", years && "px-1")}>{years ? "Choose the year" : `Choose the month in ${year}`}</b>
        </div>
        {years
          ? <PickGrid key="year" label="Years" columns={5} value={value ? +value.slice(0, 4) : undefined} start={yearFirst ? Math.max(from, to - 40) : year} groups={decades(from, to).map((d) => ({ name: d.name, picks: d.years.map((y) => ({ value: y, label: String(y) })) }))} onPick={(y) => { setMonth(`${y}-${month.slice(5)}`); setView("month") }} />
          : <PickGrid key="month" label={`Months of ${year}`} columns={3} value={value?.startsWith(`${year}-`) ? +value.slice(5, 7) : undefined} start={1} groups={[{ picks: monthNames(locale).map((name, i) => { const m = `${year}-${String(i + 1).padStart(2, "0")}`; return { value: i + 1, label: name.slice(0, 3), name: `${name} ${year}`, off: (!!min && m < monthOf(min)) || (!!max && m > monthOf(max)) } }) }]} onPick={(m) => { setMonth(`${year}-${String(m).padStart(2, "0")}`); setView("day"); focusDay() }} />}
      </div>
    )
  }
  return (
    <div ref={root} className={cn("flex flex-col gap-3.5 text-sm", className)}>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" aria-label="Previous month" disabled={!!min && month <= monthOf(min)} onClick={() => go(addMonths(month, -1))}><Icon icon={ChevronLeftIcon} /></Button>
        {jump ? <Button variant="ghost" size="sm" aria-label={`${formatMonth(month, locale)}, choose a year`} onClick={() => setView("year")}><span aria-live="polite" className="font-semibold">{formatMonth(month, locale)}</span><Icon icon={ChevronDownIcon} size={16} /></Button> : <b aria-live="polite" className="font-semibold">{formatMonth(month, locale)}</b>}
        <Button variant="ghost" size="icon" aria-label="Next month" disabled={!!max && month >= monthOf(max)} onClick={() => go(addMonths(month, 1))}><Icon icon={ChevronRightIcon} /></Button>
      </div>
      <MonthGrid
        {...props}
        locale={locale}
        month={month}
        from={value}
        onPick={(d) => onValueChange?.(d)}
        isDisabled={(d) => (!!min && d < min) || (!!max && d > max) || !!isDisabled?.(d)}
        onLeave={(d) => { go(monthOf(d)); requestAnimationFrame(() => (root.current?.querySelector<HTMLElement>(`[data-day="${d}"]:not(:disabled)`) ?? root.current?.querySelector<HTMLElement>("[data-day][tabindex='0']"))?.focus()) }}
        className="flex flex-col gap-[inherit]"
      />
    </div>
  )
}

export { Calendar, MonthGrid, type CalendarProps }
