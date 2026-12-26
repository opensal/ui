import * as React from "react"
import { View } from "react-native"

import { BellIcon, InjectionIcon, LockIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter, Glide, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Choices, Heading, HelpCall, Panel, RoundButton, Tick } from "../parts"

const FEEL = ["Fine", "A bit sick", "Very sick"] as const
export type StomachToday = (typeof FEEL)[number]
const HEARD = { Fine: "Good to hear. We added it to today.", "A bit sick": "We added it to today. Your clinic can see it if you share your progress.", "Very sick": "We added it to today. If you cannot keep fluids down, call your clinic." }
type WeeklyMedicineTodayScreenProps = Insets & {
  date: string
  /** The eight days from the last dose to the next one, such as Wed to Wed, and which of them today is, from 1. */
  days: readonly string[]
  day: number
  lastDose: string
  nextDose: string
  /** The dose exactly as it is on the prescription. This screen can only show it. */
  dose: string
  pens: string
  pensDetail: string
  asked?: boolean
  onAskRefill: (ask: boolean) => void
  onFeel: (feel: StomachToday) => void
  onReminders?: () => void
  onCall: () => void
  bar?: React.ReactNode
}

/** The week between two injections. The dose is the prescriber's, so there is nowhere here to change it. */
function WeeklyMedicineTodayScreen({ date, days, day, lastDose, nextDose, dose, pens, pensDetail, asked = false, onAskRefill, onFeel, onReminders, onCall, bar, ...edges }: WeeklyMedicineTodayScreenProps) {
  const { on, part } = useEntrance(), [feel, setFeel] = React.useState<StomachToday | null>(null), last = days.length - 1, left = last - day + 1
  return (
    <AppScreen {...edges} hue="teal" title="Weekly injection" subtitle={date} aside={onReminders && <RoundButton icon={BellIcon} label="Reminders" onPress={onReminders} />} bar={bar} className="gap-2 pt-3 pb-2" hero={<>
      <View className="mt-2.5 flex-row items-end gap-3"><Text className="text-[84px]/[76px] font-bold tracking-[-4px] tabular-nums">{Math.round(last - (day - 1) * part)}</Text><View className="min-w-0 flex-1 pb-0.5"><Text className="text-xl/6.5 font-semibold">{left === 1 ? "day" : "days"} to your next dose</Text><Text className="text-teal-foreground">{nextDose}</Text></View></View>
      <View role="img" aria-label={`Last dose ${lastDose}. Today is day ${day} of ${last}. Next dose ${nextDose}.`} className="-mx-1 mt-4.5 flex-row items-end">{days.map((d, i) => { const end = i === 0 || i === last; return (
        <View key={i} className="flex-1 items-center gap-1.5">
          <View className={cn("w-[88%] max-w-9 overflow-hidden rounded-full bg-card", end ? "h-20.5" : "h-14", i === last && "border-2 border-dashed border-teal")}>
            <Glide delay={i * 130} className="absolute inset-x-0 bottom-0 rounded-full bg-teal" style={{ height: on ? (i < day - 1 ? "100%" : i === day - 1 ? "55%" : "0%") : "0%" }} />
            {i === 0 && <Enter how="pop" delay={500} className="absolute inset-x-0 bottom-2 items-center"><Tick size={18} /></Enter>}
            {i === last && <View className="absolute inset-x-0 bottom-2 items-center"><Icon icon={InjectionIcon} size={20} color="tealForeground" /></View>}
          </View>
          <Text className={cn("text-[13px]/4.5 text-teal-foreground", i === day - 1 ? "font-bold" : "font-medium")}>{d}</Text>
        </View>) })}</View>
    </>}>
      <Panel className="flex-row items-center gap-3.5 px-4 py-3.5"><View className="size-13 items-center justify-center rounded-full bg-teal-surface"><Icon icon={InjectionIcon} size={26} color="tealForeground" /></View><View className="min-w-0 flex-1"><Text role="heading" aria-level={2} className="text-xl/6.5 font-bold">{dose}</Text><Text className="text-sm/5 text-muted-foreground">As written on your prescription</Text></View><Icon icon={LockIcon} size={20} color="mutedForeground" label="Set by your prescriber" /></Panel>
      <Panel className="p-3.5">
        <Heading className="px-0.5">How is your stomach today?</Heading>
        <Choices aria-label="How is your stomach today?" className="mt-2.5" options={FEEL.map((f) => ({ value: f, label: f }))} value={feel} onValueChange={(f) => { setFeel(f); onFeel(f) }} on={["bg-teal-solid", "text-primary-foreground"]} off={["bg-teal-surface", "text-teal-foreground"]} textClassName="text-[15px]/5.5" />
        {feel && <Enter key={feel}><Text role="status" className="mt-2.5 px-0.5 text-sm/5">{HEARD[feel]}</Text></Enter>}
      </Panel>
      <Panel className="flex-row items-center gap-3 py-2.5 pr-3 pl-4"><View className="min-w-0 flex-1"><Text className="font-semibold">{pens}</Text><Text className="text-sm/5.5 text-muted-foreground">{pensDetail}</Text></View><Button variant="secondary" className="h-11" onPress={() => onAskRefill(!asked)}>{asked && <Enter how="pop"><Tick size={16} color="greenForeground" /></Enter>}{asked ? "Asked" : "Ask for a refill"}</Button></Panel>
      <HelpCall sign="Strong belly pain that will not stop?" action="Call your clinic now." onCall={onCall} />
    </AppScreen>
  )
}

export { WeeklyMedicineTodayScreen, type WeeklyMedicineTodayScreenProps }
