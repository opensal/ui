import * as React from "react"
import { Pressable, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { plotLine, type PlainPoint } from "../../shared/patient"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { useRoom } from "../staff/parts"
import { Text } from "../ui/text"

type TrendLineProps = { /** What it shows: "LDL cholesterol". */ label: string; points: PlainPoint[]; className?: string }

/** A few values over time. Press one to read it in words under the line. */
function TrendLine({ label, points, className }: TrendLineProps) {
  const [room, measure] = useRoom(), { primary } = useTheme(), [picked, pick] = React.useState<number | null>(null), at = picked !== null && picked < points.length ? picked : points.length - 1, dots = plotLine(points)
  if (!points.length) return <Text className="text-muted-foreground">Nothing measured yet</Text>
  return (
    <View role="group" aria-label={label} className={cn("gap-3", className)}>
      <View onLayout={measure} className="h-37.5">
        <Svg aria-hidden width={room} height={150} style={{ position: "absolute" }}><Path d={dots.map((d, i) => `${i ? "L" : "M"}${(d.x * room) / 100} ${d.y}`).join("")} fill="none" stroke={primary} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /></Svg>
        {points.map((p, i) => <Pressable key={`${p.label}-${i}`} role="button" aria-label={`${p.label}: ${p.words}`} aria-pressed={i === at} accessibilityState={{ selected: i === at }} onPress={() => pick(i)} className="absolute inset-y-0 w-11" style={{ left: (dots[i].x * room) / 100 - 22 }}>
          <View className={cn("absolute rounded-full border-2 border-card bg-primary", i === at ? "size-5.5" : "size-4")} style={{ left: i === at ? 11 : 14, top: dots[i].y - (i === at ? 11 : 8) }} /><Text numberOfLines={1} className="absolute -inset-x-2 bottom-0 text-center text-[13px]/4.5 text-muted-foreground">{p.label}</Text>
        </Pressable>)}
      </View>
      <Text role="status" className="font-semibold">{`${points[at].label}: ${points[at].words}`}</Text>
    </View>
  )
}

export { TrendLine, type TrendLineProps }
