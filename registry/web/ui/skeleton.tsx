import * as React from "react"

import { cn } from "../lib/utils"

/** The shape of something still loading. Say "Loading" once, near it, for people who can't see it. */
function Skeleton({ tone = "strong", className, ...props }: React.ComponentProps<"span"> & { tone?: "strong" | "soft" }) {
  return <span aria-hidden="true" {...props} className={cn("block h-3.5 rounded-sm", tone === "strong" ? "bg-border" : "bg-muted", className)} />
}

export { Skeleton }
