"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { plotLine, type PlainPoint } from "../../shared/patient"
import { cn } from "../lib/utils"
import { FOCUS } from "../staff/parts"

type TrendLineProps = { /** What it shows: "LDL cholesterol". */ label: string; points: PlainPoint[]; className?: string }

/** A few values over time. Press one to read it in words under the line. */
function TrendLine({ label, points, className }: TrendLineProps) {
  const [picked, pick] = React.useState<number | null>(null), at = picked !== null && picked < points.length ? picked : points.length - 1, dots = plotLine(points)
  if (!points.length) return <p className="text-base/5.5 text-muted-foreground">Nothing measured yet</p>
  return (
    <div role="group" aria-label={label} className={cn("flex w-full min-w-0 flex-col gap-3 text-base/5.5", className)}>
      <div className="relative h-37.5"><svg aria-hidden="true" viewBox="0 0 100 150" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d={dots.map((d, i) => `${i ? "L" : "M"}${d.x} ${d.y}`).join("")} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>
        {points.map((p, i) => <ButtonPrimitive key={`${p.label}-${i}`} type="button" aria-label={`${p.label}: ${p.words}`} aria-pressed={i === at} onClick={() => pick(i)} className={cn("absolute inset-y-0 w-11 -translate-x-1/2 cursor-pointer rounded-inset", FOCUS)} style={{ left: `${dots[i].x}%` }}><span className={cn("absolute left-1/2 -translate-1/2 rounded-full border-2 border-card bg-primary", i === at ? "size-5.5" : "size-4")} style={{ top: dots[i].y }} /><span className="absolute -inset-x-2 bottom-0 truncate text-center text-[13px]/4.5 text-muted-foreground">{p.label}</span></ButtonPrimitive>)}
      </div>
      <p role="status" className="font-semibold">{`${points[at].label}: ${points[at].words}`}</p>
    </div>
  )
}

export { TrendLine, type TrendLineProps }
