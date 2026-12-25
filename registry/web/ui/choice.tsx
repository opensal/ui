"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"

type ChoiceProps = Omit<React.ComponentProps<typeof ButtonPrimitive>, "children"> & { selected: boolean; children: React.ReactNode }

/** One of a few big choices, with a line about each. */
function ChoiceCard({ selected, detail, className, children, ...props }: ChoiceProps & { detail?: string }) {
  return (
    <ButtonPrimitive {...props} aria-pressed={selected} className={cn("flex min-h-15 cursor-pointer flex-col items-start justify-center gap-0.5 rounded-control-lg border border-border-strong bg-card px-3.5 py-2 text-left text-sm outline-offset-1 hover:border-ring focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:border-muted disabled:bg-muted disabled:text-muted-foreground aria-pressed:border-ring aria-pressed:bg-accent aria-pressed:inset-ring aria-pressed:inset-ring-ring", usePill() && (detail ? "rounded-[22px] px-4.5" : "rounded-full px-5"), className as string)}>
      <b className="font-semibold">{children}</b>{detail && <span className="text-muted-foreground">{detail}</span>}
    </ButtonPrimitive>
  )
}

/** One row of a short list where one is chosen. */
function ChoiceRow({ selected, detail, className, children, ...props }: ChoiceProps & { detail?: string }) {
  return (
    <ButtonPrimitive {...props} aria-pressed={selected} className={cn("flex min-h-10.5 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium outline-offset-1 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted-foreground aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-accent-foreground", usePill() && "rounded-full px-3.5", className as string)}>
      <span className="flex-1">{children}</span>{detail && <span className="text-muted-foreground">{detail}</span>}
    </ButtonPrimitive>
  )
}

export { ChoiceCard, ChoiceRow }
