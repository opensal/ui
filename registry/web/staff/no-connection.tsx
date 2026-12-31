"use client"

import * as React from "react"

import { PhoneIcon } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { NoCloudIcon } from "../../shared/staff-icons"
import { cn } from "../lib/utils"
import { Button, buttonVariants } from "../ui/button"
import { Icon } from "../ui/icon"

type NoConnectionProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  title?: string
  detail?: string
  /** What is still on the page and not saved: "Your note for Rowan". Only say so when it is. */
  unsaved?: string
  onRetry?: () => unknown
  /** The clinic's number, for what can't wait. */
  phone?: string
}

/** The page when there is no connection. It says what can't be opened, and what is still safe. */
function NoConnection({ title = "No connection", detail = "Charts are never kept on this device, so they can’t be opened now. They come back by themselves.", unsaved, onRetry, phone, className, ...props }: NoConnectionProps) {
  const id = React.useId(), pill = usePill()
  return (
    <section aria-labelledby={id} {...props} className={cn("mx-auto flex w-full max-w-100 min-w-0 flex-col items-center gap-4 py-8 text-center text-base/5.5 text-foreground", className)}>
      <span aria-hidden="true" className="flex size-28 items-center justify-center rounded-full bg-muted text-muted-foreground"><Icon icon={NoCloudIcon} size={52} strokeWidth={1.3} /></span>
      <div className="flex flex-col gap-1.5"><h2 id={id} className="text-[28px]/8.5 font-semibold tracking-[-0.7px]">{title}</h2><p className="text-pretty text-muted-foreground">{detail}</p></div>
      {unsaved && <p className="w-full rounded-card border border-border bg-card px-4 py-3.5 text-left text-pretty"><b className="font-semibold">{unsaved} is still here.</b> It is not saved yet. Keep this open.</p>}
      <div className="flex w-full flex-col gap-2.5">{onRetry && <Button size="lg" onClick={onRetry}>Try again</Button>}{phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={cn(buttonVariants({ variant: "secondary", size: "lg" }), pill && "rounded-full px-6")}><Icon icon={PhoneIcon} size={20} />Call the clinic</a>}</div>
    </section>
  )
}

/** One line on top of the app while there is no connection. It comes and goes by itself. */
function ConnectionBar({ online, children = "Nothing new can be opened or sent.", className }: { /** From `useOnline`, or your own check. */ online: boolean; children?: string; className?: string }) {
  return <div role="status" className={cn("w-full", className)}>{!online && <p className="flex items-center gap-2.5 bg-status-pending-surface px-4 py-2.5 text-[15px]/5 text-status-pending md:px-6"><Icon icon={NoCloudIcon} size={20} /><span className="min-w-0 text-pretty"><b className="font-semibold">No connection.</b> {children}</span></p>}</div>
}

const listen = (tell: () => void) => { window.addEventListener("online", tell); window.addEventListener("offline", tell); return () => { window.removeEventListener("online", tell); window.removeEventListener("offline", tell) } }
/** Whether the device says it has a connection. It can be wrong the other way: your server may still not answer. */
const useOnline = () => React.useSyncExternalStore(listen, () => navigator.onLine, () => true)

export { ConnectionBar, NoConnection, useOnline, type NoConnectionProps }
