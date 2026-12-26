import * as React from "react"
import { Pressable, View } from "react-native"

import { ChevronLeftIcon, ChevronRightIcon, EditIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter, Glide, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, HUES, Panel, RoundButton, type Hue } from "../parts"

export type CalendarDay = {
  kind?: "period" | "fertile"
  /** What the person logged. A day with any of these gets a dot. */
  logged?: { label: string; hue: Hue }[]
  note?: string
}
type CycleCalendarScreenProps = Insets & {
  /** Such as 2026-12. */
  month: string
  today: string
  /** By date, such as 2026-12-18. */
  days: Record<string, CalendarDay>
  /** The first day of each cycle, oldest first. */
  starts: string[]
  onMonthChange?: (by: -1 | 1) => void
  onLog: (date: string) => void
  bar?: React.ReactNode
}
const DAY = 86400000, at = (date: string) => Date.parse(`${date}T00:00:00Z`), iso = (t: number) => new Date(t).toISOString().slice(0, 10), say = (t: number, how: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString("en-GB", { timeZone: "UTC", ...how })

/** A month of cycle days. Solid means logged, dashed means we only estimate it. Tap a day to read or change it. */
function CycleCalendarScreen({ month, today, days, starts, onMonthChange, onLog, bar, ...edges }: CycleCalendarScreenProps) {
  const { on } = useEntrance(), [picked, setPicked] = React.useState(today), first = at(`${month}-01`), from = first - ((new Date(first).getUTCDay() + 6) % 7) * DAY, lastDay = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate()
  const cells = Array.from({ length: Math.ceil(((first - from) / DAY + lastDay) / 7) * 7 }, (_, i) => iso(from + i * DAY)), kind = (d?: string) => (d ? days[d]?.kind : undefined)
  const bands = cells.flatMap((d, i) => { const k = kind(d); if (!k || (i % 7 && kind(cells[i - 1]) === k)) return []; let n = 1; while ((i + n) % 7 && kind(cells[i + n]) === k) n++; return [{ i, n, k, opens: kind(iso(at(d) - DAY)) !== k, closes: kind(cells[i + n]) !== k }] })
  const day = days[picked], start = starts.filter((s) => s <= picked).at(-1), guess = day?.kind === "fertile", logged = day?.logged ?? []
  return (
    <AppScreen {...edges} hue="rose" className="gap-3.5" title={say(first, { month: "long", year: "numeric" })} aside={onMonthChange && <View className="flex-row gap-2"><RoundButton icon={ChevronLeftIcon} label="Month before" onPress={() => onMonthChange(-1)} /><RoundButton icon={ChevronRightIcon} label="Month after" onPress={() => onMonthChange(1)} /></View>} bar={bar} hero={<>
      <View aria-hidden className="mt-3 flex-row">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <Text key={d} className="flex-1 text-center text-[13px]/4.5 font-semibold text-rose-foreground">{d}</Text>)}</View>
      <View className="mt-1" style={{ height: (cells.length / 7) * 50 }}>
        {bands.map((b, i) => <Glide key={b.i} delay={100 + i * 325} className={cn("absolute h-11", b.k === "period" ? "bg-rose-soft" : "border-2 border-dashed border-teal bg-teal-surface", b.opens && "rounded-l-[22px]", b.closes && "rounded-r-[22px]")} style={{ left: `${((b.i % 7) / 7) * 100}%`, top: Math.floor(b.i / 7) * 50 + 3, width: on ? `${(b.n / 7) * 100}%` : "0%" }} />)}
        {cells.map((d, i) => { const now = d === picked, k = kind(d), n = Number(d.slice(8)), dot = !!days[d]?.logged?.length; return (
          <Pressable key={d} role="button" aria-pressed={now} aria-label={`${say(at(d), { day: "numeric", month: "long" })}${k === "period" ? ", period" : k ? ", fertile days, estimated" : ""}`} onPress={() => setPicked(d)} className="absolute h-12.5 items-center justify-center" style={{ left: `${((i % 7) / 7) * 100}%`, top: Math.floor(i / 7) * 50, width: `${100 / 7}%` }}>
            <Glide ms={250} className={cn("size-11 items-center justify-center rounded-full", now && "bg-foreground")}><Text className={cn("leading-4.5 tabular-nums", d === today || k ? "font-bold" : "font-medium", now ? "text-background" : !d.startsWith(month) && "text-muted-foreground")}>{n}</Text>{dot && <View className={cn("size-1.25 rounded-full", now ? "bg-background" : "bg-foreground")} />}</Glide>
          </Pressable>) })}
      </View>
    </>}>
      <View className="flex-row flex-wrap justify-center gap-3.5"><Key label="Period"><View className="h-3.5 w-6 rounded-full bg-rose-soft" /></Key><Key label="Fertile, estimated"><View className="h-3.5 w-6 rounded-full border-2 border-dashed border-teal bg-teal-surface" /></Key><Key label="Logged"><View className="size-1.25 rounded-full bg-foreground" /></Key></View>
      <Panel aria-live="polite" className="gap-3 p-4">
        <View className="flex-row items-baseline justify-between"><Text role="heading" aria-level={2} className="text-xl/6.5 font-bold">{picked === today ? "Today" : say(at(picked), { weekday: "long", day: "numeric", month: "long" })}</Text>{start && <Text className="text-sm/5 text-muted-foreground">Day {Math.round((at(picked) - at(start)) / DAY) + 1}</Text>}</View>
        <View key={picked} className="flex-row flex-wrap gap-2">{guess ? <Chip label="Fertile days, estimated" hue="teal" /> : logged.length ? logged.map((l) => <Chip key={l.label} {...l} />) : <Chip label="Nothing logged" />}</View>
        <Text className="text-sm/5 text-muted-foreground">{day?.note ?? (guess ? "Based on your last cycles. The real days can be earlier or later." : "Tap Log to add how you felt.")}</Text>
      </Panel>
      <Button size="lg" onPress={() => onLog(picked > today ? today : picked)}><Icon icon={EditIcon} size={20} strokeWidth={2} color="primaryForeground" />{picked > today ? "Log today instead" : logged.length ? "Change this day" : "Log this day"}</Button>
      <Text className="px-2.5 text-center text-[13px]/4.5 text-muted-foreground">Estimates are a guide only. Do not use them to prevent pregnancy.</Text>
    </AppScreen>
  )
}

function Key({ label, children }: { label: string; children: React.ReactNode }) {
  return <View className="flex-row items-center gap-1.75">{children}<Text className="text-sm/5">{label}</Text></View>
}
function Chip({ label, hue }: { label: string; hue?: Hue }) {
  return <Enter how="pop" className={cn("h-8.5 justify-center rounded-full px-3.5", hue ? HUES[hue].surface : "bg-status-draft-surface")}><Text className={cn("text-sm/4.5 font-semibold", hue ? HUES[hue].text : "text-status-draft")}>{label}</Text></Enter>
}

export { CycleCalendarScreen, type CycleCalendarScreenProps }
