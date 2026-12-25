"use client"

import * as React from "react"
import { Slider as SliderPrimitive, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"

import { cn } from "../lib/utils"

type SliderProps = {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
  className?: string
  /** A mark every this many steps under the track. Every `longTick` marks, one is longer. */
  ticks?: number
  longTick?: number
  "aria-label"?: string
}

const THUMB = 22

function Slider({ className, ticks, longTick = 5, "aria-label": label, min = 0, max = 100, onValueChange, ...props }: SliderProps) {
  const marks = ticks ? Array.from({ length: Math.floor((max - min) / ticks) + 1 }, (_, i) => i) : []
  return (
    <SliderPrimitive {...props} min={min} max={max} thumbAlignment="edge" onValueChange={(next: number | number[]) => onValueChange?.(Array.isArray(next) ? next[0] : next)} className={cn("w-full data-disabled:opacity-50", className)}>
      <SliderControl className="flex h-7 cursor-pointer touch-none items-center">
        <SliderTrack className="relative h-1.5 w-full rounded-[3px] bg-border-strong">
          <SliderThumb aria-label={label} className="box-border size-5.5 rounded-full border-3 border-card bg-primary shadow-knob has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring" />
        </SliderTrack>
      </SliderControl>
      {marks.length > 1 && (
        <span aria-hidden="true" data-ticks="" className="relative block h-2.5" style={{ marginInline: THUMB / 2 - 1 }}>
          {marks.map((i) => <span key={i} className={cn("absolute top-0 -ml-px w-px bg-input", i % longTick ? "h-1.25" : "h-2")} style={{ left: `${(i / (marks.length - 1)) * 100}%` }} />)}
        </span>
      )}
    </SliderPrimitive>
  )
}

export { Slider, type SliderProps }
