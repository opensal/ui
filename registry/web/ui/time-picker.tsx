"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { formatTime } from "../../shared/times"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"

/** One time. A taken one stays on show, crossed out. */
function SlotButton({ time, taken, selected, hour12 = true, shape, onClick }: { time: string; taken?: boolean; selected: boolean; hour12?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; onClick: () => void }) {
  return (
    <ButtonPrimitive aria-label={formatTime(time, hour12) + (taken ? ", taken" : "")} aria-pressed={selected} disabled={taken} onClick={onClick} className={cn("h-11 cursor-pointer rounded-control border border-border-strong bg-card text-sm font-medium outline-offset-1 hover:border-ring focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:border-muted disabled:bg-muted disabled:text-muted-foreground disabled:line-through aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground", usePill(shape) && "rounded-full aria-pressed:border-primary")}>
      {formatTime(time, hour12).replace(/ [AP]M$/, "")}
    </ButtonPrimitive>
  )
}

type TimeSlot = { /** "14:30" */ time: string; taken?: boolean }
type TimePickerProps = {
  slots: TimeSlot[]
  value?: string | null
  onValueChange?: (time: string) => void
  /** Always say which time zone the times are in, and how long the visit is: "30 minutes, Eastern Time". */
  note: string
  hour12?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  className?: string
}

/** Free times to choose from. Taken times stay on show, so a gap doesn't look like a mistake. */
function TimePicker({ slots, value, onValueChange, note, hour12 = true, shape, className }: TimePickerProps) {
  const id = React.useId(), parts = [{ name: "Morning", slots: slots.filter((s) => s.time < "12:00") }, { name: "Afternoon", slots: slots.filter((s) => s.time >= "12:00" && s.time < "17:00") }, { name: "Evening", slots: slots.filter((s) => s.time >= "17:00") }]
  return (
    <div className={cn("flex flex-col gap-3.5 text-sm", className)}>
      {parts.filter((p) => p.slots.length).map((p) => (
        <div key={p.name} className="flex flex-col gap-2">
          <span id={`${id}-${p.name}`} className="text-muted-foreground">{p.name}</span>
          <div role="group" aria-labelledby={`${id}-${p.name}`} className="grid grid-cols-3 gap-2">
            {p.slots.map((s) => (
              <SlotButton key={s.time} time={s.time} taken={s.taken} selected={s.time === value} hour12={hour12} shape={shape} onClick={() => onValueChange?.(s.time)} />
            ))}
          </div>
        </div>
      ))}
      <p aria-live="polite">{value && <b className="font-semibold">{formatTime(value, hour12)} </b>}<span className="text-muted-foreground">{note}</span></p>
    </div>
  )
}

export { SlotButton, TimePicker, type TimePickerProps, type TimeSlot }
