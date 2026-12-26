import * as React from "react"
import { Pressable, View } from "react-native"

import { CheckIcon } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type ChoiceListProps<T extends string | number> = { "aria-label": string; options: { value: T; label: string }[]; /** Null when nothing is chosen yet. */ value: T | null; onValueChange: (value: T) => void; columns?: 1 | 2; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string }

/** Big answers for a thumb. It never picks one for the person. */
function ChoiceList<T extends string | number>({ options, value, onValueChange, columns = 1, shape, className, ...props }: ChoiceListProps<T>) {
  const pill = usePill(shape), rows = columns === 1 ? options.map((o) => [o]) : options.flatMap((_, i) => (i % 2 ? [] : [options.slice(i, i + 2)]))
  return (
    <View role="radiogroup" {...props} className={cn(columns === 1 ? "gap-2.5" : "gap-2", className)}>
      {rows.map((row) => <View key={row[0].value} className="flex-row gap-2">{row.map((o) => { const on = o.value === value; return (
        <Pressable key={o.value} role="radio" aria-checked={on} accessibilityState={{ checked: on }} aria-label={o.label} onPress={() => onValueChange(o.value)} className={cn("min-h-13 flex-1 flex-row items-center gap-3 rounded-control-lg border border-input bg-card px-5 py-2 active:bg-muted", pill && "rounded-[26px]", on && "border-accent-foreground bg-accent active:bg-accent")}>
          <Text className={cn("flex-1 font-medium", on && "font-semibold text-accent-foreground")}>{o.label}</Text>{on && columns === 1 && <Icon icon={CheckIcon} color="accentForeground" strokeWidth={2} />}
        </Pressable>) })}{row.length < columns && <View className="flex-1" />}</View>)}
    </View>
  )
}
/** How far along they are, as a bar and in words. */
function StepProgress({ step, count, children }: { step: number; count: number; children: string }) {
  return <View className="gap-2 px-1"><View accessible role="progressbar" aria-label={children} accessibilityValue={{ min: 0, max: count, now: step }} className="h-2 overflow-hidden rounded-sm bg-border"><View className="h-full rounded-sm bg-primary" style={{ width: `${(step / count) * 100}%` }} /></View><Text className="text-muted-foreground">{children}</Text></View>
}

export { ChoiceList, StepProgress, type ChoiceListProps }
