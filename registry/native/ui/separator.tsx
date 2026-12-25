import * as React from "react"
import { View } from "react-native"

import { cn } from "../lib/utils"

/** A line between two things that already read as separate. */
function Separator({ orientation = "horizontal", className, ...props }: React.ComponentProps<typeof View> & { orientation?: "horizontal" | "vertical" }) {
  return <View aria-hidden {...props} className={cn("shrink-0", orientation === "vertical" ? "h-4 w-px bg-input" : "h-px w-full bg-border", className)} />
}

export { Separator }
