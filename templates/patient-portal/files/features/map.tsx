import * as React from "react"
import { Pressable, View } from "react-native"
import { Path, Rect, Svg } from "react-native-svg"

import { cn } from "@/components/opensal/lib/utils"
import { useTheme } from "@/components/opensal/lib/use-theme"
import { LocationIcon } from "@/components/opensal/shared/app-icons"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { useSize } from "./parts"

/** A drawing of a town, so the screens work before you choose a map. Put the map of your service in its place, such as react-native-maps, and keep the pins. */
function Town() {
  const c = useTheme()
  return (
    <Svg aria-hidden width="100%" height="100%" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute" }}>
      <Rect width={600} height={600} fill={c.muted} /><Path d="M-20 430C120 380 200 470 330 430S520 360 640 410V640H-20Z" fill={c.tealSurface} /><Path d="M380 60h150v130H380zM60 240h110v90H60z" fill={c.greenSurface} />
      <Path d="M-20 120H620M-20 350L640 290M200 -20V640M360 -20L350 640M540 -20V420" fill="none" stroke={c.card} strokeWidth={16} /><Path d="M-20 210H620M90 -20V420M280 -20V420M450 190V640M-20 520H620" fill="none" stroke={c.card} strokeWidth={8} />
    </Svg>
  )
}
export type Pin = { id: string; label: string; /** For a screen reader. */ says: string; x: number; y: number; picture?: React.ReactNode; on?: boolean; onPress?: () => unknown }
export function TownMap({ pins, height, children }: { pins: Pin[]; /** Without it, the map is tall on a tablet, where nothing sits beside it. */ height?: number; /** Over the bottom of the map. */ children?: React.ReactNode }) {
  const { tablet, desk } = useSize()
  return (
    <View className="w-full overflow-hidden rounded-card border border-border" style={{ height: height ?? (desk ? 560 : tablet ? 620 : 360) }}><Town />
      {/* The one they chose lies on top. */}
      {[...pins].sort((a, b) => Number(!!a.on) - Number(!!b.on)).map((p) => {
        const look = cn("h-11 flex-row items-center gap-1 rounded-full border border-border-strong bg-card pr-3", p.picture ? "pl-1.25" : "pl-2.5", p.on && "border-primary bg-primary"), inside = <>{p.picture ?? <Icon icon={LocationIcon} color={p.on ? "primaryForeground" : "foreground"} />}<Text numberOfLines={1} className={cn("font-semibold", p.on && "text-primary-foreground")}>{p.label}</Text></>
        return <View key={p.id} pointerEvents="box-none" className="absolute w-60 items-center" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: [{ translateX: -120 }, { translateY: -44 }] }}>{p.onPress ? <Pressable role="button" aria-label={p.says} aria-pressed={!!p.on} onPress={() => void p.onPress?.()} className={look}>{inside}</Pressable> : <View accessible aria-label={p.says} className={look}>{inside}</View>}</View>
      })}
      {children && <View className="absolute inset-x-3 bottom-3">{children}</View>}
    </View>
  )
}
