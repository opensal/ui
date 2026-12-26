import * as React from "react"
import { Pressable, View } from "react-native"
import { Circle, Svg } from "react-native-svg"

import type { Move } from "../../../shared/art/moves"
import { MinusIcon } from "../../../shared/app-icons"
import { CheckIcon, InfoIcon, PlusIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Figure } from "../../motion/figure"
import { Line } from "../../motion/line"
import { Enter, Glide, useTick } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, RoundButton, Stage } from "../parts"

type GymSetScreenProps = Insets & {
  name: string
  move: Move
  sets: number
  defaultSet?: number
  defaultWeight: number
  weightUnit?: string
  defaultReps: number
  /** Seconds to rest between sets. */
  rest?: number
  tip: string
  next?: string
  onSet: (set: number, weight: number, reps: number) => void
  /** All sets are done. */
  onDone: () => void
  onNext?: () => void
  onBack?: () => void
}
const RING = "M100 14A86 86 0 1 1 99.99 14"

/** One exercise at a time, with a rest between sets that you can skip or make longer. */
function GymSetScreen({ name, move, sets, defaultSet = 1, defaultWeight, weightUnit = "kg in each hand", defaultReps, rest = 60, tip, next, onSet, onDone, onNext, onBack, ...edges }: GymSetScreenProps) {
  const theme = useTheme(), [set, setSet] = React.useState(defaultSet), [weight, setWeight] = React.useState(defaultWeight), [reps, setReps] = React.useState(defaultReps), [left, setLeft] = React.useState(0), [whole, setWhole] = React.useState(rest)
  const resting = left > 0, all = set > sets, where = all ? `All ${sets} sets done` : `Set ${set} of ${sets}`
  useTick(() => setLeft((s) => Math.max(0, s - 1)), resting)
  const press = () => { if (all) return onDone(); if (resting) return setLeft(0); onSet(set, weight, reps); setSet(set + 1); if (set < sets) { setLeft(rest); setWhole(rest) } }
  return (
    <AppScreen {...edges} hue="coral" title={name} subtitle={where} onBack={onBack} hero={
      <Stage height={250} className="mt-1 -mb-4.5">
        <Glide className="absolute inset-0 items-center justify-end" style={{ opacity: resting ? 0 : 1 }}><Figure move={move} width={224} top="coralSolid" seconds={3} weight={3} paused={resting} /></Glide>
        {resting && <Enter how="pop" className="absolute top-3.5 left-18.75"><Pressable role="button" aria-label={`Resting, ${left} seconds left. Tap for 15 more seconds`} onPress={() => { setLeft(left + 15); setWhole(Math.max(whole, left + 15)) }} className="size-50 items-center justify-center rounded-full bg-card active:opacity-80">
          <Svg width={200} height={200} aria-hidden style={{ position: "absolute" }}><Circle cx={100} cy={100} r={86} fill="none" stroke={theme.coralSoft} strokeWidth={14} /><Line d={RING} color="coral" width={14} part={left / whole} ms={1000} steady /></Svg>
          <Text role="timer" className="text-[62px]/16 font-bold tracking-[-2px] tabular-nums">{left}</Text><Text className="text-sm/5 font-semibold text-coral-foreground">rest, tap for 15 more</Text>
        </Pressable></Enter>}
      </Stage>
    } footer={<><Button size="lg" onPress={press}>{all && <Icon icon={CheckIcon} size={22} strokeWidth={2.4} color="primaryForeground" />}{all ? "Move done" : resting ? "Skip the rest" : "Set done"}</Button>{next && onNext && <Button size="lg" variant="secondary" onPress={onNext}>{`Next: ${next}`}</Button>}</>}>
      <View role="img" aria-label={where} className="flex-row gap-1.5">{Array.from({ length: sets }, (_, i) => <Glide key={i} className={cn("h-3 flex-1 rounded-full", i < set - 1 ? "bg-coral" : i === set - 1 && !resting ? "bg-coral-soft" : "bg-muted")} />)}</View>
      <View className="flex-row gap-2.5"><Counter name="Weight" detail={weightUnit} value={weight} onChange={(n) => setWeight(Math.max(1, n))} /><Counter name="Reps" detail="times" value={reps} onChange={(n) => setReps(Math.max(1, n))} /></View>
      <Enter className="flex-row items-center gap-3 rounded-[24px] bg-coral-surface px-4 py-3.5"><Icon icon={InfoIcon} size={22} color="coralForeground" /><Text className="min-w-0 flex-1 text-sm/5">{tip}</Text></Enter>
    </AppScreen>
  )
}

function Counter({ name, detail, value, onChange }: { name: string; detail: string; value: number; onChange: (value: number) => void }) {
  return (
    <View className="min-w-0 flex-1 items-center gap-0.5 rounded-[24px] border border-border bg-card px-2 py-2.5"><Text className="text-sm/5 font-semibold text-muted-foreground">{name}</Text>
      <View className="w-full flex-row items-center justify-between"><RoundButton icon={MinusIcon} size={20} strokeWidth={2} label={`Less ${name.toLowerCase()}`} onPress={() => onChange(value - 1)} className="bg-muted" /><Text aria-live="polite" className="text-4xl/11 font-bold tracking-[-1px] tabular-nums">{value}</Text><RoundButton icon={PlusIcon} size={20} strokeWidth={2} label={`More ${name.toLowerCase()}`} onPress={() => onChange(value + 1)} className="bg-muted" /></View>
      <Text className="text-[13px]/4.5 text-muted-foreground">{detail}</Text></View>
  )
}

export { GymSetScreen, type GymSetScreenProps }
