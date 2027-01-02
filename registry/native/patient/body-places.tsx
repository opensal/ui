import * as React from "react"
import { Pressable, View } from "react-native"

import { BODY } from "../../shared/art/scenes"
import { BODY_SPOTS, SPOT_ICONS, type BodyPlace } from "../../shared/patient"
import { PulseIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Picture } from "../motion/picture"
import { TINT, useRoom } from "../staff/parts"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type BodyPlacesProps = { places: BodyPlace[]; "aria-label"?: string; height?: number; className?: string }

/** The parts of a record on a body, for people who think of a place before the name of a list. Every place is also a button with words. */
function BodyPlaces({ places, height = 452, className, ...props }: BodyPlacesProps) {
  const [room, measure] = useRoom(), tall = height - 34, k = tall / BODY.height, left = (room - BODY.width * k) / 2
  return (
    <View role="group" aria-label={props["aria-label"] ?? "My body"} onLayout={measure} className={cn("overflow-hidden rounded-panel bg-body-ground", className)} style={{ height }}>
      <View className="absolute" style={{ left, top: 18 }}><Picture picture={BODY} width={BODY.width * k} height={tall} /></View>
      {places.map((p) => {
        const s = BODY_SPOTS[p.at], x = left + s.x * k, y = 18 + s.y * k, near = s.side === "left", hue = TINT[p.hue ?? "blue"]
        const inside = <><View className={cn("size-9 items-center justify-center rounded-full", hue.surface)}><Icon icon={p.icon ?? SPOT_ICONS[p.at] ?? PulseIcon} size={18} color={hue.icon} /></View><View className="shrink pr-1"><Text className="text-sm/4.5 font-semibold">{p.label}</Text>{p.detail && <Text className="text-xs/4 text-muted-foreground">{p.detail}</Text>}</View></>
        const box = "absolute min-h-12 max-w-[46%] flex-row items-center gap-2 rounded-full border border-border bg-card py-1 pr-2.5 pl-1.5"
        return (
          <React.Fragment key={p.id}>
            <View aria-hidden className="absolute h-0.5 bg-foreground/40" style={near ? { left: 40, width: Math.max(0, x - 40), top: y - 1 } : { left: x, width: Math.max(0, room - 40 - x), top: y - 1 }} /><View aria-hidden className="absolute size-3 rounded-full border-2 border-card bg-primary" style={{ left: x - 6, top: y - 6 }} />
            {p.onPress ? <Pressable role="button" aria-label={p.detail ? `${p.label}, ${p.detail}` : p.label} onPress={() => void p.onPress?.()} className={cn(box, "active:bg-muted")} style={{ top: y - 24, ...(near ? { left: 10 } : { right: 10 }) }}>{inside}</Pressable> : <View accessible className={box} style={{ top: y - 24, ...(near ? { left: 10 } : { right: 10 }) }}>{inside}</View>}
          </React.Fragment>
        )
      })}
    </View>
  )
}

export { BodyPlaces, type BodyPlacesProps }
