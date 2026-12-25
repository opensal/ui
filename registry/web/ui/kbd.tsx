import * as React from "react"

import { cn } from "../lib/utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd {...props} className={cn("rounded-[5px] border border-border-strong px-1.5 py-px font-sans text-xs/4 text-muted-foreground tabular-nums", className)} />
}

export { Kbd }
