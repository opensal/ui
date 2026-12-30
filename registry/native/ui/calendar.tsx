import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { addMonths, decades, formatLong, formatMonth, monthDays, monthNames, monthOf, today as todayHere, weekdayNames, type PlainDate } from "../../shared/dates"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"
import { Text } from "./text"

type CalendarProps = {
  value?: PlainDate | null
  onValueChange?: (date: PlainDate) => void
  /** With `value`, marks a range that starts there. */
  to?: PlainDate | null
  defaultMonth?: string
  min?: PlainDate
  max?: PlainDate
  isDisabled?: (date: PlainDate) => boolean
  /** Days with something on them, and what it is. */
  marks?: Record<PlainDate, string>
  today?: PlainDate
  firstDay?: number
  /** The month's name opens the years, for a date far from today. */
  jump?: boolean
  /** With `jump`: open on the years, and choose year, month and then day. */
  yearFirst?: boolean
  className?: string
}

/** One choice of a row. It takes its share of the width. */
function Choice({ label, name, on, off, onPress }: { label: string; name?: string; on: boolean; off?: boolean; onPress: () => void }) {
  return <Pressable role="button" aria-label={name ?? label} aria-selected={on} accessibilityState={{ selected: on, disabled: off }} disabled={off} onPress={onPress} className={cn("h-11 flex-1 items-center justify-center rounded-control bg-muted active:bg-accent", usePill() && "rounded-full", on && "bg-primary active:bg-primary", off && "bg-transparent")}><Text className={cn("font-medium", on && "font-semibold text-primary-foreground", off && "text-input")}>{label}</Text></Pressable>
}
const rows = <T,>(list: T[], size: number): (T | null)[][] => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => Array.from({ length: size }, (_, k) => list[i * size + k] ?? null))

function Calendar({ value, onValueChange, to, defaultMonth, min, max, isDisabled, marks = {}, today = todayHere(), firstDay = 1, jump, yearFirst, className }: CalendarProps) {
  const [view, setView] = React.useState<"day" | "month" | "year">(jump && yearFirst && !value ? "year" : "day"), pane = React.useRef<React.ComponentRef<typeof ScrollView>>(null)
  const pill = usePill(), [month, setMonth] = React.useState(defaultMonth ?? monthOf(value ?? today)), days = monthDays(month, firstDay), ranged = !!value && !!to && to > value
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => Array.from({ length: 7 }, (_, d) => days[i * 7 + d] ?? null))
  const year = +month.slice(0, 4), from = +(min ?? `${+today.slice(0, 4) - 100}`).slice(0, 4), until = +(max ?? `${+today.slice(0, 4) + 50}`).slice(0, 4)
  if (view === "year") {
    const near = value ? +value.slice(0, 4) : yearFirst ? Math.max(from, until - 40) : year, start = Math.floor(near / 10)
    return (
      <View className={className}>
        <Text role="heading" className="h-10 px-1 leading-10 font-semibold">Choose the year</Text>
        <ScrollView ref={pane} style={{ maxHeight: 320 }} contentContainerStyle={{ gap: 12, paddingBottom: 8 }}>
          {decades(from, until).map((d) => <View key={d.name} onLayout={+d.name.slice(0, 3) === start ? (e) => pane.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 90), animated: false }) : undefined} className="gap-1"><Text aria-hidden className="text-[13px]/5 text-muted-foreground">{d.name}</Text>{rows(d.years, 5).map((r, i) => <View key={i} className="flex-row gap-1">{r.map((y, k) => (y === null ? <View key={k} className="flex-1" /> : <Choice key={k} label={String(y)} on={!!value && y === +value.slice(0, 4)} onPress={() => { setMonth(`${y}-${month.slice(5)}`); setView("month") }} />))}</View>)}</View>)}
        </ScrollView>
      </View>
    )
  }
  if (view === "month") {
    const months = monthNames().map((name, i) => ({ name, id: `${year}-${String(i + 1).padStart(2, "0")}` }))
    return (
      <View className={cn("gap-2", className)}>
        <View className="flex-row items-center gap-1"><Button variant="ghost" size="icon" className="size-10" hitSlop={2} aria-label="Back to the years" onPress={() => setView("year")}><Icon icon={ChevronLeftIcon} /></Button><Text role="heading" className="font-semibold">{`Choose the month in ${year}`}</Text></View>
        {rows(months, 3).map((r, i) => <View key={i} className="flex-row gap-1.5">{r.map((m) => m && <Choice key={m.id} label={m.name.slice(0, 3)} name={`${m.name} ${year}`} on={!!value && monthOf(value) === m.id} off={(!!min && m.id < monthOf(min)) || (!!max && m.id > monthOf(max))} onPress={() => { setMonth(m.id); setView("day") }} />)}</View>)}
      </View>
    )
  }
  return (
    <View className={className}>
      <View className="flex-row items-center justify-between">
        <Button variant="ghost" size="icon" className="size-10" hitSlop={2} aria-label="Previous month" disabled={!!min && month <= monthOf(min)} onPress={() => setMonth(addMonths(month, -1))}><Icon icon={ChevronLeftIcon} /></Button>
        {jump ? <Pressable role="button" aria-label={`${formatMonth(month)}, choose a year`} hitSlop={4} onPress={() => setView("year")} className="h-10 flex-row items-center gap-1 rounded-full px-3 active:bg-muted"><Text className="font-semibold">{formatMonth(month)}</Text><Icon icon={ChevronDownIcon} size={16} /></Pressable> : <Text accessibilityLiveRegion="polite" className="font-semibold">{formatMonth(month)}</Text>}
        <Button variant="ghost" size="icon" className="size-10" hitSlop={2} aria-label="Next month" disabled={!!max && month >= monthOf(max)} onPress={() => setMonth(addMonths(month, 1))}><Icon icon={ChevronRightIcon} /></Button>
      </View>
      <View aria-hidden className="flex-row">{weekdayNames(firstDay).map((w) => <Text key={w.long} className="flex-1 text-center text-[13px]/7 text-muted-foreground">{w.short}</Text>)}</View>
      <View className="gap-0.5">
        {weeks.map((week, i) => (
          <View key={i} className="flex-row">
            {week.map((d, j) => {
              if (!d) return <View key={j} className={cn("h-11 flex-1", pill && "mx-auto max-w-11")} />
              const on = d === value || (!!to && d === to), off = (!!min && d < min) || (!!max && d > max) || !!isDisabled?.(d), now = d === today, mark = marks[d], inside = ranged && d > value && d < to
              return (
                <Pressable key={j} role="button" aria-label={formatLong(d) + (now ? ", today" : "") + (mark ? `, ${mark}` : "")} aria-selected={on} accessibilityState={{ selected: on, disabled: off }} disabled={off} onPress={() => onValueChange?.(d)} className={cn("h-11 flex-1 items-center justify-center rounded-control", pill && "mx-auto max-w-11 rounded-full", now && !on && "border border-ring", inside && "max-w-none rounded-none bg-accent", on && "bg-primary", ranged && d === value && "max-w-none rounded-r-none", ranged && d === to && "max-w-none rounded-l-none")}>
                  <Text className={cn("font-medium", now && "font-semibold text-accent-foreground", on && "font-semibold text-primary-foreground", off && "text-input")}>{Number(d.slice(8))}</Text>
                  {mark && <View className={cn("absolute bottom-1.25 size-1.25 rounded-full bg-foreground", now && "bg-accent-foreground", on && "bg-primary-foreground")} />}
                </Pressable>
              )
            })}
          </View>
        ))}
      </View>
    </View>
  )
}

export { Calendar, type CalendarProps }
