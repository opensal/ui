import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { BODY } from "../../shared/art/scenes"
import { AlertCircleIcon, CapsuleIcon, MoreIcon } from "../../shared/icons"
import type { BodyArea, ChartPerson } from "../../shared/main/chart"
import { cn } from "../lib/utils"
import { Glide } from "../motion/motion"
import { Picture } from "../motion/picture"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { BigNumber, FootBar, PersonLine, RoundButton, TopBar, type Insets } from "./parts"

type ChartBodyScreenProps = Insets & {
  person: ChartPerson
  areas: BodyArea[]
  /** The one that is open at the start. */
  defaultArea?: string
  /** "Her" or "Their", for the words that say which side is which. */
  side?: string
  onAddToNote: (area: BodyArea) => unknown
  onBack: () => void
  onMore?: () => void
}
const SCALE = 0.94, WIDTH = Math.round(BODY.width * SCALE)

/** A chart you find your way around by the body: press a place and read what is known about it. */
function ChartBodyScreen({ top = 0, bottom, person, areas, defaultArea, side = "Their", onAddToNote, onBack, onMore }: ChartBodyScreenProps) {
  const [open, setOpen] = React.useState(defaultArea ?? areas[0].id), area = areas.find((a) => a.id === open) ?? areas[0], label = "text-[13px]/4.5 font-semibold text-status-draft"
  return (
    <View className="flex-1 bg-card">
      <View className="h-128 shrink overflow-hidden bg-body-ground">
        <View pointerEvents="none" className="absolute inset-x-4.5 flex-row justify-between" style={{ top: top + 77 }}><Text className={label}>{side} right</Text><Text className={label}>{side} left</Text></View>
        <View className="absolute self-center" style={{ top: top + 59, width: WIDTH }}><Picture picture={BODY} width={WIDTH} height={Math.round(BODY.height * SCALE)} />{areas.map((a) => { const on = a.id === area.id; return <Pressable key={a.id} role="button" aria-label={a.name} aria-pressed={on} onPress={() => setOpen(a.id)} className="absolute size-12 items-center justify-center" style={{ left: Math.round(a.at[0] * SCALE - 24), top: Math.round(a.at[1] * SCALE - 24) }}><Glide ms={500} className={cn("items-center justify-center rounded-full", on ? "size-11.5 bg-primary outline-4 outline-blue-soft" : "size-9 bg-accent")}><Icon icon={a.icon} color={on ? "primaryForeground" : "accentForeground"} /></Glide></Pressable> })}</View>
        <TopBar top={top} title={person.name} detail={<PersonLine person={person} />} onBack={onBack} actions={onMore && <RoundButton icon={MoreIcon} label="More" onPress={onMore} />} />
      </View>
      <View className="-mt-8 min-h-60 grow rounded-t-[32px] bg-card"><ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerClassName="w-full max-w-160 gap-2.5 self-center px-5 pt-5 pb-4">
        <View aria-live="polite" className="gap-2.5"><View className="flex-row items-center justify-between"><Text role="heading" className="text-2xl/7.5 font-semibold tracking-[-0.5px]">{area.title ?? area.name}</Text><BigNumber>{area.measure.value}</BigNumber></View><Text>{area.text}</Text></View>
        <View className="flex-row items-center gap-2.5 rounded-[20px] bg-amber-surface px-3.5 py-3"><Icon icon={AlertCircleIcon} size={20} color="amberForeground" /><Text className="min-w-0 flex-1 text-[15px]/5 font-semibold text-amber-foreground">{area.watch}</Text></View>
        <View>{area.medicines.map((d) => <View key={d.name} className="min-h-12.25 flex-row items-center gap-3 border-t border-border"><Icon icon={CapsuleIcon} size={20} color="mutedForeground" /><Text className="min-w-0 flex-1 font-semibold">{d.name}</Text><Text className="text-muted-foreground">{d.dose}</Text></View>)}</View>
      </ScrollView></View>
      <FootBar bottom={bottom}><Button size="lg" agentConfirm={`Adds ${area.name} to the note`} onPress={() => onAddToNote(area)} className="flex-1">Add to note</Button></FootBar>
    </View>
  )
}

export { ChartBodyScreen, type ChartBodyScreenProps }
