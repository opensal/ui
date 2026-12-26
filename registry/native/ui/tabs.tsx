import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Text } from "./text"

type TabsProps = { tabs: { value: string; label: string; /** How many are in it. */ count?: number; content: React.ReactNode }[]; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string; "aria-label": string }

/** Related views in one place. The row scrolls sideways when the words don't fit. */
function Tabs({ tabs, value, defaultValue, onValueChange, shape, className, "aria-label": label }: TabsProps) {
  const [own, setOwn] = React.useState(defaultValue ?? tabs[0]?.value), now = value ?? own, pill = usePill(shape)
  return (
    <View className={cn("gap-4", className)}>
      <View className={cn("border-b border-border", pill && "border-b-0")}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} role="tablist" aria-label={label} contentContainerClassName={pill ? "gap-1" : "gap-5"}>
          {tabs.map((t) => { const on = t.value === now; return <Pressable key={t.value} role="tab" aria-label={t.count === undefined ? t.label : `${t.label}, ${t.count}`} aria-selected={on} accessibilityState={{ selected: on }} onPress={() => { setOwn(t.value); onValueChange?.(t.value) }} className={cn("h-11 justify-center border-b-2 border-transparent px-0.5", on && "border-primary", (pill || t.count !== undefined) && "flex-row items-center gap-2", pill && "rounded-full border-b-0 px-4 active:bg-muted", pill && on && "bg-accent active:bg-accent")}><Text className={cn("font-medium text-muted-foreground", on && "font-semibold text-foreground", pill && "font-semibold", pill && on && "text-accent-foreground")}>{t.label}</Text>{t.count !== undefined && <View className={cn(pill && "min-w-5.5 items-center rounded-full bg-muted px-1.5 py-0.5", pill && on && "bg-primary")}><Text className={cn("text-[13px]/4.5 tabular-nums text-muted-foreground", pill && "font-semibold text-status-draft", pill && on && "text-primary-foreground")}>{t.count}</Text></View>}</Pressable> })}
        </ScrollView>
      </View>
      {tabs.find((t) => t.value === now)?.content}
    </View>
  )
}

export { Tabs, type TabsProps }
