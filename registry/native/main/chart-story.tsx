import * as React from "react"
import { Pressable, View } from "react-native"

import { MoreIcon, SearchIcon } from "../../shared/icons"
import type { ChartPerson, StoryLine, StoryMoment } from "../../shared/main/chart"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Glide } from "../motion/motion"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { BigNumber, FootBar, Frame, HUES, PersonLine, RoundButton, TopBar, TrendLine, type Insets } from "./parts"

type ChartStoryScreenProps = Insets & {
  person: ChartPerson
  /** Oldest first. The newest one is open at the start. */
  moments: StoryMoment[]
  /** Two numbers that tell the story. */
  lines: StoryLine[]
  onBack: () => void
  onSearch?: () => void
  onMore?: () => void
  onStartNote: () => unknown
}

/** A chart told as a story, newest first. Press a moment to read it. */
function ChartStoryScreen({ top, bottom, person, moments, lines, onBack, onSearch, onMore, onStartNote }: ChartStoryScreenProps) {
  const [open, setOpen] = React.useState(moments[moments.length - 1]?.id), [all, setAll] = React.useState(false), list = [...moments].reverse(), shown = all ? list : list.slice(0, 4), moment = moments.find((m) => m.id === open) ?? list[0]
  const left = [...new Set(list.slice(4).map((m) => Math.floor(m.at)))].sort()
  return (
    <Frame head={<TopBar top={top} title={person.name} detail={<PersonLine person={person} />} onBack={onBack} actions={<>{onSearch && <RoundButton icon={SearchIcon} label="Search the record" onPress={onSearch} />}{onMore && <RoundButton icon={MoreIcon} label="More" onPress={onMore} className="ml-1.5" />}</>} />} foot={<FootBar bottom={bottom}><Button size="lg" onPress={onStartNote} className="flex-1">Start note</Button></FootBar>}>
      <View className="flex-row gap-2.5">{lines.slice(0, 2).map((l) => <View key={l.id} className={cn("min-w-0 flex-1 rounded-[24px] px-3.5 py-3", HUES[l.ink].surface)}><Text className={cn("pt-1 text-[13px]/4.5 font-semibold", HUES[l.ink].text)}>{l.short ?? `${l.label}, ${l.unit}`}</Text><View className="flex-row items-end justify-between"><BigNumber className="text-[28px]/9.5">{l.points[l.points.length - 1]?.value}</BigNumber><TrendLine values={l.points.map((p) => p.value)} width={84} height={36} color={l.ink} /></View></View>)}</View>
      <View aria-live="polite" className="rounded-[24px] bg-accent px-4.5 py-4"><Text className="pt-1 text-[13px]/4.5 font-semibold text-accent-foreground">{moment.when}</Text><Text role="heading" className="mt-0.5 mb-1 text-[22px]/6.75 font-semibold tracking-[-0.4px]">{moment.title}</Text><Text>{moment.text}</Text></View>
      <View><View aria-hidden className="absolute top-7.5 bottom-7.5 left-5.25 w-0.5 bg-border-strong" />{shown.map((m) => { const on = m.id === moment.id; return (
        <Pressable key={m.id} role="button" aria-pressed={on} aria-label={`${m.title}, ${m.when}`} onPress={() => setOpen(m.id)} className="min-h-15.5 flex-row items-center gap-3 active:opacity-70">
          <View className="w-11 shrink-0 items-center justify-center"><Glide ms={500} className={cn("items-center justify-center rounded-full", on ? "size-10 bg-primary" : cn("size-7", m.critical ? "bg-status-critical-surface" : "bg-accent"))}><Icon icon={m.icon} size={15} color={on ? "primaryForeground" : m.critical ? "statusCritical" : "accentForeground"} /></Glide></View>
          <View className="min-w-0 flex-1"><Text className="font-semibold">{m.title}</Text><Text className="pt-1 text-[13px]/4.5 text-muted-foreground">{m.when.replace(/,.*/, "")}</Text></View>{!!m.value && (m.critical ? <Status kind="critical" className="self-center">{m.value}</Status> : <Text className="font-semibold">{m.value}</Text>)}
        </Pressable>
      ) })}</View>
      {!all && list.length > 4 && <Button variant="secondary" onPress={() => setAll(true)} className="h-11">{`Show ${left.length > 1 ? `${left.slice(0, -1).join(", ")} and ${left[left.length - 1]}` : left[0]}`}</Button>}
    </Frame>
  )
}

export { ChartStoryScreen, type ChartStoryScreenProps }
