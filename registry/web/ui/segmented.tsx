"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { cn } from "../lib/utils"

type SegmentedProps<T extends string> = {
  options: { value: T; label: string; count?: number }[]
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  "aria-label": string
  className?: string
}

/** Two to four short choices that change what is shown. For a form answer, use a radio group. */
function Segmented<T extends string>({ options, value, defaultValue, onValueChange, className, ...props }: SegmentedProps<T>) {
  const [own, setOwn] = React.useState(defaultValue ?? options[0]?.value), now = value ?? own
  return (
    <div role="group" {...props} className={cn("flex gap-0.75 rounded-[10px] bg-muted p-0.75", className)}>
      {options.map((o) => (
        <ButtonPrimitive key={o.value} aria-pressed={o.value === now} onClick={() => { setOwn(o.value); onValueChange?.(o.value) }} className="h-8.5 flex-1 cursor-pointer rounded-chip px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-segment aria-pressed:text-foreground aria-pressed:shadow-segment">
          {o.count === undefined ? o.label : <>{`${o.label} `}<span className="font-normal tabular-nums">{o.count}</span></>}
        </ButtonPrimitive>
      ))}
    </div>
  )
}

export { Segmented, type SegmentedProps }
