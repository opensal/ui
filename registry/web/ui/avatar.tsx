"use client"

import * as React from "react"

import { UserIcon } from "../../shared/icons"
import { initialsOf } from "../../shared/names"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

type AvatarProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Read out by a screen reader, and the source of the initials. Leave it out for an unknown person. */
  name?: string
  /** Use when the name's own initials aren't the right two letters. */
  initials?: string
  src?: string
  size?: "sm" | "default" | "lg"
  tone?: "neutral" | "accent"
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
}

const SIZE = { sm: "size-9 rounded-[10px] text-[13px]", default: "size-10 rounded-control-lg text-sm", lg: "size-14 rounded-2xl text-xl/5" }

function Avatar({ name, initials, src, size = "default", tone = "neutral", shape, className, ...props }: AvatarProps) {
  const [broken, setBroken] = React.useState(false), letters = initials ?? (name ? initialsOf(name) : "")
  return (
    <span role="img" aria-label={name || "Unknown person"} {...props} className={cn("flex shrink-0 items-center justify-center overflow-hidden font-semibold", SIZE[size], usePill(shape) && "rounded-full", tone === "accent" ? "bg-accent text-accent-foreground" : "bg-status-draft-surface text-status-draft", className)}>
      {src && !broken ? <img src={src} alt="" onError={() => setBroken(true)} className="size-full object-cover" /> : letters || <Icon icon={UserIcon} size={20} />}
    </span>
  )
}

export { Avatar, type AvatarProps }
