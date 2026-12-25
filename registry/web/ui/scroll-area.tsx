import * as React from "react"

import { cn } from "../lib/utils"

type ScrollAreaProps = React.ComponentProps<"div"> & {
  /** Names the region, because someone on a keyboard can land on it to scroll. */
  "aria-label": string
}

function ScrollArea({ className, children, ...props }: ScrollAreaProps) {
  return <div tabIndex={0} role="region" {...props} className={cn("overflow-y-auto rounded-[10px] border border-border text-sm outline-offset-2 [scrollbar-color:var(--input)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-ring", className)}>{children}</div>
}

export { ScrollArea, type ScrollAreaProps }
