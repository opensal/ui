"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { CloseIcon, type IconShape } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

const TONE = { neutral: "bg-status-draft-surface text-status-draft", accent: "bg-accent text-accent-foreground", draft: "bg-status-draft-surface text-status-draft", pending: "border-dashed border-status-pending-border bg-status-pending-surface text-status-pending", outline: "border-input text-status-draft" }

type TagProps = React.ComponentProps<"span"> & {
  tone?: keyof typeof TONE
  icon?: IconShape
  /** Adds a small button that takes the tag away. Give the tag plain words, because the button says them: "Remove Dr. Test". */
  onRemove?: () => unknown
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
}

/** A label the size of a status, for words that are not one of the seven statuses. */
function Tag({ tone = "accent", icon, onRemove, shape, className, children, ...props }: TagProps) {
  const pill = usePill(shape)
  return (
    <span {...props} data-slot="tag" className={cn("inline-flex h-6.5 items-center gap-1.5 rounded-chip border border-transparent pr-2.25 pl-2 text-[13px]/4.5 font-semibold whitespace-nowrap", TONE[tone], pill && (icon ? "rounded-full pr-2.75 pl-2.25" : "rounded-full px-2.75"), onRemove && "gap-1 pr-0.75", className)}>
      {icon && <Icon icon={icon} size={14} strokeWidth={2} />}{children}
      {onRemove && <ButtonPrimitive aria-label={typeof children === "string" ? `Remove ${children}` : "Remove"} onClick={() => onRemove()} className={cn("relative flex size-4.5 cursor-pointer items-center justify-center rounded-[5px] outline-offset-1 hover:bg-border-strong focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-3.25", pill && "rounded-full")}><Icon icon={CloseIcon} size={14} strokeWidth={2} /></ButtonPrimitive>}
    </span>
  )
}

export { Tag, type TagProps }
