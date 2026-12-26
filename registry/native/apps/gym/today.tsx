import * as React from "react"
import { Pressable, View } from "react-native"

import type { Move } from "../../../shared/art/moves"
import { AdjustIcon, PlayIcon } from "../../../shared/app-icons"
import { Enter, useEntrance } from "../../motion/motion"
import { Figure } from "../../motion/figure"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Panel, RoundButton, TickMark } from "../parts"

export type Exercise = { id: string; name: string; detail: string; move: Move }
type GymTodayScreenProps = Insets & {
  title: string
  subtitle: string
  exercises: Exercise[]
  done: string[]
  onDone: (done: string[]) => void
  /** About how many minutes are left. */
  minutes: number
  onStart: () => void
  onChange?: () => void
  bar?: React.ReactNode
}
/** A moment of each exercise that shows what it is, small. */
const SMALL: Record<Move, { at: number; width: number; room: readonly [number, number]; feet: readonly [number, number] }> = {
  ...(Object.fromEntries((["squat", "chair", "press", "curl", "fold", "balance"] as const).map((m) => [m, { at: { press: 0.25, curl: 0.8 }[m as "press"] ?? 0.9, width: 52, room: [200, 200], feet: [92, 194] }])) as unknown as Record<Move, (typeof SMALL)[Move]>),
  bridge: { at: 0.9, width: 54, room: [200, 150], feet: [104, 110] },
}

/** Today's workout. The figure shows the first move that is still to do. */
function GymTodayScreen({ title, subtitle, exercises, done, onDone, minutes, onStart, onChange, bar, ...edges }: GymTodayScreenProps) {
  const { count } = useEntrance(), all = done.length === exercises.length
  return (
    <AppScreen {...edges} hue="coral" title={title} subtitle={subtitle} aside={onChange && <RoundButton icon={AdjustIcon} label="Change this workout" onPress={onChange} />} bar={bar} className="gap-2.5 pt-3 pb-2" hero={
      <View className="-mt-3.5 -mb-4.5 flex-row items-end"><View className="min-w-0 flex-1 gap-4 pb-6.5"><Fact n={count(minutes)} name="minutes, about" /><Fact n={count(exercises.length)} name="moves" /></View><Figure move={exercises[0].move} width={216} top="coralSolid" /></View>
    }>
      <Panel how="still" aria-label="Moves" className="overflow-hidden pr-3.5 pl-3"><View className="-mt-px">{exercises.map((x, i) => { const on = done.includes(x.id); return (
        <Enter key={x.id} delay={i * 60}><Pressable role="checkbox" aria-checked={on} aria-label={`${x.name}, ${x.detail}`} onPress={() => onDone(on ? done.filter((d) => d !== x.id) : [...done, x.id])} className="min-h-15.5 flex-row items-center gap-3 border-t border-border py-1 active:opacity-80">
          <View className="size-13 items-center justify-center overflow-hidden rounded-[18px] bg-coral-surface"><Figure move={x.move} {...SMALL[x.move]} top="coralSolid" /></View>
          <View className="min-w-0 flex-1"><Text className="font-semibold">{x.name}</Text><Text className="text-sm/5.5 text-muted-foreground">{x.detail}</Text></View><TickMark on={on} />
        </Pressable></Enter>) })}</View></Panel>
      <Button size="lg" onPress={onStart}><Icon icon={PlayIcon} size={20} strokeWidth={2} color="primaryForeground" />{all ? "Finish" : done.length ? "Carry on" : "Start"}</Button>
    </AppScreen>
  )
}

function Fact({ n, name }: { n: string; name: string }) {
  return <View><Text className="text-3xl/8.5 font-bold tracking-[-0.8px] tabular-nums">{n}</Text><Text className="text-sm/5.5 text-coral-foreground">{name}</Text></View>
}

export { GymTodayScreen, type GymTodayScreenProps }
