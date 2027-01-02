import * as React from "react"
import { View } from "react-native"

import type { Someone } from "../../shared/staff"
import { cn } from "../lib/utils"
import { TINT } from "../staff/parts"
import { Text } from "../ui/text"

type VisitTicketProps = Omit<Someone, "picture"> & {
  /** Their picture, standing on the edge of the ticket. */
  picture?: React.ReactNode
  /** "Wed, Jan 20 at 9:00 AM" */
  when: string
  /** "Today", "In 9 days", "Cancelled" */
  badge?: string
  /** What is on the lower half: the kind of visit, where it is, who it is for. */
  parts: { label: string; value: string }[]
  /** Buttons under the parts. */
  children?: React.ReactNode
  className?: string
}

/** A visit as a ticket: who, when and where, easy to find again. */
function VisitTicket({ name, picture, hue = "blue", when, badge, parts, children, className }: VisitTicketProps) {
  return (
    <View className={cn("overflow-hidden rounded-panel border border-border bg-card", className)}>
      <View className={cn("min-h-33 flex-row", TINT[hue].soft)}>
        <View className="min-w-0 flex-1 justify-between gap-3 p-4">{badge ? <View className="min-h-6.5 self-start justify-center rounded-full bg-card px-2.5"><Text className="text-sm/5 font-medium">{badge}</Text></View> : <View />}<View><Text role="heading" className="text-xl/7 font-semibold">{when}</Text><Text>{name}</Text></View></View>
        {picture && <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="w-29 shrink-0 items-center justify-end">{picture}</View>}
      </View>
      <View aria-hidden className="h-5.5 justify-center bg-card px-5"><View className="h-0 border-t-2 border-dashed border-border-strong" />
        <View className="absolute -left-3 size-5.5 rounded-full border border-border bg-background" /><View className="absolute -right-3 size-5.5 rounded-full border border-border bg-background" /></View>
      <View className="gap-3.5 px-4 pt-1 pb-4"><View className="flex-row flex-wrap justify-between gap-x-4 gap-y-2">{parts.map((p) => <View key={p.label} accessible className="shrink"><Text className="text-sm/5 text-muted-foreground">{p.label}</Text><Text className="font-semibold">{p.value}</Text></View>)}</View>{children}</View>
    </View>
  )
}

export { VisitTicket, type VisitTicketProps }
