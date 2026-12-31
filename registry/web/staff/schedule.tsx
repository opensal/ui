"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { addDays, formatDay, formatLong, weekday, type PlainDate } from "../../shared/dates"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import { hoursBetween, minutesOf, placeVisits, scheduleLine, scheduleWords, type ScheduleColumn, type ScheduleVisit } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { FOCUS, PersonSpot, TINT } from "./parts"

type ScheduleProps = Omit<React.ComponentProps<"section">, "children"> & {
  date: PlainDate
  onDateChange?: (date: PlainDate) => unknown
  /** The people or rooms. A phone shows one at a time. */
  columns: ScheduleColumn[]
  visits: ScheduleVisit[]
  /** When the day starts and ends: "09:00". */
  start?: string
  end?: string
  /** "09:28" draws a line there. Only pass it for today. */
  now?: string
  onOpen?: (visit: ScheduleVisit) => unknown
  onBook?: (column: ScheduleColumn) => unknown
  /** Pixels for an hour. */
  hour?: number
}

const box = (hue: Hue | "none" | undefined) => (hue === "none" ? "bg-muted" : TINT[hue ?? "blue"].soft)

/** A day, by clinician or by room. Visits at the same time stand side by side, and none hides another. */
function Schedule({ date, onDateChange, columns, visits, start = "08:00", end = "17:00", now, onOpen, onBook, hour = 96, className, ...props }: ScheduleProps) {
  const id = React.useId(), [chosen, setChosen] = React.useState(columns[0]?.id), one = columns.find((c) => c.id === chosen) ?? columns[0], tall = ((minutesOf(end) - minutesOf(start)) / 60) * hour, y = (m: number) => (m / 60) * hour, at = now ? minutesOf(now) - minutesOf(start) : -1
  const monday = addDays(date, -((weekday(date) + 6) % 7)), week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/schedule flex w-full min-w-0 flex-col gap-3.5 text-base/5.5 text-foreground", className)}>
      <header className="flex items-center justify-between gap-1"><h2 id={id} aria-live="polite" className="min-w-0 text-[22px]/7 font-semibold tracking-[-0.5px] @2xl/schedule:text-[26px]/8"><span className="@md/schedule:hidden">{formatDay(date)}</span><span className="hidden @md/schedule:inline">{formatLong(date).replace(/ \d{4}$/, "")}</span></h2><div className="flex items-center gap-1">{onDateChange && <><Button variant="ghost" size="icon" className="size-11" aria-label="The day before" onClick={() => onDateChange(addDays(date, -1))}><Icon icon={ChevronLeftIcon} size={22} /></Button><Button variant="ghost" size="icon" className="size-11" aria-label="The next day" onClick={() => onDateChange(addDays(date, 1))}><Icon icon={ChevronRightIcon} size={22} /></Button></>}{onBook && one && <><Button className="ml-1 hidden @lg/schedule:inline-flex pointer-coarse:h-11" onClick={() => onBook(one)}><Icon icon={PlusIcon} />Book a visit</Button><Button size="icon" className="ml-1 size-11 @lg/schedule:hidden" aria-label="Book a visit" onClick={() => onBook(one)}><Icon icon={PlusIcon} size={22} /></Button></>}</div></header>
      {onDateChange && <div role="group" aria-label="Days of this week" className="grid grid-cols-7 gap-1 @2xl/schedule:hidden">{week.map((d) => <ButtonPrimitive key={d} aria-label={formatLong(d)} aria-pressed={d === date} onClick={() => onDateChange(d)} className={cn("flex min-h-15 min-w-0 cursor-pointer flex-col items-center justify-center rounded-[18px]", d === date ? "bg-primary text-primary-foreground" : "hover:bg-muted", FOCUS)}><span className={cn("text-[13px]/4.5", d !== date && "text-muted-foreground")}>{formatDay(d).slice(0, 3)}</span><b className="text-lg/6 font-semibold tabular-nums">{Number(d.slice(8))}</b></ButtonPrimitive>)}</div>}
      {columns.length > 1 && <div role="group" aria-label="Whose day" className="-mx-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] @2xl/schedule:hidden">{columns.map((c) => <ButtonPrimitive key={c.id} aria-pressed={c.id === one?.id} onClick={() => setChosen(c.id)} className={cn("flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full pr-4 pl-1.5 text-sm font-semibold", c.id === one?.id ? "bg-accent text-accent-foreground" : "bg-muted", FOCUS)}><PersonSpot {...c} size={32} />{c.name}</ButtonPrimitive>)}</div>}
      <div className="overflow-x-auto pb-3 @2xl/schedule:rounded-card @2xl/schedule:border @2xl/schedule:border-border @2xl/schedule:bg-card @2xl/schedule:pr-3 @2xl/schedule:pb-3">
        <div className="flex gap-2 @2xl/schedule:min-w-(--need)" style={{ "--need": `${60 + columns.length * 168}px` } as React.CSSProperties}>
          <div aria-hidden="true" className="w-12 shrink-0 pt-2 @2xl/schedule:sticky @2xl/schedule:left-0 @2xl/schedule:z-20 @2xl/schedule:w-15 @2xl/schedule:bg-card @2xl/schedule:pt-15 @2xl/schedule:pl-3"><div className="relative" style={{ height: tall }}>{hoursBetween(start, end).map((h) => <span key={h.at} className="absolute -mt-2 text-[13px]/4.5 whitespace-nowrap text-muted-foreground" style={{ top: y(h.from) }}>{h.at}</span>)}</div></div>
          {columns.map((c) => {
            const placed = placeVisits(visits.filter((v) => v.column === c.id), start, end)
            return (
              <div key={c.id} role="group" aria-label={c.name} className={cn("min-w-0 flex-1 pt-2 @2xl/schedule:block @2xl/schedule:pt-0", c.id !== one?.id && "hidden")}>
                <h3 className="hidden h-13 items-center gap-2 font-semibold @2xl/schedule:flex"><PersonSpot {...c} size={32} /><span className="truncate">{c.name}</span></h3>
                <ol aria-label={`Visits of ${c.name}`} className="relative @2xl/schedule:mt-2" style={{ height: tall }}>
                  {hoursBetween(start, end).map((h) => <li key={h.at} aria-hidden="true" role="presentation" className="absolute inset-x-0 border-t border-border" style={{ top: y(h.from) }} />)}
                  {at >= 0 && y(at) <= tall && <li aria-hidden="true" role="presentation" className="pointer-events-none absolute -left-2 right-0 h-0.5 bg-destructive" style={{ top: y(at) }}><span className="absolute -top-1 -left-0.5 size-2.5 rounded-full bg-destructive" /></li>}
                  {placed.map(({ visit: v, from, minutes, lane, lanes }) => {
                    const px = y(minutes) - 4, thin = px < 40, body = <>{v.picture && px >= 52 && lanes === 1 && <PersonSpot name={v.name} picture={v.picture} size={34} />}<span className={cn("min-w-0 flex-1", thin && "flex items-baseline gap-2")}><b className={cn("block truncate text-[15px]/5 font-semibold", v.state === "cancelled" && "line-through")}>{v.name}</b>{px >= 26 && <span className="block truncate text-[13px]/4.5">{scheduleLine(v)}</span>}</span></>
                    const look = cn("absolute flex items-center gap-2.5 overflow-hidden px-3 text-left text-foreground", px < 30 ? "rounded-xl" : "rounded-[18px]", v.blocked ? "justify-center border border-dashed border-border-strong bg-background text-center text-muted-foreground" : box(v.state === "done" || v.state === "cancelled" ? "none" : v.hue))
                    const place = { top: y(from) + 2, height: Math.max(20, px), left: `calc(${(lane / lanes) * 100}% + ${lane ? 2 : 0}px)`, width: `calc(${100 / lanes}% - ${lanes > 1 ? 2 : 0}px)` }
                    return <li key={v.id} className="contents">{onOpen && !v.blocked ? <ButtonPrimitive aria-label={scheduleWords(v)} onClick={() => onOpen(v)} style={place} className={cn(look, "cursor-pointer hover:outline-1 hover:outline-border-strong", FOCUS, "focus-visible:z-10")}>{body}</ButtonPrimitive> : <div style={place} className={look}><span className="sr-only">{scheduleWords(v)}</span><span aria-hidden="true" className="contents">{body}</span></div>}</li>
                  })}
                </ol>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export { Schedule, type ScheduleProps }
