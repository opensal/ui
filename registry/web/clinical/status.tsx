"use client"

import * as React from "react"

import { STATUS, statusShapes, type StatusKind } from "../../shared/status"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"

const STYLE: Record<StatusKind, string> = {
  normal: "p-0 text-status-normal",
  high: "bg-status-high-surface text-status-high",
  low: "bg-status-low-surface text-status-low",
  critical: "bg-status-critical-surface text-status-critical",
  pending: "border-dashed border-status-pending-border bg-status-pending-surface text-status-pending",
  draft: "bg-status-draft-surface text-status-draft",
  stale: "border-input text-status-stale",
}

type StatusProps = React.ComponentProps<"span"> & { kind: StatusKind; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape }

/** One line where there is room. Long words go on to a second line, and are never cut off. */
function Status({ kind, shape, className, children, ...props }: StatusProps) {
  return (
    <span {...props} data-slot="status" data-kind={kind} className={cn("inline-flex h-fit min-h-6.5 w-max max-w-full shrink-0 items-center gap-1.5 rounded-chip border border-transparent py-0.75 pr-2.25 pl-2 text-[13px]/4.5 font-semibold", usePill(shape) && "rounded-full pr-2.75 pl-2.25", STYLE[kind], className)}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {statusShapes(kind).map(({ d, solid, line, cut }) => <path key={d} d={d} fill={solid ? "currentColor" : "none"} stroke={cut ? "var(--status-critical-surface)" : line ? "currentColor" : "none"} strokeWidth={line} />)}
      </svg>
      <span className="min-w-0 wrap-break-word">{children ?? STATUS[kind].label}</span>
    </span>
  )
}

export { Status, type StatusProps }
