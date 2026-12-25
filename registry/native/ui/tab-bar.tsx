import * as React from "react"
import { Pressable, View } from "react-native"

import type { IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type TabBarProps = { items: { value: string; label: string; icon: IconShape; /** How many need attention. */ count?: number }[]; value: string; onValueChange: (value: string) => void; bottomInset?: number; className?: string }

/** The app's main places, at the bottom of the screen. */
function TabBar({ items, value, onValueChange, bottomInset = 0, className }: TabBarProps) {
  return (
    <View role="tablist" className={cn("flex-row border-t border-border bg-card px-2 pt-1.5", className)} style={{ paddingBottom: Math.max(4, bottomInset - 8) }}>
      {items.map((t) => {
        const on = t.value === value
        return (
          <Pressable key={t.value} role="tab" aria-selected={on} aria-label={t.count ? `${t.label}, ${t.count} waiting` : t.label} accessibilityState={{ selected: on }} onPress={() => onValueChange(t.value)} className="min-h-13 flex-1 items-center justify-center gap-0.75">
            <View><Icon icon={t.icon} size={24} color={on ? "accentForeground" : "mutedForeground"} />{!!t.count && <View className="absolute -top-0.5 -right-1 size-3 rounded-full border-2 border-card bg-primary" />}</View>
            <Text numberOfLines={1} className={cn("text-[13px]/4.5 text-muted-foreground", on && "font-semibold text-accent-foreground")}>{t.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export { TabBar, type TabBarProps }
