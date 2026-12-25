import * as React from "react"

import { cn } from "../lib/utils"

type ProgressProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What is moving forward. Shown above the bar and read out with it. */
  label: string
  /** From 0 to `max`. Leave it out while you don't know. */
  value?: number
  max?: number
}

function Progress({ label, value, max = 100, className, ...props }: ProgressProps) {
  const id = React.useId(), part = value === undefined ? null : Math.max(0, Math.min(1, value / max)), text = part === null ? "Working" : `${Math.round(part * 100)}%`
  return (
    <div {...props} className={cn("flex flex-col gap-4 text-sm", className)}>
      <div className="flex justify-between gap-3"><span id={id} className="font-semibold">{label}</span><span className="tabular-nums">{text}</span></div>
      <div role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text} className="h-2 overflow-hidden rounded-sm bg-border">
        <div className={cn("h-full rounded-sm bg-primary", part === null && "w-1/3 animate-pulse motion-reduce:animate-none")} style={part === null ? undefined : { width: `${part * 100}%` }} />
      </div>
    </div>
  )
}

export { Progress, type ProgressProps }
