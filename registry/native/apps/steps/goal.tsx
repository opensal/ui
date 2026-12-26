import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"
import { Svg } from "react-native-svg"

import { TargetIcon } from "../../../shared/app-icons"
import { CloseIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Confetti } from "../../motion/confetti"
import { Line } from "../../motion/line"
import { Enter, useEntrance } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { RoundButton, Stage, Tick } from "../parts"

type StepsGoalScreenProps = Insets & { steps: number; message: string; week: { day: string; met: boolean }[]; onClose: () => void; onDay: () => void; onChangeGoal?: () => void }
const ray = (i: number) => { const a = ((i * 15 + 7.5) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), far = i % 2 ? 148 : 162; return `M${195 + 112 * c} ${262 + 112 * s}L${195 + far * c} ${262 + far * s}` }

/** The goal is reached. Tap the number to celebrate again. */
function StepsGoalScreen({ steps, message, week, onClose, onDay, onChangeGoal, top = 0, bottom = 0 }: StepsGoalScreenProps) {
  const { on, count, replay } = useEntrance(), [burst, setBurst] = React.useState(0)
  return (
    <View className="flex-1 bg-green-solid">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow justify-between" contentContainerStyle={{ paddingTop: Math.max(0, top - 47), paddingBottom: Math.max(16, bottom) }}>
        <Stage width={390} height={420} edge={0}>
          <View className="absolute top-65.5 left-48.75"><Confetti key={burst} colors={["primaryForeground", "sand", "lilac", "petal", "aqua"]} /></View>
          <Svg width={390} height={520} viewBox="0 0 390 520" aria-hidden style={{ position: "absolute" }}>{Array.from({ length: 24 }, (_, i) => <Line key={i} d={ray(i)} color={i % 2 ? "mintSoft" : "primaryForeground"} width={13} ms={800} delay={i * 22} part={on ? 1 : 0} />)}</Svg>
          <Pressable role="button" aria-label={`${steps.toLocaleString("en-US")} steps. Celebrate again`} onPress={() => { setBurst(burst + 1); replay() }} className="absolute top-40.5 left-23.75 size-50 items-center justify-center rounded-full active:opacity-80"><Text className="text-[54px]/[58px] font-bold tracking-[-2px] text-primary-foreground tabular-nums">{count(steps)}</Text><Text className="font-semibold text-primary-foreground">steps</Text></Pressable>
        </Stage>
        <View className="gap-5.5 px-6">
          <Enter><Text role="heading" className="text-center text-[34px]/9.5 font-bold tracking-[-1px] text-primary-foreground">You reached your goal</Text><Text className="mt-2 text-center text-lg/6.25 text-primary-foreground">{message}</Text></Enter>
          <View role="img" aria-label={`Goal met on ${week.filter((d) => d.met).map((d) => d.day).join(", ")}`} className="flex-row justify-between">{week.map((d, i) => <Enter how="pop" delay={i * 60} key={d.day} className="w-10 items-center gap-1.5"><View className={cn("size-9 items-center justify-center rounded-full", d.met ? "bg-primary-foreground" : "border-2 border-mint-soft")}>{d.met && <Tick size={18} color="greenSolid" />}</View><Text className="text-sm/5 font-semibold text-primary-foreground">{d.day}</Text></Enter>)}</View>
          <View className="gap-2.5">
            <Pressable role="button" onPress={onDay} className="h-12.5 items-center justify-center rounded-full bg-primary-foreground active:opacity-80"><Text className="text-base/5 font-semibold text-green-solid">See my day</Text></Pressable>
            {onChangeGoal && <Pressable role="button" onPress={onChangeGoal} className="h-12.5 flex-row items-center justify-center gap-2 rounded-full border-[1.5px] border-mint-soft pr-6 pl-5 active:opacity-80"><Icon icon={TargetIcon} size={20} color="primaryForeground" /><Text className="text-base/5 font-semibold text-primary-foreground">Change my goal</Text></Pressable>}
          </View>
        </View>
      </ScrollView>
      <View className="absolute right-4" style={{ top: top + 7 }}><RoundButton icon={CloseIcon} label="Close" onPress={onClose} className="bg-primary-foreground" color="greenSolid" strokeWidth={2} /></View>
    </View>
  )
}

export { StepsGoalScreen, type StepsGoalScreenProps }
