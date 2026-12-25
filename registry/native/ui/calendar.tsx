import * as React from "react"
import { Pressable, View } from "react-native"

import { addMonths, formatLong, formatMonth, monthDays, monthOf, today as todayHere, weekdayNames, type PlainDate } from "../../shared/dates"
import { ChevronLeftIcon, ChevronRightIcon } from "../../shared/icons"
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
  className?: string
}

function Calendar({ value, onValueChange, to, defaultMonth, min, max, isDisabled, marks = {}, today = todayHere(), firstDay = 1, className }: CalendarProps) {
  const pill = usePill(), [month, setMonth] = React.useState(defaultMonth ?? monthOf(value ?? today)), days = monthDays(month, firstDay), ranged = !!value && !!to && to > value
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => Array.from({ length: 7 }, (_, d) => days[i * 7 + d] ?? null))
  return (
    <View className={className}>
      <View className="flex-row items-center justify-between">
        <Button variant="ghost" size="icon" className="size-10" hitSlop={2} aria-label="Previous month" disabled={!!min && month <= monthOf(min)} onPress={() => setMonth(addMonths(month, -1))}><Icon icon={ChevronLeftIcon} /></Button>
        <Text accessibilityLiveRegion="polite" className="font-semibold">{formatMonth(month)}</Text>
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
                <Pressable key={j} role="button" aria-label={formatLong(d) + (now ? ", today" : "") + (mark ? `, ${mark}` : "")} aria-selected={on} accessibilityState={{ selected: on, disabled: off }} disabled={off} onPress={() => onValueChange?.(d)} className={cn("h-11 flex-1 items-center justify-center rounded-control", pill && "mx-auto max-w-11 rounded-full", now && !on && "border border-ring", inside && "max-w-none rounded-none bg-accent", on && "bg-primary shadow-check", on && pill && "shadow-none", ranged && d === value && "max-w-none rounded-r-none", ranged && d === to && "max-w-none rounded-l-none")}>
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
