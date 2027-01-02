import * as React from "react"
import { View } from "react-native"

import { cn } from "../lib/utils"
import { Text } from "../ui/text"

type WhoPaysProps = { /** "You pay about", "You owe", "Left to pay" */ label: string; /** Already written out, like "$45.00". */ amount: string; badge?: React.ReactNode; /** Shares of the whole, in any unit, such as cents. */ insurance: number; you: number; lines: { label: string; amount: string }[]; note?: string; className?: string }

/** What a visit costs and who pays which part. The amounts come from your server, and it never adds them up itself. */
function WhoPays({ label, amount, badge, insurance, you, lines, note, className }: WhoPaysProps) {
  return (
    <View className={cn("gap-3 rounded-card border border-border bg-card p-4", className)}>
      <View className="flex-row items-center justify-between gap-3"><View accessible><Text className="text-muted-foreground">{label}</Text><Text className="text-[31px]/9 font-semibold tracking-[-0.4px]">{amount}</Text></View>{badge}</View>
      <View aria-hidden className="h-5.5 flex-row gap-1">{insurance > 0 && <View className="rounded-md bg-green-soft" style={{ flexGrow: insurance, flexBasis: 0 }} />}{you > 0 && <View className="rounded-md bg-primary" style={{ flexGrow: you, flexBasis: 0 }} />}</View>
      <View className="flex-row gap-4">{insurance > 0 && <View className="flex-row items-center gap-1.5"><View aria-hidden className="size-3 rounded-sm bg-green-soft" /><Text className="text-sm/5">Insurance</Text></View>}{you > 0 && <View className="flex-row items-center gap-1.5"><View aria-hidden className="size-3 rounded-sm bg-primary" /><Text className="text-sm/5">You</Text></View>}</View>
      {lines.map((l) => <View key={l.label} accessible className="flex-row justify-between gap-4"><Text className="shrink text-muted-foreground">{l.label}</Text><Text className="font-medium">{l.amount}</Text></View>)}
      {note && <Text className="text-sm/5 text-muted-foreground">{note}</Text>}
    </View>
  )
}

export { WhoPays, type WhoPaysProps }
