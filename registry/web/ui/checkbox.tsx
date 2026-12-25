"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from "@ui-sdk/react/checkbox"

import { cn } from "../lib/utils"

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      {...props}
      className={cn(
        "grid size-5.5 shrink-0 place-content-center rounded-chip border border-input bg-card outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-checked:border-primary-hover aria-checked:bg-primary aria-checked:text-primary-foreground disabled:cursor-not-allowed disabled:bg-muted",
        className as string
      )}
    >
      <CheckboxIndicator aria-hidden="true">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 8.5l3.3 3.3L13 4.7" />
        </svg>
      </CheckboxIndicator>
    </CheckboxPrimitive>
  )
}

export { Checkbox }
