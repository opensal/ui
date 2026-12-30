"use client"

import * as React from "react"

import { STATUS, statusShapes, type StatusKind } from "../../shared/status"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"

const STYLE: Record<StatusKind, string> = {
  normal: "p-0 text-status-normal lg:p-0",
  high: "bg-status-high-surface text-status-high",
  low: "bg-status-low-surface text-status-low",
  critical: "bg-status-critical-surface text-status-critical",
  pending: "border-dashed border-status-pending-border bg-status-pending-surface text-status-pending",
  draft: "bg-status-draft-surface text-status-draft",
  stale: "border-input text-status-stale",
}

/** 22 px high on a phone and a tablet, and 26 on a computer. Long words go on to a second line, and one word is never cut in two. */
const BOX = "inline-flex h-fit w-max max-w-full min-w-min shrink-0 items-center rounded-chip border border-transparent font-semibold"
const SMALL = "min-h-5.5 gap-1 py-0.5 pr-2 pl-1.5 text-xs/4 [&>svg]:size-3", LARGE = "lg:min-h-6.5 lg:gap-1.5 lg:py-0.75 lg:pr-2.25 lg:pl-2 lg:text-[13px]/4.5 lg:[&>svg]:size-3.5"
/** The classes of the box, for something that has to look like a status. */
const statusBox = (pill: boolean, size?: "sm") => cn(BOX, SMALL, size !== "sm" && LARGE, pill && "rounded-full pr-2.25 pl-1.75", pill && size !== "sm" && "lg:pr-2.75 lg:pl-2.25")

type StatusProps = React.ComponentProps<"span"> & { kind: StatusKind; /** Small on a computer too, for a tight place such as a tile. */ size?: "sm"; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape }

function Status({ kind, size, shape, className, children, ...props }: StatusProps) {
  return (
    <span {...props} data-slot="status" data-kind={kind} className={cn(statusBox(usePill(shape), size), STYLE[kind], className)}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {statusShapes(kind).map(({ d, solid, line, cut }) => <path key={d} d={d} fill={solid ? "currentColor" : "none"} stroke={cut ? "var(--status-critical-surface)" : line ? "currentColor" : "none"} strokeWidth={line} />)}
      </svg>
      <span className="min-w-min">{children ?? STATUS[kind].label}</span>
    </span>
  )
}

export { Status, statusBox, type StatusProps }
