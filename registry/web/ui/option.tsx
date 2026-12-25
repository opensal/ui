import * as React from "react"

import { cn } from "../lib/utils"

/** A checkbox, radio or switch with its words. Pressing anywhere on the row works. */
function Option({ className, ...props }: React.ComponentProps<"label">) {
  return <label {...props} data-slot="option" className={cn("flex min-h-7 cursor-pointer items-center gap-2.5 text-sm has-disabled:cursor-not-allowed has-disabled:text-muted-foreground", className)} />
}

export { Option }
