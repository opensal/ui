import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { cn } from "../lib/utils"
import { Text } from "./text"

type TabsProps = { tabs: { value: string; label: string; content: React.ReactNode }[]; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; className?: string; "aria-label": string }

/** Related views in one place. The row scrolls sideways when the words don't fit. */
function Tabs({ tabs, value, defaultValue, onValueChange, className, "aria-label": label }: TabsProps) {
  const [own, setOwn] = React.useState(defaultValue ?? tabs[0]?.value), now = value ?? own
  return (
    <View className={cn("gap-4", className)}>
      <View className="border-b border-border">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} role="tablist" aria-label={label} contentContainerClassName="gap-5">
          {tabs.map((t) => { const on = t.value === now; return <Pressable key={t.value} role="tab" aria-label={t.label} aria-selected={on} accessibilityState={{ selected: on }} onPress={() => { setOwn(t.value); onValueChange?.(t.value) }} className={cn("h-11 justify-center border-b-2 border-transparent px-0.5", on && "border-primary")}><Text className={cn("font-medium text-muted-foreground", on && "font-semibold text-foreground")}>{t.label}</Text></Pressable> })}
        </ScrollView>
      </View>
      {tabs.find((t) => t.value === now)?.content}
    </View>
  )
}

export { Tabs, type TabsProps }
