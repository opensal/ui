"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from "@ui-sdk/react/checkbox"

import { cn } from "../lib/utils"

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      {...props}
      className={cn(
        "grid size-5 shrink-0 cursor-pointer place-content-center rounded-check border border-input bg-card outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-checked:border-primary-hover aria-checked:bg-primary aria-checked:text-primary-foreground aria-checked:shadow-check disabled:cursor-not-allowed disabled:border-border disabled:bg-muted",
        className as string
      )}
    >
      <CheckboxIndicator aria-hidden="true" className="block h-1.75 w-3 -translate-y-px -rotate-45 border-b-2 border-l-2 border-current" />
    </CheckboxPrimitive>
  )
}

export { Checkbox }
