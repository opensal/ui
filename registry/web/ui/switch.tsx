"use client"

import * as React from "react"
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"

import { cn } from "../lib/utils"

/** What changing it does, in one sentence, when that saves at once. An agent then has to ask a person first. Without it, an agent may change it freely, as part of a form that isn't saved yet. */
type SwitchProps = React.ComponentProps<typeof SwitchPrimitive> & { agentConfirm?: string }

function Switch({ className, agentConfirm, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive
      {...props}
      data-agent-confirm={agentConfirm}
      className={cn("group/switch flex h-6.5 w-11 shrink-0 cursor-pointer items-center rounded-full border border-input bg-input px-0.5 outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-ring aria-checked:border-primary aria-checked:bg-primary disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none", className as string)}
    >
      <SwitchThumb className="block size-5 rounded-full bg-primary-foreground transition-transform group-aria-checked/switch:translate-x-4.5 motion-reduce:transition-none" />
    </SwitchPrimitive>
  )
}

export { Switch }
