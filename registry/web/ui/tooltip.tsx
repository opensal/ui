"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"

import { cn } from "../lib/utils"

type TooltipProps = {
  /** A few words. Never the only place something important is written: a touch screen can't show it. */
  content: string
  side?: "top" | "bottom" | "left" | "right"
  defaultOpen?: boolean
  className?: string
  /** The button it belongs to. */
  children: React.ReactElement
}

function Tooltip({ content, side = "top", defaultOpen, className, children }: TooltipProps) {
  return (
    <TooltipPrimitive defaultOpen={defaultOpen}>
      <TooltipTrigger render={children} />
      <TooltipContent side={side} sideOffset={12} className={cn("group/tip z-50 rounded-[14px] bg-tooltip px-2.75 py-1.75 text-[13px]/4.5 font-medium text-tooltip-foreground", className)}>
        {content}
        <svg width="14" height="7" viewBox="0 0 14 7" aria-hidden="true" className="absolute top-full left-1/2 hidden -translate-x-1/2 fill-tooltip group-data-[side=top]/tip:block"><path d="M0 0h14L8 6.300a1.400 1.400 0 0 1-2 0z" /></svg>
      </TooltipContent>
    </TooltipPrimitive>
  )
}

export { Tooltip, type TooltipProps }
