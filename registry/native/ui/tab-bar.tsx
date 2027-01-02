import type * as React from "react"
import { Pressable, View } from "react-native"

import type { IconShape } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type TabBarProps = { items: { value: string; label: string; icon: IconShape; /** How many need attention. */ count?: number }[]; value: string; onValueChange: (value: string) => void; bottomInset?: number; /** Stand it at the left edge instead, for a tablet. "wide" puts the words beside the icons, for a window with room, and "block" colors the whole place. */ side?: boolean | "wide" | "block"; /** With `side`: room for the clock. */ topInset?: number; /** With `side`: your logo on top, and whose account it is at the bottom. */ head?: React.ReactNode; foot?: React.ReactNode; /** As a pill it floats over the screen, with room around it. A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string }

/** The app's main places: at the bottom of a phone, and with `side` down the left edge of a tablet. */
function TabBar({ items, value, onValueChange, bottomInset = 0, side, topInset = 0, head, foot, shape, className }: TabBarProps) {
  const pill = usePill(shape)
  if (side === "wide") return (
    <View className={cn("w-59 gap-1 border-r border-border bg-card px-3.5", className)} style={{ paddingTop: topInset + 22, paddingBottom: Math.max(20, bottomInset) }}>
      {head && <View className="px-2 pb-4.5">{head}</View>}
      <View role="tablist" aria-orientation="vertical" className="gap-1">{items.map((t) => { const on = t.value === value; return <Pressable key={t.value} role="tab" aria-selected={on} aria-label={t.count ? `${t.label}, ${t.count} waiting` : t.label} accessibilityState={{ selected: on }} onPress={() => onValueChange(t.value)} className={cn("min-h-11.5 flex-row items-center gap-3 rounded-control px-3 active:bg-muted", pill && "rounded-full", on && "bg-accent active:bg-accent")}><Icon icon={t.icon} size={22} color={on ? "accentForeground" : "mutedForeground"} /><Text className={cn("flex-1 font-medium text-muted-foreground", on && "text-accent-foreground")}>{t.label}</Text>{!!t.count && <View className="size-2.5 rounded-full bg-primary" />}</Pressable> })}</View>
      {foot && <View className="mt-auto">{foot}</View>}
    </View>
  )
  if (side) return (
    <View className={cn("w-23 items-center gap-3.5 border-r border-border bg-card", className)} style={{ paddingTop: topInset + 20, paddingBottom: Math.max(20, bottomInset) }}>
      {head && <View className="mb-2">{head}</View>}
      <View role="tablist" aria-orientation="vertical" className="w-full gap-2.5 px-1.5">{items.map((t) => { const on = t.value === value; return <Pressable key={t.value} role="tab" aria-selected={on} aria-label={t.count ? `${t.label}, ${t.count} waiting` : t.label} accessibilityState={{ selected: on }} onPress={() => onValueChange(t.value)} className={cn("min-h-14 items-center justify-center gap-0.75", side === "block" && "rounded-[18px] active:bg-muted", side === "block" && on && "bg-accent active:bg-accent")}><View className={cn("h-8 w-14 items-center justify-center rounded-control-lg", pill && "rounded-full", on && side !== "block" && "bg-accent", side === "block" && "h-6")}><Icon icon={t.icon} size={24} color={on ? "accentForeground" : "mutedForeground"} />{!!t.count && <View className="absolute top-0 right-2.5 size-3 rounded-full border-2 border-card bg-primary" />}</View><Text numberOfLines={1} className={cn("text-[13px]/4.5 font-medium text-muted-foreground", on && "font-semibold text-accent-foreground")}>{t.label}</Text></Pressable> })}</View>
      {foot && <View className="mt-auto">{foot}</View>}
    </View>
  )
  const bar = (
    <View role="tablist" className={cn("flex-row border-t border-border bg-card px-2 pt-1.5", pill && "gap-0.5 rounded-full border p-1.5 shadow-floating", className)} style={pill ? undefined : { paddingBottom: Math.max(4, bottomInset - 8) }}>
      {items.map((t) => {
        const on = t.value === value
        return (
          <Pressable key={t.value} role="tab" aria-selected={on} aria-label={t.count ? `${t.label}, ${t.count} waiting` : t.label} accessibilityState={{ selected: on }} onPress={() => onValueChange(t.value)} className={cn("min-h-13 flex-1 items-center justify-center gap-0.75", pill && "h-14 gap-0.5 rounded-full active:bg-muted", pill && on && "bg-accent active:bg-accent")}>
            <View><Icon icon={t.icon} size={24} color={on ? "accentForeground" : "mutedForeground"} />{!!t.count && <View className="absolute -top-0.5 -right-1 size-3 rounded-full border-2 border-card bg-primary" />}</View>
            <Text numberOfLines={1} className={cn("text-[13px]/4.5 text-muted-foreground", pill && "font-medium", on && "font-semibold text-accent-foreground")}>{t.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
  return pill ? <View className="bg-background px-3.5 pt-2" style={{ paddingBottom: Math.max(12, bottomInset) }}>{bar}</View> : bar
}

export { TabBar, type TabBarProps }
