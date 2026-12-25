"use client"

import * as React from "react"
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"

import { cn } from "../lib/utils"

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive>) {
  return (
    <SwitchPrimitive
      {...props}
      className={cn("group/switch flex h-6.5 w-11 shrink-0 cursor-pointer items-center rounded-full border border-input bg-input px-0.5 outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-ring aria-checked:border-primary-hover aria-checked:bg-primary aria-checked:shadow-check disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none", className as string)}
    >
      <SwitchThumb className="block size-5 rounded-full bg-primary-foreground shadow-thumb transition-transform group-aria-checked/switch:translate-x-4.5 motion-reduce:transition-none" />
    </SwitchPrimitive>
  )
}

export { Switch }
