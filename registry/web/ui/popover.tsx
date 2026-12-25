"use client"

import * as React from "react"
import { Popover, PopoverClose, PopoverContent as ContentPrimitive, PopoverTitle as TitlePrimitive, PopoverTrigger } from "@ui-sdk/react/popover"

import { cn } from "../lib/utils"
import { floating } from "./menu-style"

function PopoverContent({ className, sideOffset = 10, align = "start", ...props }: React.ComponentProps<typeof ContentPrimitive>) {
  return <ContentPrimitive sideOffset={sideOffset} align={align} {...props} className={cn(floating, "z-50 flex w-75 flex-col gap-2 p-4 outline-none", className as string)} />
}

function PopoverTitle({ className, ...props }: React.ComponentProps<typeof TitlePrimitive>) {
  return <TitlePrimitive {...props} className={cn("text-sm font-semibold", className as string)} />
}

export { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger }
