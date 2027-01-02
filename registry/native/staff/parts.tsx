import * as React from "react"
import { useWindowDimensions, View, type LayoutChangeEvent } from "react-native"

import type { IconShape } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import { initialsOf } from "../../shared/names"
import { VISIT_STATE, type Someone, type VisitState } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Icon, type ThemeColor } from "../ui/icon"
import { Text } from "../ui/text"

export const TINT: Record<Hue, { surface: string; soft: string; text: string; icon: ThemeColor }> = { blue: { surface: "bg-blue-surface", soft: "bg-blue-soft", text: "text-blue-foreground", icon: "blueForeground" }, violet: { surface: "bg-violet-surface", soft: "bg-violet-soft", text: "text-violet-foreground", icon: "violetForeground" }, green: { surface: "bg-green-surface", soft: "bg-green-soft", text: "text-green-foreground", icon: "greenForeground" }, amber: { surface: "bg-amber-surface", soft: "bg-amber-soft", text: "text-amber-foreground", icon: "amberForeground" }, teal: { surface: "bg-teal-surface", soft: "bg-teal-soft", text: "text-teal-foreground", icon: "tealForeground" }, rose: { surface: "bg-rose-surface", soft: "bg-rose-soft", text: "text-rose-foreground", icon: "roseForeground" }, coral: { surface: "bg-coral-surface", soft: "bg-coral-soft", text: "text-coral-foreground", icon: "coralForeground" } }

/** How wide the part itself is, so it fits beside a list on a tablet as well as on a phone. */
export function useRoom() {
  const { width } = useWindowDimensions(), [room, setRoom] = React.useState<number | null>(null)
  return [room ?? width, (e: LayoutChangeEvent) => { const w = Math.round(e.nativeEvent.layout.width); if (w) setRoom(w) }] as const
}
/** A round picture of somebody, or their initials. Their name is always beside it. */
export function PersonSpot({ name, picture, hue = "blue", size = 44, className }: Someone & { size?: number; className?: string }) {
  const px = Math.round(size * 0.34)
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={cn("shrink-0 items-center overflow-hidden rounded-full", picture ? cn("justify-end", TINT[hue].soft) : cn("justify-center", TINT[hue].surface), className)} style={{ width: size, height: size }}>{picture ?? <Text allowFontScaling={false} className={cn("font-semibold", TINT[hue].text)} style={{ fontSize: px, lineHeight: Math.round(px * 1.25) }}>{initialsOf(name)}</Text>}</View>
}
/** A tinted square with an icon. What it stands for is always said beside it. */
export function IconSpot({ icon, hue = "blue", size = 44 }: { icon: IconShape; hue?: Hue; size?: number }) {
  return <View aria-hidden className={cn("shrink-0 items-center justify-center", TINT[hue].surface)} style={{ width: size, height: size, borderRadius: size * 0.36 }}><Icon icon={icon} size={Math.round(size * 0.5)} color={TINT[hue].icon} /></View>
}
const TONE = { good: ["", "text-status-normal", "statusNormal"], accent: ["bg-primary px-2.5", "text-primary-foreground", "primaryForeground"], warn: ["bg-status-high-surface px-2", "text-status-high", "statusHigh"], quiet: ["bg-muted px-2", "text-muted-foreground", "mutedForeground"] } as const
/** Where a visit is now, with a shape and a word. */
export function VisitChip({ state }: { state: VisitState }) {
  const s = VISIT_STATE[state], [box, words, icon] = TONE[s.tone]
  return <View className={cn("min-h-6 shrink-0 flex-row items-center gap-1 self-center rounded-full", box)}><Icon icon={s.icon} size={14} strokeWidth={2} color={icon} /><Text className={cn("text-[13px]/4.5 font-semibold", words)}>{s.label}</Text></View>
}
/** How many are new. The words beside it say it too. */
export const Count = ({ children }: { children: number }) => <View aria-hidden className="h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5"><Text allowFontScaling={false} className="text-xs/4 font-semibold text-primary-foreground">{children > 99 ? "99+" : children}</Text></View>
