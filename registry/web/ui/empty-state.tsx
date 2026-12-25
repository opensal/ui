import * as React from "react"

import type { IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

type EmptyStateProps = Omit<React.ComponentProps<"div">, "title"> & {
  icon?: IconShape
  title: string
  /** Say what empty means here. "None recorded" is not the same as "none". */
  description?: React.ReactNode
}

function EmptyState({ icon, title, description, className, children, ...props }: EmptyStateProps) {
  return (
    <div {...props} className={cn("flex flex-col items-center gap-3.5 rounded-[10px] border border-dashed border-input px-5 py-6 text-center text-sm", className)}>
      {icon && <span className="flex size-13 items-center justify-center rounded-card bg-muted"><Icon icon={icon} size={28} /></span>}
      <div className="flex flex-col gap-1"><b className="text-base/5.5 font-semibold">{title}</b>{description && <span className="text-muted-foreground">{description}</span>}</div>
      {children}
    </div>
  )
}

export { EmptyState, type EmptyStateProps }
