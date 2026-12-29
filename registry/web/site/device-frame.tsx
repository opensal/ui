import * as React from "react"

import { cn } from "../lib/utils"

type DeviceFrameProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What is drawn around it. */
  kind?: "phone" | "tablet" | "browser"
  /** The words in a browser's address bar. */
  address?: string
  children: React.ReactNode
}
/** A phone, a tablet or a browser window around a picture or a live screen. Give it a width. */
function DeviceFrame({ kind = "phone", address, className, children, ...props }: DeviceFrameProps) {
  if (kind === "browser") return (
    <div {...props} className={cn("flex max-w-full flex-col overflow-hidden rounded-[18px] border border-border-strong bg-background text-foreground", className)}>
      {address && <div className="flex h-10.5 shrink-0 items-center gap-2 border-b border-border px-3.5 text-sm text-muted-foreground"><span aria-hidden="true" className="flex gap-1.5"><i className="size-2.25 rounded-full bg-border-strong" /><i className="size-2.25 rounded-full bg-border-strong" /></span><span className="truncate">{address}</span></div>}
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  )
  return <div {...props} className={cn("max-w-full shrink-0 overflow-hidden border-device bg-background text-foreground dark:border-border-strong", kind === "phone" ? "rounded-[42px] border-8" : "rounded-[28px] border-10", className)}>{children}</div>
}

export { DeviceFrame, type DeviceFrameProps }
