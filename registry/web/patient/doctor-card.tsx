"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { ChevronRightIcon } from "../../shared/icons"
import { initialsOf } from "../../shared/names"
import type { ClockTime } from "../../shared/patient"
import type { Someone } from "../../shared/staff"
import { formatTime } from "../../shared/times"
import { cn } from "../lib/utils"
import { FOCUS, TINT } from "../staff/parts"
import { Icon } from "../ui/icon"

type DoctorCardProps = Omit<React.ComponentProps<"article">, "children" | "hidden"> & Someone & { /** "Family medicine, 0.8 mi" */ detail: string; /** "Free today" */ when?: string; /** The next free times, like "15:00". */ times?: readonly ClockTime[]; onOpen: () => unknown; onTime?: (time: ClockTime) => unknown }

/** A doctor with their next free times, so one press starts a booking. */
function DoctorCard({ name, picture, hue = "blue", detail, when, times = [], onOpen, onTime, className, ...props }: DoctorCardProps) {
  return (
    <article aria-label={name} {...props} className={cn("w-full min-w-0 overflow-hidden rounded-panel border border-border bg-card text-base/5.5", className)}>
      <ButtonPrimitive type="button" onClick={() => void onOpen()} className={cn("flex min-h-23 w-full cursor-pointer items-center gap-3 rounded-t-panel px-3.5 pt-3 pb-2 text-left -outline-offset-4! hover:bg-muted", FOCUS)}>
        <span aria-hidden="true" className={cn("flex h-18 w-16 shrink-0 justify-center overflow-hidden rounded-[18px] text-xl font-semibold [&>img]:size-full [&>img]:object-cover [&>svg]:h-auto [&>svg]:w-[90%]", TINT[hue].soft, TINT[hue].text, picture ? "items-end" : "items-center")}>{picture ?? initialsOf(name)}</span>
        <span className="min-w-0 flex-1"><span className="block text-[17px]/6 font-semibold wrap-anywhere">{name}</span><span className="block text-muted-foreground">{detail}</span>{when && <span className="block text-sm/5 font-medium">{when}</span>}</span><Icon icon={ChevronRightIcon} size={18} className="shrink-0 text-muted-foreground" />
      </ButtonPrimitive>
      {times.length > 0 && onTime && <ul aria-label="Next free times" className="flex gap-2 overflow-x-auto px-3.5 pt-1 pb-3.5 [scrollbar-width:none]">{times.map((t) => <li key={t} className="shrink-0"><ButtonPrimitive type="button" aria-label={`${formatTime(t)} with ${name}`} onClick={() => void onTime(t)} className={cn("min-h-11 cursor-pointer rounded-full bg-accent px-3.75 font-semibold whitespace-nowrap text-accent-foreground hover:bg-muted", FOCUS)}>{formatTime(t)}</ButtonPrimitive></li>)}</ul>}
    </article>
  )
}

export { DoctorCard, type DoctorCardProps }
