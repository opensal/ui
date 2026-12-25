import * as React from "react"
import { View } from "react-native"

import { cn } from "../lib/utils"

/** The shape of something still loading. Say "Loading" once, near it, for people who can't see it. */
function Skeleton({ tone = "strong", className, ...props }: React.ComponentProps<typeof View> & { tone?: "strong" | "soft" }) {
  return <View aria-hidden {...props} className={cn("h-3.5 rounded-sm", tone === "strong" ? "bg-border" : "bg-muted", className)} />
}

export { Skeleton }
