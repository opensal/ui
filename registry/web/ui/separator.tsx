import * as React from "react"

import { cn } from "../lib/utils"

/** A line between two things that already read as separate. */
function Separator({ orientation = "horizontal", className, ...props }: React.ComponentProps<"span"> & { orientation?: "horizontal" | "vertical" }) {
  return <span aria-hidden="true" {...props} className={cn("block shrink-0", orientation === "vertical" ? "h-4 w-px bg-input" : "h-px w-full bg-border", className)} />
}

export { Separator }
