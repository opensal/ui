import * as React from "react"
import { Pressable, useWindowDimensions, View } from "react-native"
import { G, Path, Svg } from "react-native-svg"

import { ShareIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Enter, Glide, useEntrance } from "../../motion/motion"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, BigNumber, Choices, Heading, Panel, RoundButton, Tick } from "../parts"

const MUSCLES = {
  shoulders: ["Shoulders", "M66 38C48 44 42 58 41 76C52 74 62 62 72 42ZM174 38C192 44 198 58 199 76C188 74 178 62 168 42Z"], chest: ["Chest", "M78 48C96 44 112 46 117 52V84C100 92 76 86 70 70ZM162 48C144 44 128 46 123 52V84C140 92 164 86 170 70Z"],
  arms: ["Arms", "M40 84L56 88L48 122L33 118ZM200 84L184 88L192 122L207 118Z"], core: ["Core", "M84 96H117V170H78C80 146 78 120 84 96ZM156 96H123V170H162C160 146 162 120 156 96Z"], legs: ["Legs", "M66 196L114 206L106 290H76ZM174 196L126 206L134 290H164Z"],
} as const
export type Muscle = keyof typeof MUSCLES
const ALL = Object.keys(MUSCLES) as Muscle[], BODY = "M108 2C106 26 84 30 66 36C46 42 40 58 38 80L24 172C22 184 36 188 40 176L60 104C62 128 66 146 64 164C60 186 58 204 60 224L70 330H108L118 214H122L132 330H170L180 224C182 204 180 186 176 164C174 146 178 128 180 104L200 176C204 188 218 184 216 172L202 80C200 58 194 42 174 36C156 30 134 26 132 2Z"
type GymWeekScreenProps = Insets & {
  subtitle: string
  /** Sets this week for each part of the body. */
  sets: Record<Muscle, number>
  days: { day: string; lifted: boolean }[]
  /** A heavier weight to offer. Nothing changes until the person picks. */
  offer?: { name: string; reason: string; now: number; next: number; unit?: string }
  onOffer?: (weight: number) => void
  onShare?: () => void
  bar?: React.ReactNode
}

/** What got stronger this week, on a body and in words. */
function GymWeekScreen({ subtitle, sets, days, offer, onOffer, onShare, bar, ...edges }: GymWeekScreenProps) {
  const theme = useTheme(), { on } = useEntrance(), [look, setLook] = React.useState<Muscle | null>(null), [picked, setPicked] = React.useState<number | null>(null), order = [...ALL].sort((a, b) => sets[b] - sets[a]), most = Math.max(1, sets[order[0]]), unit = offer?.unit ?? "kg", body = Math.min(172, useWindowDimensions().width - 218), tall = (body * 244) / 172
  return (
    <AppScreen {...edges} hue="coral" title="Your week" subtitle={subtitle} aside={onShare && <RoundButton icon={ShareIcon} label="Share" onPress={onShare} />} bar={bar} hero={
      <View className="mt-2 -mb-4.5 flex-row items-center gap-2">
        <View role="img" aria-label={`Muscles you worked this week. ${MUSCLES[order[0]][0]} the most, ${MUSCLES[order[order.length - 1]][0].toLowerCase()} the least`} style={{ width: body, height: tall }}>
          <Svg width={body} height={tall} viewBox="14 0 212 300" style={{ position: "absolute" }}><Path d={BODY} fill={theme.card} /></Svg>
          {ALL.map((m) => <Glide key={m} className="absolute" style={{ opacity: !look || look === m ? 1 : 0.2 }}><Svg width={body} height={tall} viewBox="14 0 212 300"><G stroke={theme.card} strokeWidth={3} strokeLinejoin="round"><Path d={MUSCLES[m][1]} fill={!on ? theme.muted : sets[m] >= 8 ? theme.coralForeground : sets[m] >= 5 ? theme.coral : theme.coralSoft} /></G></Svg></Glide>)}
        </View>
        <View role="group" aria-label="Muscles" className="min-w-0 flex-1 gap-0.5 pb-3.5">{ALL.map((m, i) => <Pressable key={m} role="button" aria-pressed={look === m} aria-label={`${MUSCLES[m][0]}, ${sets[m]} sets`} onPress={() => setLook(look === m ? null : m)} className={cn("min-h-12 justify-center gap-1.25 rounded-[22px] px-3.5 py-1.5 active:opacity-70", look === m && "bg-card")}><View className="flex-row justify-between"><Text className="text-sm/5 font-semibold">{MUSCLES[m][0]}</Text><Text className="text-sm/5 tabular-nums">{sets[m]} sets</Text></View><View aria-hidden className="h-2 overflow-hidden rounded-full bg-coral-soft"><Glide delay={i * 90} className="h-2 rounded-full bg-coral" style={{ width: on ? `${(sets[m] / most) * 100}%` : "0%" }} /></View></Pressable>)}</View>
      </View>
    }>
      <Panel className="px-3 pt-3.5 pb-3"><View className="flex-row items-baseline justify-between px-1 pb-2.5"><Heading>Days you lifted</Heading><Text className="text-sm/5 text-muted-foreground">Rest days help too</Text></View>
        <View role="img" aria-label={days.filter((d) => d.lifted).map((d) => d.day).join(", ")} className="flex-row">{days.map((d, i) => <View key={d.day} className="flex-1 items-center gap-1.5">{d.lifted ? <Enter how="pop" delay={i * 70} className="size-9.5 items-center justify-center rounded-full bg-coral-solid"><Tick size={16} /></Enter> : <View className="size-9.5 rounded-full border-2 border-dashed border-border-strong" />}<Text className="text-[13px]/4.5 font-semibold">{d.day}</Text></View>)}</View></Panel>
      {offer && <Panel className="gap-3 px-4 pt-3.5 pb-4"><View className="flex-row items-center gap-3"><View className="min-w-0 flex-1"><Heading>{offer.name}</Heading><Text className="text-sm/5 text-muted-foreground">{offer.reason}</Text></View><BigNumber unit={unit} className="text-3xl/8.5 tracking-[-0.8px]">{picked ?? offer.now}</BigNumber></View>
        <Choices aria-label="Weight for next time" className="gap-2" options={[{ value: offer.now, label: `Stay at ${offer.now} ${unit}` }, { value: offer.next, label: `Try ${offer.next} ${unit}` }]} value={picked} onValueChange={(w) => { setPicked(w); onOffer?.(w) }} off={["bg-muted", "text-foreground"]} itemClassName="h-12" textClassName="text-base/5.5" />
        <Text role="status" className="text-sm/5 text-muted-foreground">{picked === offer.next ? "Set for next time. You can drop back at any point." : picked === offer.now ? "Staying put is a good choice too." : "Your call. Nothing changes until you pick."}</Text></Panel>}
    </AppScreen>
  )
}

export { GymWeekScreen, type GymWeekScreenProps }
