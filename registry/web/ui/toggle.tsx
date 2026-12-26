"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { CheckIcon } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

type ToggleProps = Omit<React.ComponentProps<typeof ButtonPrimitive>, "onClick" | "children"> & {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  /** Shows a tick while it is on. For answers where more than one can be true, like symptoms. */
  tick?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  children?: React.ReactNode
}

/** A small button that stays on or off, for showing and hiding parts of a screen. */
function Toggle({ pressed, onPressedChange, tick, shape, className, children, ...props }: ToggleProps) {
  const pill = usePill(shape)
  return <ButtonPrimitive {...props} aria-pressed={pressed} onClick={() => onPressedChange(!pressed)} className={cn("relative inline-flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-strong px-3.25 text-[13px]/4.5 font-semibold whitespace-nowrap text-muted-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-ring aria-pressed:bg-accent aria-pressed:text-accent-foreground pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5", pill && "h-10 gap-2 bg-card px-3.5 text-sm/5 text-foreground hover:border-ring", className as string)}>{tick && pressed && <Icon icon={CheckIcon} />}{children}</ButtonPrimitive>
}

export { Toggle, type ToggleProps }
