import * as React from "react"
import { Pressable, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { FaceGoodIcon, FaceGreatIcon, FaceLowIcon, FaceOkayIcon, FaceUpsetIcon, MinusIcon } from "../../../shared/app-icons"
import { CheckIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Enter, Glide } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Heading, Panel, Picks } from "../parts"

const FLOWS = ["None", "Spotting", "Light", "Medium", "Heavy"] as const, DROP = [0, 14, 20, 28, 36], MOODS = { Great: FaceGreatIcon, Good: FaceGoodIcon, Okay: FaceOkayIcon, Low: FaceLowIcon, Upset: FaceUpsetIcon } as const
export type CycleDayLog = { flow?: (typeof FLOWS)[number]; mood?: keyof typeof MOODS; body: string[] }
type CycleLogScreenProps = Insets & {
  title?: string
  subtitle: string
  /** The seven days with today last. */
  week: { day: string; date: number; period?: boolean }[]
  symptoms: string[]
  defaultLog?: Partial<CycleDayLog>
  onSave: (log: CycleDayLog) => void
  onBack?: () => void
  /** Who can see it, in a few words. */
  privacy?: string
}

/** Log a day with a few taps. Nothing here is required, and it can be changed later. */
function CycleLogScreen({ title = "How are you today?", subtitle, week, symptoms, defaultLog, onSave, onBack, privacy = "You choose who can see this.", ...edges }: CycleLogScreenProps) {
  const [log, setLog] = React.useState<CycleDayLog>({ body: [], ...defaultLog }), [saved, setSaved] = React.useState(false), theme = useTheme(), bled = week.filter((d) => d.period).map((d) => d.day)
  const change = (part: Partial<CycleDayLog>) => { setLog((l) => ({ ...l, ...part })); setSaved(false) }
  return (
    <AppScreen {...edges} hue="rose" title={title} subtitle={subtitle} onBack={onBack} className="gap-2.5" hero={
      <View role="img" aria-label={`This week. ${bled.length ? `Period on ${bled.join(", ")}` : "No period logged"}`} className="-mx-2 mt-2.5 flex-row">{week.map((d, i) => { const now = i === week.length - 1; return <View key={d.day} className="flex-1 items-center gap-0.5"><Text className="text-[13px]/4.5 text-rose-foreground">{d.day}</Text><View className={cn("size-10 items-center justify-center rounded-full", now ? "bg-foreground" : d.period && "bg-rose-solid")}><Text className={cn("font-semibold tabular-nums", now ? "text-background" : d.period && "text-primary-foreground")}>{d.date}</Text></View></View> })}</View>
    } footer={<View><Button size="lg" className={saved ? "bg-green-solid" : undefined} onPress={() => { onSave(log); setSaved(true) }}>{saved && <Enter how="pop"><Icon icon={CheckIcon} size={22} strokeWidth={2.4} color="primaryForeground" /></Enter>}{saved ? "Saved" : "Save today"}</Button><Text role="status" className="mt-2 min-h-5 text-center text-sm/5 text-muted-foreground">{saved ? "You can change this any time." : privacy}</Text></View>}>
      <Group title="Bleeding"><View role="radiogroup" aria-label="Bleeding" className="flex-row">{FLOWS.map((f, i) => <Pick key={f} label={f} on={log.flow === f} onPress={() => change({ flow: f })} look={["bg-rose", "bg-rose-surface"]}>{(on) => i === 0 ? <Icon icon={MinusIcon} size={22} strokeWidth={2} color={on ? "primaryForeground" : "roseForeground"} /> : <Svg width={DROP[i]} height={DROP[i]} viewBox="0 0 24 24" aria-hidden><Path d="M12 2.8c4 4.4 6.4 7.7 6.4 11.3a6.4 6.4 0 0 1-12.8 0C5.6 10.5 8 7.2 12 2.8z" fill={on ? theme.primaryForeground : theme.roseForeground} /></Svg>}</Pick>)}</View></Group>
      <Group title="Mood"><View role="radiogroup" aria-label="Mood" className="flex-row">{(Object.keys(MOODS) as (keyof typeof MOODS)[]).map((m) => <Pick key={m} label={m} on={log.mood === m} onPress={() => change({ mood: m })} look={["bg-amber-solid", "bg-amber-surface"]}>{(on) => <Svg width={32} height={32} viewBox="0 0 24 24" aria-hidden fill="none" stroke={on ? theme.primaryForeground : theme.amberForeground} strokeLinecap="round" strokeLinejoin="round">{MOODS[m].map((d, i) => <Path key={d} d={d} strokeWidth={i === 2 ? 2.4 : 1.5} />)}</Svg>}</Pick>)}</View></Group>
      <Group title="Body" note={log.body.length ? `${log.body.length} picked` : "Pick any"}><Picks aria-label="Body" tick options={symptoms} value={log.body} onValueChange={(body) => change({ body })} on={["bg-violet-solid", "text-primary-foreground"]} off={["bg-violet-surface", "text-violet-foreground"]} itemClassName="px-3.75" /></Group>
    </AppScreen>
  )
}

function Group({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return <Panel aria-label={title} className="px-3.5 pt-3 pb-3.5"><View className="mb-2.5 flex-row items-baseline justify-between"><Heading>{title}</Heading>{note && <Text className="text-sm/5 text-muted-foreground">{note}</Text>}</View>{children}</Panel>
}

function Pick({ label, on, onPress, look, children }: { label: string; on: boolean; onPress: () => void; look: readonly [on: string, off: string]; children: (on: boolean) => React.ReactNode }) {
  return <Pressable role="radio" aria-checked={on} aria-label={label} onPress={onPress} className="flex-1 items-center gap-1 active:opacity-70"><Glide ms={300} className={cn("aspect-square w-[92%] max-w-14 items-center justify-center rounded-[28px]", on ? look[0] : look[1])} style={{ transform: [{ scale: on ? 1.08 : 1 }] }}>{children(on)}</Glide><Text className="text-[13px]/4.5 font-semibold">{label}</Text></Pressable>
}

export { CycleLogScreen, type CycleLogScreenProps }
