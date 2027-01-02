"use client"

import * as React from "react"

import { Radio as RadioPrimitive, RadioGroup as GroupPrimitive } from "@ui-sdk/react/radio"

import { byPart, type ClockTime, type PartOfDay } from "../../shared/patient"
import { formatTime } from "../../shared/times"
import { cn } from "../lib/utils"
import { FOCUS } from "../staff/parts"
import { Icon } from "../ui/icon"

type FreeTimesProps = Omit<React.ComponentProps<"div">, "children" | "hidden" | "onChange"> & { /** The free times your server gave, like "09:40". */ times: readonly ClockTime[]; value?: ClockTime | null; onValueChange: (time: ClockTime) => void }
const SKY: Record<PartOfDay, string> = { morning: "bg-scene-dawn", afternoon: "bg-scene-sky", evening: "bg-scene-evening" }

/** Free times by the part of the day, each under its own sky. It shows what your server said is free, and never makes up a time. */
function FreeTimes({ times, value, onValueChange, className, ...props }: FreeTimesProps) {
  return (
    <div {...props} className={cn("@container/times w-full min-w-0", className)}>
      <GroupPrimitive aria-label="Free times" value={value ?? ""} onValueChange={(v: string | null) => { if (v) onValueChange(v) }} className="flex flex-col gap-3">{byPart(times).map((p) => (
        <div key={p.part} role="group" aria-label={p.label} className={cn("flex flex-col gap-3 rounded-panel p-3.5 text-base/5.5", SKY[p.part])}>
          <h3 className="flex items-center gap-2 font-semibold"><Icon icon={p.icon} size={20} />{p.label}</h3>
          <div className="grid grid-cols-3 gap-2 @max-[17rem]/times:grid-cols-2 @min-[34rem]/times:grid-cols-5">{p.times.map((t) => <RadioPrimitive key={t} value={t} aria-label={formatTime(t)} className={cn("flex min-h-11.5 cursor-pointer items-center justify-center rounded-full bg-card px-1 font-medium whitespace-nowrap hover:bg-muted data-checked:bg-primary data-checked:text-primary-foreground", FOCUS)}>{formatTime(t)}</RadioPrimitive>)}</div>
        </div>
      ))}</GroupPrimitive>
    </div>
  )
}

export { FreeTimes, type FreeTimesProps }
