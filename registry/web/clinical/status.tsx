import * as React from "react"

import { cn } from "../lib/utils"

// Every status has a shape and a word, so color is never the only signal.
const STATUS = {
  normal: { label: "Normal", style: "px-0 text-status-normal", shape: <path d="M3 8.5l3.3 3.3L13 4.7" /> },
  high: { label: "High", style: "bg-status-high-surface text-status-high", shape: <path fill="currentColor" d="M8 3l5.8 9.8H2.2z" /> },
  low: { label: "Low", style: "bg-status-low-surface text-status-low", shape: <path fill="currentColor" d="M8 13L2.2 3.2h11.6z" /> },
  critical: { label: "Critical", style: "bg-status-critical-surface text-status-critical", shape: <path fill="currentColor" d="M8 1.5L14.5 8 8 14.5 1.5 8z" /> },
  pending: { label: "Pending review", style: "border-dashed border-status-pending-border bg-status-pending-surface text-status-pending", shape: <><circle cx="8" cy="8" r="6" /><path fill="currentColor" stroke="none" d="M8 4.5a3.5 3.5 0 0 1 0 7z" /></> },
  draft: { label: "Draft", style: "bg-status-draft-surface text-status-draft", shape: <path d="M3 13l.8-3.3 7-7 2.5 2.5-7 7z" /> },
  stale: { label: "Stale", style: "border-input text-status-stale", shape: <path d="M3 8a5 5 0 1 0 1.6-3.7L3 5.8M3 2.5v3.3h3.3" /> },
} as const

type StatusProps = React.ComponentProps<"span"> & { kind: keyof typeof STATUS }

function Status({ kind, className, children, ...props }: StatusProps) {
  const { label, style, shape } = STATUS[kind]
  return (
    <span {...props} data-slot="status" data-kind={kind} className={cn("inline-flex h-6.5 items-center gap-1.5 rounded-chip border border-transparent px-2 text-[13px] font-semibold whitespace-nowrap", style, className)}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{shape}</svg>
      {children ?? label}
    </span>
  )
}

export { Status, type StatusProps }
