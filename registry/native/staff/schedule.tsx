import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { addDays, formatDay, formatLong, weekday, type PlainDate } from "../../shared/dates"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import { hoursBetween, minutesOf, placeVisits, scheduleLine, scheduleWords, type ScheduleColumn, type ScheduleVisit } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { PersonSpot, TINT, useRoom } from "./parts"

type ScheduleProps = {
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
  /** Points for an hour. */
  hour?: number
  className?: string
}

const box = (hue: Hue | "none" | undefined) => (hue === "none" ? "bg-muted" : TINT[hue ?? "blue"].soft)

/** A day, by clinician or by room. Visits at the same time stand side by side, and none hides another. Put it in a screen that scrolls. */
function Schedule({ date, onDateChange, columns, visits, start = "08:00", end = "17:00", now, onOpen, onBook, hour = 96, className }: ScheduleProps) {
  const [room, measure] = useRoom(), wide = room >= 672, [chosen, setChosen] = React.useState(columns[0]?.id), one = columns.find((c) => c.id === chosen) ?? columns[0], tall = ((minutesOf(end) - minutesOf(start)) / 60) * hour, y = (m: number) => (m / 60) * hour, at = now ? minutesOf(now) - minutesOf(start) : -1
  const monday = addDays(date, -((weekday(date) + 6) % 7)), hours = hoursBetween(start, end), shown = wide ? columns : one ? [one] : []
  return (
    <View onLayout={measure} className={cn("gap-3.5", className)}>
      <View className="flex-row items-center justify-between gap-1"><Text role="heading" aria-live="polite" className={cn("shrink text-[22px]/7 font-semibold tracking-[-0.5px]", wide && "text-[26px]/8")}>{room < 440 ? formatDay(date) : formatLong(date).replace(/ \d{4}$/, "")}</Text><View className="flex-row items-center gap-1">{onDateChange && <><Button variant="ghost" size="icon" aria-label="The day before" onPress={() => onDateChange(addDays(date, -1))}><Icon icon={ChevronLeftIcon} size={22} /></Button><Button variant="ghost" size="icon" aria-label="The next day" onPress={() => onDateChange(addDays(date, 1))}><Icon icon={ChevronRightIcon} size={22} /></Button></>}{onBook && one && (room < 512 ? <Button size="icon" className="ml-1" aria-label="Book a visit" onPress={() => onBook(one)}><Icon icon={PlusIcon} size={22} color="primaryForeground" /></Button> : <Button className="ml-1 h-11" onPress={() => onBook(one)}><Icon icon={PlusIcon} color="primaryForeground" />Book a visit</Button>)}</View></View>
      {onDateChange && !wide && <View role="group" aria-label="Days of this week" className="flex-row gap-1">{Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d) => { const on = d === date; return <Pressable key={d} role="button" aria-label={formatLong(d)} aria-pressed={on} accessibilityState={{ selected: on }} onPress={() => onDateChange(d)} className={cn("min-h-15 min-w-0 flex-1 items-center justify-center rounded-[18px]", on ? "bg-primary" : "active:bg-muted")}><Text className={cn("text-[13px]/4.5 text-muted-foreground", on && "text-primary-foreground")}>{formatDay(d).slice(0, 3)}</Text><Text className={cn("text-lg/6 font-semibold", on && "text-primary-foreground")}>{Number(d.slice(8))}</Text></Pressable> })}</View>}
      {columns.length > 1 && !wide && <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 grow-0" contentContainerClassName="gap-2 px-4">{columns.map((c) => { const on = c.id === one?.id; return <Pressable key={c.id} role="button" aria-label={c.name} aria-pressed={on} accessibilityState={{ selected: on }} onPress={() => setChosen(c.id)} className={cn("min-h-11 flex-row items-center gap-2 rounded-full bg-muted pr-4 pl-1.5", on && "bg-accent")}><PersonSpot {...c} size={32} /><Text className={cn("text-sm/5 font-semibold", on && "text-accent-foreground")}>{c.name}</Text></Pressable> })}</ScrollView>}
      <View className={cn("flex-row gap-2 pb-3", wide && "rounded-card border border-border bg-card pr-3")}>
        <View aria-hidden className={cn("w-12 pt-2", wide && "w-15 pt-15 pl-3")}><View style={{ height: tall }}>{hours.map((h) => <Text key={h.at} className="absolute -mt-2 text-[13px]/4.5 text-muted-foreground" style={{ top: y(h.from) }}>{h.at}</Text>)}</View></View>
        {shown.map((c) => (
          <View key={c.id} className={cn("min-w-0 flex-1", !wide && "pt-2")}>
            {wide && <View className="mb-2 h-13 flex-row items-center gap-2"><PersonSpot {...c} size={32} /><Text role="heading" numberOfLines={1} className="shrink font-semibold">{c.name}</Text></View>}
            <View role="list" aria-label={`Visits of ${c.name}`} style={{ height: tall }}>
              {hours.map((h) => <View key={h.at} aria-hidden className="absolute inset-x-0 border-t border-border" style={{ top: y(h.from) }} />)}
              {at >= 0 && y(at) <= tall && <View aria-hidden className="absolute right-0 -left-2 h-0.5 bg-destructive" style={{ top: y(at) }}><View className="absolute -top-1 -left-0.5 size-2.5 rounded-full bg-destructive" /></View>}
              {placeVisits(visits.filter((v) => v.column === c.id), start, end).map(({ visit: v, from, minutes, lane, lanes }) => {
                const px = y(minutes) - 4, look = cn("absolute flex-row items-center gap-2.5 overflow-hidden px-3", px < 30 ? "rounded-xl" : "rounded-[18px]", v.blocked ? "border border-dashed border-border-strong bg-background" : box(v.state === "done" || v.state === "cancelled" ? "none" : v.hue)), place = { top: y(from) + 2, height: Math.max(20, px), left: `${(lane / lanes) * 100}%` as const, width: `${100 / lanes - (lane < lanes - 1 ? 1 : 0)}%` as const }
                const body = <>{v.picture && px >= 52 && lanes === 1 && <PersonSpot name={v.name} picture={v.picture} size={34} />}<View className="min-w-0 flex-1"><Text numberOfLines={1} className={cn("text-[15px]/5 font-semibold", v.blocked && "text-center text-muted-foreground", v.state === "cancelled" && "line-through")}>{v.name}</Text>{px >= 40 && <Text numberOfLines={1} className={cn("text-[13px]/4.5", v.blocked && "text-center text-muted-foreground")}>{scheduleLine(v)}</Text>}</View></>
                return onOpen && !v.blocked ? <Pressable key={v.id} role="button" aria-label={scheduleWords(v)} onPress={() => onOpen(v)} style={place} className={cn(look, "active:opacity-80")}>{body}</Pressable> : <View key={v.id} accessible aria-label={scheduleWords(v)} style={place} className={look}>{body}</View>
              })}
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}

export { Schedule, type ScheduleProps }
