import * as React from "react"
import { View } from "react-native"

import { daySays, dayTotal, periodTotal, type NumbersPeriod } from "../../shared/main/home"
import { cn } from "../lib/utils"
import { Glide } from "../motion/motion"
import { Button } from "../ui/button"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"
import { BigNumber, Frame, HUES, type Hue, type Insets } from "./parts"

type HomeNumbersScreenProps = Insets & {
  title: string
  periods: NumbersPeriod[]
  /** One thing worth doing about these numbers, worked out by your own rules. */
  advice?: { title: string; text: string; action: string; onAction: () => void }
  /** The app's tab bar. */
  bar?: React.ReactNode
}
const TALL = 108, PARTS = [["missed", "bg-amber"], ["video", "bg-violet"], ["inPerson", "bg-primary"]] as const
const Key = ({ className, children }: { className: string; children: string }) => <View className="flex-row items-center gap-1.5"><View className={cn("size-3 rounded-[4px]", className)} /><Text className="text-[13px]/5.5 text-muted-foreground">{children}</Text></View>

/** How the clinic is doing, on a phone: counts with no names. */
function HomeNumbersScreen({ top = 0, title, periods, advice, bar }: HomeNumbersScreenProps) {
  const [id, setId] = React.useState(periods[0].id), p = periods.find((x) => x.id === id) ?? periods[0], busiest = Math.max(1, ...p.days.map(dayTotal)), most = busiest + Math.ceil(busiest / 40)
  const tiles: [Hue, React.ReactNode, string, string][] = [["amber", p.missed.count, "visits", "Did not come"], ["teal", p.wait.minutes, "min", "Average wait"], ["blue", p.money.paid, "", "Money in"], ["green", `${p.forms.outOfTen} in 10`, "", "Forms on time"]]
  return (
    <Frame foot={bar} contentClassName="pt-0 pb-2">
      <View style={{ height: top - 3 }} />
      <Text role="heading" className="text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</Text>
      {periods.length > 1 && <Segmented aria-label="Period" value={p.id} onValueChange={setId} options={periods.map((x) => ({ value: x.id, label: x.label }))} />}
      <View className="rounded-[24px] border border-border bg-card px-4.5 pt-4 pb-3.5"><Text role="heading" className="font-semibold">Visits</Text><Text><BigNumber>{periodTotal(p)}</BigNumber>{" "}<Text className="text-muted-foreground">{p.shortNote ?? p.note}</Text></Text>
        <View className="mt-1.5 flex-row items-end gap-1.5">{p.days.map((d) => <View key={d.label} accessible role="img" aria-label={daySays(d)} className="min-w-0 flex-1 items-center gap-2"><Text className="font-semibold tabular-nums">{dayTotal(d)}</Text><View className="w-full max-w-8.5 justify-end gap-0.5" style={{ height: 118 }}>{PARTS.map(([part, bg]) => <Glide key={part} ms={500} className={cn("rounded-[8px]", bg)} style={{ height: Math.round((d[part] / most) * TALL) }} />)}</View><Text className="text-muted-foreground">{d.label}</Text></View>)}</View>
        <View className="mt-2.5 flex-row flex-wrap items-center gap-x-3 gap-y-1"><Key className="bg-primary">In person</Key><Key className="bg-violet">By video</Key><Key className="bg-amber">Did not come</Key></View></View>
      <View className="flex-row flex-wrap gap-2.5">{tiles.map(([hue, value, unit, label]) => <View key={label} className={cn("w-[48.6%] grow rounded-[24px] px-4 py-3", HUES[hue].surface)}><BigNumber unit={unit || undefined} className="text-[28px]/8.5">{value}</BigNumber><Text className={cn("text-[15px]/5.5 font-semibold", HUES[hue].text)}>{label}</Text></View>)}</View>
      {advice && <View className="rounded-[24px] bg-accent px-4.5 py-4"><Text><Text className="font-semibold">{advice.title}</Text>{" "}{advice.text}</Text><Button variant="secondary" onPress={advice.onAction} className="mt-3 h-11 self-start bg-card">{advice.action}</Button></View>}
    </Frame>
  )
}

export { HomeNumbersScreen, type HomeNumbersScreenProps }
