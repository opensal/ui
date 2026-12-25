"use client"

import * as React from "react"

import { cn } from "../lib/utils"

type ResizableProps = {
  /** Names the handle: "Resize the results list". */
  label: string
  start: React.ReactNode
  end: React.ReactNode
  /** The first panel's width, in percent. */
  defaultSize?: number
  min?: number
  max?: number
  onSizeChange?: (size: number) => void
  className?: string
}

/** Two panels side by side. Drag the handle, or focus it and use the arrow keys. */
function Resizable({ label, start, end, defaultSize = 40, min = 28, max = 62, onSizeChange, className }: ResizableProps) {
  const [size, setSize] = React.useState(defaultSize), drag = React.useRef(false)
  const set = (n: number) => { const next = Math.min(max, Math.max(min, Math.round(n))); setSize(next); onSizeChange?.(next) }
  return (
    <div className={cn("flex overflow-hidden rounded-[10px] border border-border text-sm", className)}>
      <div className="shrink-0 overflow-hidden bg-background" style={{ width: `${size}%` }}>{start}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={size}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = true }}
        onPointerMove={(e) => { if (!drag.current) return; const box = e.currentTarget.parentElement?.getBoundingClientRect(); if (box) set(((e.clientX - box.left) / box.width) * 100) }}
        onPointerUp={() => { drag.current = false }}
        onPointerCancel={() => { drag.current = false }}
        onKeyDown={(e) => { const to = { ArrowLeft: size - 4, ArrowRight: size + 4, Home: min, End: max }[e.key]; if (to !== undefined) { e.preventDefault(); set(to) } }}
        className="group/handle after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-border relative z-1 -mx-1.5 flex w-3.25 shrink-0 cursor-col-resize touch-none items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span aria-hidden="true" className="relative z-1 h-8 w-1.25 rounded-[3px] bg-input group-hover/handle:bg-ring group-focus-visible/handle:bg-ring" />
      </div>
      <div className="min-w-0 flex-1 overflow-hidden">{end}</div>
    </div>
  )
}

export { Resizable, type ResizableProps }
