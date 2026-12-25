import * as React from "react"
import * as CheckboxPrimitive from "@rn-primitives/checkbox"

import { cn } from "../lib/utils"

// The box is 26 points. The extra touch area brings it to 44.
const TOUCH = { top: 9, right: 9, bottom: 9, left: 9 }

function Checkbox({ className, checked, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      hitSlop={TOUCH}
      {...props}
      checked={checked}
      className={cn("size-6.5 shrink-0 items-center justify-center rounded-chip border border-input bg-card", checked && "border-primary-hover bg-primary shadow-check", props.disabled && "border-border bg-muted", className)}
    >
      <CheckboxPrimitive.Indicator className="h-1.75 w-3 -translate-y-px -rotate-45 border-b-2 border-l-2 border-primary-foreground" />
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
