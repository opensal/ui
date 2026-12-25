"use client"

import * as React from "react"
import { Radio as RadioPrimitive, RadioGroup as GroupPrimitive, RadioIndicator } from "@ui-sdk/react/radio"

import { cn } from "../lib/utils"

function RadioGroup({ className, ...props }: React.ComponentProps<typeof GroupPrimitive>) {
  return <GroupPrimitive {...props} className={cn("flex flex-col gap-2", className as string)} />
}

function Radio({ className, ...props }: React.ComponentProps<typeof RadioPrimitive>) {
  return (
    <RadioPrimitive
      {...props}
      className={cn("grid size-5 shrink-0 cursor-pointer place-content-center rounded-full border border-input bg-card outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-checked:border-primary-hover aria-checked:bg-primary aria-checked:shadow-check disabled:cursor-not-allowed disabled:border-border disabled:bg-muted", className as string)}
    >
      <RadioIndicator className="block size-2 rounded-full bg-primary-foreground" />
    </RadioPrimitive>
  )
}

export { Radio, RadioGroup }
