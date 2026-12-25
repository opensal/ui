import * as React from "react"
import { Pressable, View } from "react-native"

import { ChevronDownIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type AccordionProps = { items: { value: string; title: string; content: React.ReactNode }[]; defaultValue?: string; className?: string }

/** Questions that open to their answers, one at a time. */
function Accordion({ items, defaultValue, className }: AccordionProps) {
  const [open, setOpen] = React.useState<string | null>(defaultValue ?? null)
  return (
    <View className={className}>
      {items.map((item, i) => {
        const on = open === item.value
        return (
          <View key={item.value} className={cn(i > 0 && "border-t border-border")}>
            <Pressable role="button" aria-expanded={on} accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? null : item.value)} className="min-h-12 flex-row items-center justify-between gap-3 py-2">
              <Text className="shrink font-semibold">{item.title}</Text>
              <View className={cn(on && "rotate-180")}><Icon icon={ChevronDownIcon} /></View>
            </Pressable>
            {on && <View className="pb-4">{typeof item.content === "string" ? <Text className="text-muted-foreground">{item.content}</Text> : item.content}</View>}
          </View>
        )
      })}
    </View>
  )
}

export { Accordion, type AccordionProps }
