import * as React from "react"

import type { IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

const TONE = { accent: "bg-accent text-accent-foreground", draft: "bg-status-draft-surface text-status-draft", pending: "border-dashed border-status-pending-border bg-status-pending-surface text-status-pending", outline: "border-input text-status-draft" }

/** A label the size of a status, for words that are not one of the seven statuses. */
function Tag({ tone = "accent", icon, className, children, ...props }: React.ComponentProps<"span"> & { tone?: keyof typeof TONE; icon?: IconShape }) {
  return <span {...props} data-slot="tag" className={cn("inline-flex h-6.5 items-center gap-1.5 rounded-chip border border-transparent pr-2.25 pl-2 text-[13px]/4.5 font-semibold whitespace-nowrap", TONE[tone], className)}>{icon && <Icon icon={icon} size={14} strokeWidth={2} />}{children}</span>
}

export { Tag }
