import * as React from "react"

import { AlertCircleIcon, CheckIcon, InfoIcon, type IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

type AlertProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** A problem interrupts a screen reader. Information doesn't. */
  variant?: "info" | "success" | "destructive"
  title?: React.ReactNode
  icon?: IconShape
}

function Alert({ variant = "info", title, icon, className, children, ...props }: AlertProps) {
  const problem = variant === "destructive", good = variant === "success"
  return (
    <div role={problem ? "alert" : good ? "status" : "note"} {...props} className={cn("flex gap-2.5 rounded-[10px] px-3.5 py-3.25 text-sm text-foreground", problem ? "bg-destructive-surface" : good ? "bg-status-normal-surface" : "bg-accent", className)}>
      <Icon icon={icon ?? (problem ? AlertCircleIcon : good ? CheckIcon : InfoIcon)} size={20} className={problem ? "text-destructive" : good ? "text-status-normal" : "text-accent-foreground"} />
      <span className="min-w-0 flex-1 text-pretty">{title && <b className="font-semibold">{title}</b>}{typeof children === "string" && title ? ` ${children}` : <>{title && children ? " " : null}{children}</>}</span>
    </div>
  )
}

export { Alert, type AlertProps }
