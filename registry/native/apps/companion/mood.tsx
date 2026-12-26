import * as React from "react"
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { HILLS } from "../../../shared/art/scenery"
import { ChatIcon, CloudyIcon, DayIcon, RainIcon, StormIcon } from "../../../shared/app-icons"
import { CheckIcon, ChevronRightIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Enter, Glide, Loop } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppTitle, Picks } from "../parts"
import { Friend } from "./friend"

const WEATHER = {
  sunny: { name: "Sunny", icon: DayIcon, on: "bg-amber-solid", off: "bg-amber-surface", ink: "amberForeground", grey: 0 }, cloudy: { name: "Cloudy", icon: CloudyIcon, on: "bg-blue-solid", off: "bg-blue-surface", ink: "blueForeground", grey: 0.25 },
  rainy: { name: "Rainy", icon: RainIcon, on: "bg-teal-solid", off: "bg-teal-surface", ink: "tealForeground", grey: 0.5 }, stormy: { name: "Stormy", icon: StormIcon, on: "bg-violet-solid", off: "bg-violet-surface", ink: "violetForeground", grey: 0.7 },
} as const
export type Weather = keyof typeof WEATHER
type CompanionMoodScreenProps = Insets & {
  friend: string
  about: string[]
  defaultWeather?: Weather
  onSave: (weather: Weather, about: string[]) => void
  /** A person to talk to. It stays on screen whatever the weather is. */
  help: { title: string; detail: string }
  onHelp: () => void
  onBack?: () => void
}

/** How you feel, as weather. No answer is wrong, none is scored, and talking to a person is always on screen. */
function CompanionMoodScreen({ friend, about, defaultWeather = "cloudy", onSave, help, onHelp, onBack, top = 0, bottom = 0 }: CompanionMoodScreenProps) {
  const theme = useTheme(), { width } = useWindowDimensions(), [now, setNow] = React.useState(defaultWeather), [picked, setPicked] = React.useState<string[]>([]), [saved, setSaved] = React.useState(false), wet = now === "rainy" || now === "stormy"
  const says = { sunny: "Lovely. What helped?", cloudy: "So-so days count too.", rainy: `That sounds hard. ${friend} is here.`, stormy: "A stormy day. You do not have to face it alone." }[now]
  return (
    <View className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow">
        <View className="h-78 overflow-hidden rounded-b-[32px]">
          <Picture picture={HILLS} width={width} height={312} fill="bottom" style={{ position: "absolute" }} /><Glide aria-hidden className="absolute inset-0 bg-scene-far" style={{ opacity: WEATHER[now].grey }} />
          <View aria-hidden pointerEvents="none" className="absolute top-0 left-1/2 -ml-48.75 h-full w-97.5">
            {wet && Array.from({ length: 12 }, (_, i) => <Loop key={i} name="rain" delay={-((i * 170) % 1000)} style={{ position: "absolute", left: 11 + i * 33, top: 147 + ((i * 37) % 70) }}><Svg width={12} height={24}><Path d="M9 3l-5 16" stroke={theme.rain} strokeWidth={3.5} strokeLinecap="round" /></Svg></Loop>)}
            <View className="absolute top-41 left-28.75"><Friend width={160} leaves={2} /></View>
            {wet && <Enter how="pop" className="absolute top-27 left-23.75"><Svg width={200} height={90}><Path d="M12 78C16 34 52 10 100 10S184 34 188 78C176 66 156 66 144 78C132 66 112 66 100 78C88 66 68 66 56 78C44 66 24 66 12 78Z" fill={theme.rose} /><Path d="M100 10V4" stroke={theme.rose} strokeWidth={5} strokeLinecap="round" /></Svg></Enter>}
          </View>
          <View className="absolute inset-x-5" style={{ top: top + 5 }}><AppTitle hue="green" plain title="What's your weather?" subtitle="Any answer is fine" onBack={onBack} /></View>
        </View>
        <View className="grow gap-3.5 px-4 pt-4" style={{ paddingBottom: Math.max(16, bottom) }}>
          <View role="radiogroup" aria-label="Your weather" className="flex-row">{(Object.keys(WEATHER) as Weather[]).map((w) => { const { name, icon, on, off, ink } = WEATHER[w], here = w === now; return <Pressable key={w} role="radio" aria-checked={here} aria-label={name} onPress={() => { setNow(w); setSaved(false) }} className="flex-1 items-center gap-1.25 active:opacity-70"><Glide ms={300} className={cn("size-16 items-center justify-center rounded-full", here ? on : off)}><Icon icon={icon} size={30} color={here ? "primaryForeground" : ink} /></Glide><Text className="text-sm/5 font-semibold">{name}</Text></Pressable> })}</View>
          <Text role="status" className="min-h-6.25 text-center text-lg/6.25 font-semibold">{says}</Text>
          <Picks aria-label="What is it about?" className="justify-center" options={about} value={picked} onValueChange={(p) => { setPicked(p); setSaved(false) }} />
          <Pressable role="button" aria-label={`${help.title}. ${help.detail}`} onPress={onHelp} className="mt-auto flex-row items-center gap-3 rounded-[24px] bg-rose-surface px-4 py-3 active:opacity-80"><Icon icon={ChatIcon} size={24} color="roseForeground" /><View className="min-w-0 flex-1"><Text className="font-semibold">{help.title}</Text><Text className="text-sm/5.5 text-rose-foreground">{help.detail}</Text></View><Icon icon={ChevronRightIcon} size={20} /></Pressable>
          <Button size="lg" className={saved ? "bg-green-solid" : undefined} onPress={() => { onSave(now, picked); setSaved(true) }}>{saved && <Enter how="pop"><Icon icon={CheckIcon} size={22} strokeWidth={2.4} color="primaryForeground" /></Enter>}{saved ? "Saved" : "Save"}</Button>
        </View>
      </ScrollView>
    </View>
  )
}

export { CompanionMoodScreen, type CompanionMoodScreenProps }
