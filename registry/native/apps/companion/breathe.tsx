import * as React from "react"
import { ScrollView, View } from "react-native"

import { PauseIcon, PlayIcon } from "../../../shared/app-icons"
import { Glide, useTick } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppTitle, Choices, Stage } from "../parts"
import { Friend } from "./friend"

type CompanionBreatheScreenProps = Insets & { friend: string; minutes?: number[]; /** Seconds to breathe in and out. */ breath?: readonly [inwards: number, out: number]; onDone?: (minutes: number) => void; onBack?: () => void }
const RINGS = [[330, "bg-violet-soft"], [262, "bg-violet-mid"], [196, "bg-card"]] as const

/** Breathing with a longer out than in. The rings show the pace, and the words say it, so it works without the movement. */
function CompanionBreatheScreen({ friend, minutes = [1, 3, 5], breath = [4, 6], onDone, onBack, top = 0, bottom = 0 }: CompanionBreatheScreenProps) {
  const [long, setLong] = React.useState(minutes[0]), [at, setAt] = React.useState(-1), [running, setRunning] = React.useState(false), total = long * 60, begun = running || at >= 0, over = at >= total, left = total - Math.max(0, at), inwards = Math.max(0, at) % (breath[0] + breath[1]) < breath[0], up = running && !over && inwards
  const size = !begun || over ? 0.82 : up ? 1.06 : 0.7, ms = !begun ? 800 : (up ? breath[0] : breath[1]) * 1000
  useTick(() => { setAt(at + 1); if (at + 1 >= total) { setRunning(false); onDone?.(long) } }, running)
  return (
    <View className="flex-1 bg-violet-surface">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow justify-between px-5" contentContainerStyle={{ paddingTop: top + 5, paddingBottom: Math.max(16, bottom) }}>
        <View>
          <AppTitle hue="violet" title={`Breathe with ${friend}`} subtitle={`Breathe in for ${breath[0]}, out for ${breath[1]}`} onBack={onBack} />
          <Stage height={418}>
            {RINGS.map(([w, color], i) => <Glide key={w} aria-hidden ms={ms} curve="ease-in-out" className={`absolute rounded-full ${color}`} style={{ width: w, height: w, left: 175 - w / 2, top: 252 - w / 2, transform: [{ scale: [size, size * 0.98, size * 0.96 + 0.03][i] }] }} />)}
            <Glide ms={ms} curve="ease-in-out" className="absolute top-49 left-27.75" style={{ transform: [{ scale: !begun || over ? 1 : up ? 1.1 : 0.95 }] }}><Friend width={128} leaves={2} asleep /></Glide>
          </Stage>
        </View>
        <View className="gap-4.5">
          <View><Text aria-live="polite" className="text-center text-4xl/10.5 font-bold tracking-[-1.1px]">{over ? "Well done" : !begun ? "Ready when you are" : !running ? "Paused" : inwards ? "Breathe in" : "Breathe out"}</Text><Text className="mt-0.5 text-center font-semibold text-violet-foreground tabular-nums">{over ? "Take a moment before you get up" : !begun ? "Get comfortable first" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`}</Text></View>
          <Choices aria-label="How long" className="gap-2" options={minutes.map((m) => ({ value: m, label: `${m} min` }))} value={long} onValueChange={(m) => { setLong(m); setAt(-1); setRunning(false) }} itemClassName="h-12" textClassName="text-base/5.5" />
          <Button size="lg" onPress={() => { if (!running && (over || at < 0)) setAt(0); setRunning(!running) }}><Icon icon={running ? PauseIcon : PlayIcon} size={20} strokeWidth={2} color="primaryForeground" />{running ? "Pause" : over ? "Again" : begun ? "Carry on" : "Start"}</Button>
          <Text className="text-center text-sm/5 text-muted-foreground">Feeling dizzy? Stop and breathe your normal way.</Text>
        </View>
      </ScrollView>
    </View>
  )
}

export { CompanionBreatheScreen, type CompanionBreatheScreenProps }
