import * as React from "react"
import { Pressable, TextInput, View } from "react-native"

import { digits } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Text } from "../ui/text"

type CodeInputProps = {
  value: string
  onChange: (code: string) => void
  /** How many numbers. */
  length?: number
  label?: string
  invalid?: boolean
  disabled?: boolean
  /** All of them are there. */
  onFull?: (code: string) => void
  autoFocus?: boolean
  className?: string
}

/** Boxes for a code. There is one real field behind them, so the phone can suggest the code and a screen reader hears one field. */
function CodeInput({ value, onChange, length = 6, label = "Six-number code", invalid, disabled, onFull, autoFocus, className }: CodeInputProps) {
  const field = React.useRef<React.ComponentRef<typeof TextInput>>(null), [focus, setFocus] = React.useState(false), at = Math.min(value.length, length - 1)
  const type = (text: string) => { const next = digits(text, length); onChange(next); if (next.length === length && next !== value) onFull?.(next) }
  return (
    <View className={cn("w-full max-w-100", className)}>
      <Pressable accessible={false} importantForAccessibility="no" aria-hidden onPress={() => field.current?.focus()} className="flex-row gap-2">
        {Array.from({ length }, (_, i) => <View key={i} className={cn("h-15 min-w-0 flex-1 items-center justify-center rounded-[18px] border border-input bg-card", focus && i === at && "border-2 border-ring", invalid && "border-destructive", disabled && "bg-muted")}><Text allowFontScaling={false} className="text-2xl font-semibold tabular-nums">{value[i] ?? ""}</Text></View>)}
      </Pressable>
      <TextInput ref={field} value={value} onChangeText={type} editable={!disabled} autoFocus={autoFocus} accessibilityLabel={label} aria-invalid={invalid} keyboardType="number-pad" inputMode="numeric" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={length + 4} caretHidden onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} className="absolute inset-0 bg-transparent text-transparent opacity-2" />
    </View>
  )
}

export { CodeInput, type CodeInputProps }
