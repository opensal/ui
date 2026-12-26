import * as React from "react"
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native"
import { Path, Rect, Svg } from "react-native-svg"

import { PLATE } from "../../../shared/art/food"
import { MinusIcon, RefreshIcon, SparklesIcon } from "../../../shared/app-icons"
import { ChevronLeftIcon, PlusIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Enter, Loop } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { BigNumber, RoundButton, useSlim } from "../parts"

export type FoodGuess = {
  id: string
  name: string
  /** Energy in `amount`. */
  kcal: number
  amount: number
  unit: string
  /** One press on less or more. */
  step: number
  color: "bg-salmon" | "bg-lemon" | "bg-broccoli-light" | "bg-hair-brown" | "bg-berry" | "bg-grain"
  /** Where its name goes on the photo, in points from the top left of a photo 390 wide. */
  at: readonly [x: number, y: number]
}
type FoodPhotoScreenProps = Insets & {
  /** What the AI thinks it sees. Leave it out while it looks. */
  meal?: { name: string; foods: FoodGuess[] }
  /** The photo itself, 390 wide and 400 high. Without one, a drawn plate stands in. */
  photo?: React.ReactNode
  onBack?: () => void
  onScanAgain: () => void
  onAddFood: () => void
  /** The person has checked it. Save nothing before this. */
  onConfirm: (amounts: Record<string, number>) => void
}
const ten = (n: number) => Math.round(n / 10) * 10

