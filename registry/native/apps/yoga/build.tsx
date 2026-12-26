import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import type { PoseName } from "../../../shared/art/moves"
import { LeafIcon, PlayIcon } from "../../../shared/app-icons"
import { CloseIcon, PlusIcon } from "../../../shared/icons"
import { Figure } from "../../motion/figure"
import { Enter } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, useSlim } from "../parts"

export type YogaPose = { pose: PoseName; name: string; minutes: number }
type YogaBuildScreenProps = Insets & { poses: YogaPose[]; flow: PoseName[]; onFlowChange: (flow: PoseName[]) => void; onStart: () => void; onBack?: () => void }
const SKIN = ["skin1", "skin2", "skin3"] as const, ROOM = { room: [240, 230], feet: [126, 216], top: "rose", legs: "wineLegs", barefoot: true } as const

/** Put your own practice together. Tap to add, tap to take out, and see how long it gets. */
function YogaBuildScreen({ poses, flow, onFlowChange, onStart, onBack, ...edges }: YogaBuildScreenProps) {
  const across = useSlim() ? 2 : 3, of = (p: PoseName) => poses.find((x) => x.pose === p)!, minutes = flow.reduce((n, p) => n + of(p).minutes, 0), skin = (p: PoseName) => SKIN[poses.findIndex((x) => x.pose === p) % 3], last = flow[flow.length - 1], rows = Array.from({ length: Math.ceil(poses.length / across) }, (_, r) => poses.slice(r * across, (r + 1) * across))
  return (
    <AppScreen {...edges} hue="rose" title="Build your own" subtitle="Tap a pose to add it" onBack={onBack} hero={<>
      <View className="mt-2.5 mb-2.5 flex-row items-baseline justify-between"><Text className="text-[52px]/14 font-bold tracking-[-2px] tabular-nums">{minutes}<Text className="text-xl/6 font-bold tracking-[0px]">{" min"}</Text></Text><Text className="font-semibold text-rose-foreground">{flow.length} {flow.length === 1 ? "pose" : "poses"}</Text></View>
      {flow.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} role="list" aria-label="Your flow" className="-mx-5 mt-3 min-h-28.5 grow-0" contentContainerClassName="gap-2 px-5 pb-0.5">{flow.map((p, i) => <Enter key={i} how="pop"><Pressable role="button" aria-label={`Remove ${of(p).name}`} onPress={() => onFlowChange(flow.filter((_, j) => j !== i))} className="h-27 w-20.5 items-center justify-end rounded-[22px] bg-card pb-2 active:opacity-70"><View className="h-16.5 w-18 items-center justify-end overflow-hidden"><Figure pose={p} width={70} {...ROOM} skin={skin(p)} /></View><Text className="text-[13px]/4.5 font-bold tabular-nums">{of(p).minutes} min</Text><View className="absolute top-1.25 right-1.25"><Icon icon={CloseIcon} size={16} strokeWidth={2} color="mutedForeground" /></View></Pressable></Enter>)}</ScrollView>
        : <View className="mt-3 mb-1.5 h-27 items-center justify-center rounded-[22px] border-2 border-dashed border-rose"><Text className="text-sm/5 font-semibold text-rose-foreground">Your flow starts here</Text></View>}
    </>} footer={<Button size="lg" disabled={!flow.length} onPress={onStart}><Icon icon={PlayIcon} size={20} strokeWidth={2} color={flow.length ? "primaryForeground" : "mutedForeground"} />Start my flow</Button>}>
      <View className="gap-2">{rows.map((row, r) => <View key={r} className="flex-row gap-2">{row.map((p, i) => <Enter key={p.pose} delay={(r * across + i) * 50} className="min-w-0 flex-1"><Pressable role="button" aria-label={`Add ${p.name}, ${p.minutes} minutes`} onPress={() => onFlowChange([...flow, p.pose])} className="h-34.5 items-center overflow-hidden rounded-[24px] border border-border bg-card active:opacity-70"><View className="absolute bottom-10"><Figure pose={p.pose} width={92} {...ROOM} skin={skin(p.pose)} /></View><Text numberOfLines={1} className="absolute inset-x-0 bottom-5 text-center text-[13px]/4.5 font-bold">{p.name}</Text><Text className="absolute inset-x-0 bottom-1.25 text-center text-[13px]/4.5 text-muted-foreground">{p.minutes} min</Text><View className="absolute top-2 right-2 size-6.5 items-center justify-center rounded-full bg-rose-surface"><Icon icon={PlusIcon} size={16} strokeWidth={2.4} color="roseForeground" /></View></Pressable></Enter>)}</View>)}</View>
      <Enter className="flex-row items-center gap-3 rounded-[24px] bg-green-surface px-4 py-3"><Icon icon={LeafIcon} size={24} color="greenForeground" /><Text role="status" className="min-w-0 flex-1 text-sm/5">{!last ? "Start gently. Mountain is a good first pose." : last === "child" ? "Lovely. You finish with a rest." : "Tip: end with Child’s pose, so you finish with a rest."}</Text></Enter>
    </AppScreen>
  )
}

export { YogaBuildScreen, type YogaBuildScreenProps }
