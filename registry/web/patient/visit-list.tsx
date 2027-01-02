"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { VISIT_TONES, type BookedVisit } from "../../shared/patient"
import { cn } from "../lib/utils"
import { FOCUS, TINT } from "../staff/parts"

type VisitListProps = Omit<React.ComponentProps<"ul">, "children"> & { visits: BookedVisit[]; onOpen: (visit: BookedVisit) => unknown }

/** Visits with the day in front, the way people look for them. */
function VisitList({ visits, onOpen, className, ...props }: VisitListProps) {
  return (
    <ul aria-label="Visits" {...props} className={cn("flex w-full min-w-0 flex-col gap-3 text-base/5.5", className)}>{visits.map((v) => {
      const hue = TINT[v.hue ?? "blue"], tone = VISIT_TONES[v.tone ?? "quiet"]
      return (
        <li key={v.id}><ButtonPrimitive type="button" onClick={() => void onOpen(v)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-panel border border-border bg-card p-3 text-left hover:bg-muted", FOCUS)}>
          <span className={cn("flex h-15 w-13.5 shrink-0 flex-col items-center justify-center rounded-[17px] font-medium", hue.surface, hue.text)}><span className="text-[13px]/4">{v.month}</span> <span className="text-[21px]/6.25 font-semibold">{v.day}</span></span>
          <span className="min-w-0 flex-1"><span className="block font-semibold wrap-anywhere">{v.title}</span>{v.detail && <span className="block text-sm/5 text-muted-foreground">{v.detail}</span>}<span className="block text-sm/5 font-medium">{v.time}</span></span>
          {v.status && <span className={cn("shrink-0 rounded-full px-2.5 py-0.75 text-sm/5 font-medium", ...tone)}>{v.status}</span>}
        </ButtonPrimitive></li>
      )
    })}</ul>
  )
}

export { VisitList, type VisitListProps }
