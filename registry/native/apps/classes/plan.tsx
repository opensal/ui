import * as React from "react"
import { Pressable, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import type { Move } from "../../../shared/art/moves"
import { trace } from "../../../shared/trace"
import { PlayIcon } from "../../../shared/app-icons"
import { ShareIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Figure } from "../../motion/figure"
import { Line } from "../../motion/line"
import { Enter, Loop, useEntrance } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Heading, Panel, RoundButton, Stage, Tick } from "../parts"

const SPOTS = [[56, 40], [150, 28], [246, 40], [316, 86], [258, 136], [166, 132], [74, 142], [40, 196], [112, 236]] as const
const WAY = "M56 40C100 20 110 24 150 28S216 34 246 40S326 48 316 86S290 136 258 136S200 126 166 132S104 132 74 142S30 164 40 196S72 236 112 236"
/** How far along the way each spot is. */
const reach = (i: number) => { const { at } = trace(WAY); let best = 0, near = Infinity; for (let p = 0; p <= 200; p++) { const q = at(p / 200), far = Math.hypot(q.x - SPOTS[i][0], q.y - SPOTS[i][1]); if (far < near) { near = far; best = p / 200 } } return best }
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
type ClassesPlanScreenProps = Insets & {
  title: string
  subtitle: string
  /** Classes done. The path has room for nine, so show a longer plan nine at a time. */
  done: number
  total?: number
  today: { title: string; detail: string; move: Move }
  /** Weekdays from Sunday, 0 to 6. */
  days: number[]
  onDaysChange: (days: number[]) => void
  onStart: () => void
  onShare?: () => void
  bar?: React.ReactNode
}

/** A plan as a path you walk down. A missed day costs nothing: the next class waits. */
function ClassesPlanScreen({ title, subtitle, done, total = 9, today, days, onDaysChange, onStart, onShare, bar, ...edges }: ClassesPlanScreenProps) {
  const theme = useTheme(), { on, count } = useEntrance(), spots = SPOTS.slice(0, total)
  return (
    <AppScreen {...edges} hue="violet" title={title} subtitle={subtitle} aside={onShare && <RoundButton icon={ShareIcon} label="Share" onPress={onShare} />} bar={bar} hero={
      <Stage height={262} className="mt-3">
        <View role="img" aria-label={`${total} classes. ${done} done`} className="absolute inset-0">
          <Svg width={350} height={262} style={{ position: "absolute" }}><Path d={WAY} fill="none" stroke={theme.violetSoft} strokeWidth={12} strokeLinecap="round" /><Line d={WAY} color="violet" width={12} part={on ? reach(Math.min(done, total - 1)) : 0} /></Svg>
          {spots.map(([x, y], i) => { const now = i === done; return <React.Fragment key={i}>{now && <Loop name="halo" className="absolute size-13 rounded-full bg-violet" style={{ left: x - 26, top: y - 26 }} />}<Enter how="pop" delay={i * 110} className={cn("absolute items-center justify-center rounded-full", now ? "size-13" : "size-10", i <= done ? "bg-violet-solid" : "border-2 border-dashed border-violet bg-card")} style={{ left: x - (now ? 26 : 20), top: y - (now ? 26 : 20) }}>{i < done ? <Tick size={17} /> : now ? <Icon icon={PlayIcon} size={22} strokeWidth={2} color="primaryForeground" /> : <Text className="font-bold text-violet-foreground">{i + 1}</Text>}</Enter></React.Fragment> })}
        </View>
        <View className="absolute right-0 bottom-1.5 items-end"><Text className="mb-1.5 text-[40px]/10.5 font-bold tracking-[-1.4px] tabular-nums">{count(done)}<Text className="text-xl/6 font-bold tracking-[0px]">{` of ${total}`}</Text></Text><Text className="text-sm/5.5 font-semibold text-violet-foreground">classes done</Text></View>
      </Stage>
    }>
      <Enter><Pressable role="button" aria-label={`Start ${today.title}. ${today.detail}`} onPress={onStart} className="flex-row items-center gap-3 rounded-[24px] border border-border bg-card py-2.5 pr-3.5 pl-2.5 active:opacity-80"><View className="h-19 w-21 items-center justify-end overflow-hidden rounded-[18px] bg-violet-surface"><Figure move={today.move} at={0.95} width={84} room={[200, 170]} feet={[96, 162]} skin="skin3" top="violet" /></View><View className="min-w-0 flex-1"><Text className="text-sm/5.5 font-semibold text-violet-foreground">Today</Text><Text className="text-xl/6.5 font-semibold">{today.title}</Text><Text className="text-sm/5.5 text-muted-foreground">{today.detail}</Text></View><View className="size-12 items-center justify-center rounded-full bg-primary"><Icon icon={PlayIcon} size={22} strokeWidth={2} color="primaryForeground" /></View></Pressable></Enter>
      <Panel className="px-3.5 pt-3.5 pb-4"><View className="mx-0.5 mb-2.5 flex-row items-baseline justify-between"><Heading>Days that suit you</Heading><Text className="text-sm/5 text-muted-foreground">{days.length} {days.length === 1 ? "day" : "days"} a week</Text></View><View role="group" aria-label="Days that suit you" className="flex-row justify-between gap-0.5">{DAYS.map((d, i) => { const now = days.includes(i); return <Pressable key={d} role="checkbox" aria-checked={now} aria-label={d} onPress={() => onDaysChange(now ? days.filter((x) => x !== i) : [...days, i].sort())} className={cn("h-11 max-w-11 flex-1 items-center justify-center rounded-full active:opacity-70", now ? "bg-violet-solid" : "bg-violet-surface")}><Text className={cn("font-bold", now ? "text-primary-foreground" : "text-violet-foreground")}>{d[0]}</Text></Pressable> })}</View></Panel>
      <Text className="px-3 text-center text-sm/5 text-muted-foreground">Missed a day? Nothing is lost. The next class waits for you.</Text>
    </AppScreen>
  )
}

export { ClassesPlanScreen, type ClassesPlanScreenProps }
