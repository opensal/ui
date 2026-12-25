"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { cn } from "../lib/utils"

/** A small button that stays on or off, for showing and hiding parts of a screen. */
function Toggle({ pressed, onPressedChange, className, ...props }: Omit<React.ComponentProps<typeof ButtonPrimitive>, "onClick"> & { pressed: boolean; onPressedChange: (pressed: boolean) => void }) {
  return <ButtonPrimitive {...props} aria-pressed={pressed} onClick={() => onPressedChange(!pressed)} className={cn("h-8.5 cursor-pointer rounded-full border border-border-strong px-3.25 text-[13px]/4.5 font-semibold whitespace-nowrap text-muted-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-ring aria-pressed:bg-accent aria-pressed:text-accent-foreground", className as string)} />
}

export { Toggle }
