import { Pressable, View } from "react-native"

import type { Hue } from "../../shared/main/hue"
import { vitalWords, type VitalTile } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Text } from "../ui/text"
import { TINT, useRoom } from "./parts"

type VitalTilesProps = { vitals: VitalTile[]; /** Open the readings behind one. */ onOpen?: (vital: VitalTile) => unknown; className?: string }
const TURN: Hue[] = ["rose", "teal", "violet", "blue", "amber", "green"]

/** The last readings at a glance. What was not measured says so, and is never a zero. */
function VitalTiles({ vitals, onOpen, className }: VitalTilesProps) {
  const [room, measure] = useRoom(), wide = room >= 512, gap = wide ? 12 : 8, across = wide ? Math.min(vitals.length, Math.floor((room + gap) / (144 + gap))) : vitals.length % 3 === 0 && room >= 320 ? 3 : 2, width = Math.floor((room - 1 - gap * (across - 1)) / across) // The room may be rounded up, and then the last one would not fit.
  return (
    <View onLayout={measure} role="list" aria-label="Last readings" className={cn("flex-row flex-wrap", className)} style={{ gap }}>
      {vitals.map((v, i) => {
        const hue = TINT[v.hue ?? TURN[i % TURN.length]], look = cn("min-h-21 rounded-[20px] px-3.5 py-3", hue.surface, wide && "p-4")
        const body = <><Text className={cn("text-[13px]/4.5 font-semibold", hue.text, wide && "text-sm/5")}>{v.label}</Text>{v.value ? <Text className={cn("text-[22px]/7 font-bold tracking-[-0.5px]", wide && "text-[28px]/9")}>{v.value}</Text> : <Text className="pt-1 text-sm/5">Not measured</Text>}<Text className="text-[13px]/4.5 text-muted-foreground">{[v.value && v.unit, v.when].filter(Boolean).join(", ")}</Text>{v.status && <Status kind={v.status} className="mt-1.5" />}</>
        return onOpen ? <Pressable key={v.id} role="button" aria-label={vitalWords(v)} onPress={() => onOpen(v)} style={{ width }} className={cn(look, "active:opacity-80")}>{body}</Pressable> : <View key={v.id} accessible aria-label={vitalWords(v)} style={{ width }} className={look}>{body}</View>
      })}
    </View>
  )
}

export { VitalTiles, type VitalTilesProps }
