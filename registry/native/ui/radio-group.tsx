import * as React from "react"
import { Pressable, View } from "react-native"

import { cn } from "../lib/utils"
import { Text } from "./text"

type RadioValue = { value?: string | null; disabled?: boolean; choose: (value: string) => void }
const RadioContext = React.createContext<RadioValue | null>(null)

type RadioGroupProps = React.ComponentProps<typeof View> & { value?: string | null; defaultValue?: string; onValueChange?: (value: string) => void; disabled?: boolean; "aria-label": string }

function RadioGroup({ value, defaultValue, onValueChange, disabled, className, ...props }: RadioGroupProps) {
  const [own, setOwn] = React.useState(defaultValue), now = value === undefined ? own : value
  return <RadioContext.Provider value={{ value: now, disabled, choose: (v) => { setOwn(v); onValueChange?.(v) } }}><View role="radiogroup" {...props} className={cn("gap-1", className)} /></RadioContext.Provider>
}

/** The words are part of the button, so the whole row is easy to press. */
function Radio({ value, disabled, className, children }: { value: string; disabled?: boolean; className?: string; children: string }) {
  const group = React.useContext(RadioContext), on = group?.value === value, off = disabled || group?.disabled
  return (
    <Pressable role="radio" aria-checked={on} aria-label={children} disabled={off} accessibilityState={{ checked: on, disabled: off }} onPress={() => group?.choose(value)} className={cn("min-h-11 flex-row items-center gap-3", className)}>
      <View className={cn("size-6.5 items-center justify-center rounded-full border border-input bg-card", on && "border-primary-hover bg-primary shadow-check", off && "border-border bg-muted")}>{on && <View className={cn("size-2.5 rounded-full bg-primary-foreground", off && "bg-muted-foreground")} />}</View>
      <Text className={cn("shrink", off && "text-muted-foreground")}>{children}</Text>
    </Pressable>
  )
}

export { Radio, RadioGroup }
