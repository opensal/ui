import * as React from "react"
import { View } from "react-native"

import { cn } from "../lib/utils"

type SliderProps = { value?: number; defaultValue?: number; onValueChange?: (value: number) => void; min?: number; max?: number; step?: number; disabled?: boolean; className?: string; /** How a screen reader says a value: "4 out of 10". */ format?: (value: number) => string; "aria-label": string }

const THUMB = 28

/** Drag it, tap the track, or swipe up and down with a screen reader. */
function Slider({ value, defaultValue, onValueChange, min = 0, max = 100, step = 1, disabled, className, format = String, "aria-label": label }: SliderProps) {
  const [own, setOwn] = React.useState(defaultValue ?? min), [width, setWidth] = React.useState(0), now = value ?? own, part = max === min ? 0 : (now - min) / (max - min)
  const set = (next: number) => { const v = Math.min(max, Math.max(min, Number((min + Math.round((next - min) / step) * step).toFixed(6)))); if (v !== now) { setOwn(v); onValueChange?.(v) } }
  const from = (x: number) => { if (width > THUMB) set(min + ((x - THUMB / 2) / (width - THUMB)) * (max - min)) }
  return (
    <View
      accessible
      role="slider"
      accessibilityRole="adjustable"
      aria-label={label}
      aria-disabled={disabled}
      accessibilityValue={{ min, max, now, text: format(now) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => { if (!disabled) set(now + (e.nativeEvent.actionName === "increment" ? step : -step)) }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => from(e.nativeEvent.locationX)}
      onResponderMove={(e) => from(e.nativeEvent.locationX)}
      className={cn("h-11 justify-center", disabled && "opacity-50", className)}
    >
      <View pointerEvents="none" className="h-1.5 rounded-[3px] bg-border-strong" />
      <View pointerEvents="none" className="absolute rounded-full border-3 border-card bg-primary shadow-knob" style={{ width: THUMB, height: THUMB, left: part * Math.max(0, width - THUMB) }} />
    </View>
  )
}

export { Slider, type SliderProps }
