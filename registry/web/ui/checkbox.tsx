"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from "@ui-sdk/react/checkbox"

import { cn } from "../lib/utils"

/** What changing it does, in one sentence, when that saves at once. An agent then has to ask a person first. Without it, an agent may change it freely, as part of a form that isn't saved yet. */
type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive> & { agentConfirm?: string }

function Checkbox({ className, agentConfirm, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive
      {...props}
      data-agent-confirm={agentConfirm}
      className={cn(
        "grid size-5 shrink-0 cursor-pointer place-content-center rounded-check border border-input bg-card outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-checked:border-primary aria-checked:bg-primary aria-checked:text-primary-foreground disabled:cursor-not-allowed disabled:border-border disabled:bg-muted",
        className as string
      )}
    >
      <CheckboxIndicator aria-hidden="true" className="block h-1.75 w-3 -translate-y-px -rotate-45 border-b-2 border-l-2 border-current" />
    </CheckboxPrimitive>
  )
}

export { Checkbox }