/** An AI guess about a photo of a meal. It says it is a guess, gives a range, and waits for the person to put it right. */
function FoodPhotoScreen({ meal, photo, onBack, onScanAgain, onAddFood, onConfirm, top = 0, bottom = 0 }: FoodPhotoScreenProps) {
  const theme = useTheme(), slim = useSlim() && "pr-4 pl-3", scale = useWindowDimensions().width / 390, [changed, setChanged] = React.useState<Record<string, number>>({}), foods = meal?.foods ?? []
  const amount = (f: FoodGuess) => changed[f.id] ?? f.amount, energy = (f: FoodGuess) => Math.round((f.kcal * amount(f)) / f.amount), sum = foods.reduce((n, f) => n + energy(f), 0), set = (f: FoodGuess, by: number) => setChanged((c) => ({ ...c, [f.id]: Math.max(0, Math.min(f.amount * 3, amount(f) + by)) }))
  return (
    <View className="flex-1 bg-table">
      <View className="absolute h-100 w-97.5" style={{ transform: [{ scale }], transformOrigin: "top left" }}>
        {photo ?? <View role="img" aria-label="A plate of salmon, rice and broccoli">
          <Svg width={390} height={400} style={{ position: "absolute" }}><Path d="M0 90C80 84 300 98 390 88M0 214C120 206 260 222 390 212M0 330C100 336 300 322 390 332" stroke={theme.foreground} strokeOpacity={0.18} strokeWidth={2} fill="none" /></Svg>
          <Picture picture={PLATE} width={300} style={{ position: "absolute", left: 45, top: 100 }} />
          <Svg width={40} height={400} style={{ position: "absolute" }}><Rect x={17} y={136} width={8} height={220} rx={4.5} fill={theme.borderStrong} /><Path d="M10 116v32a11 11 0 0 0 22 0V116M21 116v40" fill="none" stroke={theme.borderStrong} strokeWidth={4} strokeLinecap="round" /></Svg>
        </View>}
        {!meal && <View aria-hidden className="absolute top-24.5 left-10.25 h-76 w-77 overflow-hidden rounded-[32px]"><Loop name="scan" className="h-27.5 border-b-3 border-primary-foreground"><View className="absolute inset-0 bg-primary-foreground opacity-15" /></Loop></View>}
        <Loop name="frame" aria-hidden className="absolute top-24.5 left-10.25"><Svg width={308} height={304} viewBox="0 0 330 310" preserveAspectRatio="none"><Path d="M2 44V34A32 32 0 0 1 34 2h12M284 2h12a32 32 0 0 1 32 32v10M328 266v10a32 32 0 0 1-32 32h-12M46 308H34A32 32 0 0 1 2 276v-10" fill="none" stroke={theme.primaryForeground} strokeWidth={4} strokeLinecap="round" /></Svg></Loop>
        {foods.map((f, i) => <Enter key={f.id} how="pop" delay={100 + i * 150} className="absolute h-8.5 justify-center rounded-full bg-primary-foreground px-3.5" style={{ left: f.at[0], top: f.at[1] }}><Text className="text-sm/5.5 font-bold text-table-ink">{f.name}</Text></Enter>)}
      </View>
      <View className="absolute inset-x-4 flex-row justify-between" style={{ top: top + 3 }}>{onBack ? <RoundButton icon={ChevronLeftIcon} label="Back" onPress={onBack} className="bg-primary-foreground" color="tableInk" /> : <View />}<RoundButton icon={RefreshIcon} label="Scan again" onPress={() => { setChanged({}); onScanAgain() }} className="bg-primary-foreground" color="tableInk" /></View>
      {!meal && <Text role="status" className="absolute inset-x-0 bottom-15 text-center text-lg/6 font-semibold text-primary-foreground">Looking at your plate</Text>}
      {meal && <Enter how="sheet" className="absolute inset-x-0 bottom-0 max-h-[72%] rounded-t-[32px] bg-card pt-4.5" style={{ paddingBottom: Math.max(16, bottom) }}>
        <ScrollView className="shrink grow-0" contentContainerClassName="px-5">
          <View className="h-6.5 flex-row items-center gap-1.5 self-start rounded-full bg-amber-surface px-2.75"><Icon icon={SparklesIcon} size={16} color="amberForeground" /><Text className="text-[13px]/4.5 font-semibold text-amber-foreground">AI estimate, please check</Text></View>
          <View className="mt-2.5 mb-3 flex-row items-end justify-between"><View className="min-w-0 shrink"><Text role="heading" className="text-2xl/7.5 font-bold tracking-[-0.5px]">{meal.name}</Text><Text className="text-sm/5 text-muted-foreground tabular-nums">Likely {ten(sum * 0.85)} to {ten(sum * 1.15)} kcal</Text></View><BigNumber unit="kcal" className="text-[38px]/11 tracking-[-1.2px]">{ten(sum)}</BigNumber></View>
          {foods.map((f) => <View key={f.id} className="min-h-13.25 flex-row items-center gap-2.5 border-t border-border"><View className={cn("size-3 rounded-full", f.color)} /><Text className="min-w-0 flex-1 font-semibold">{f.name}<Text className="text-sm/5 font-normal text-muted-foreground tabular-nums">{` ${energy(f)} kcal`}</Text></Text><Step icon={MinusIcon} label={`Less ${f.name}`} onPress={() => set(f, -f.step)} /><Text aria-live="polite" className="w-15.5 text-center text-sm/5 font-semibold tabular-nums">{amount(f).toLocaleString("en-US", { maximumFractionDigits: 1 })} {f.unit}</Text><Step icon={PlusIcon} label={`More ${f.name}`} onPress={() => set(f, f.step)} /></View>)}
        </ScrollView>
        <View className="mt-3 flex-row gap-2.5 px-5"><Button size="lg" variant="secondary" className={cn("flex-1", slim)} onPress={onAddFood}><Icon icon={PlusIcon} size={20} strokeWidth={2} />Add food</Button><Button size="lg" className="flex-[1.2]" onPress={() => onConfirm(Object.fromEntries(foods.map((f) => [f.id, amount(f)])))}>Looks right</Button></View>
      </Enter>}
    </View>
  )
}

/** The circle is 38 across, and the space you can press is 44. */
function Step({ icon, label, onPress }: { icon: typeof PlusIcon; label: string; onPress: () => void }) {
  return <Pressable role="button" aria-label={label} onPress={onPress} className="-mx-1 size-11 items-center justify-center active:opacity-60"><View className="size-[37.84px] items-center justify-center rounded-full bg-muted"><Icon icon={icon} size={15.48} strokeWidth={2} /></View></Pressable>
}

export { FoodPhotoScreen, type FoodPhotoScreenProps }
