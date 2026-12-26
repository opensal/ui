"use client"

import * as React from "react"
import { Dialog, DialogBackdrop, DialogClose, DialogContent as ContentPrimitive, DialogDescription as DescriptionPrimitive, DialogTitle as TitlePrimitive, DialogTrigger } from "@ui-sdk/react/dialog"

import { cn } from "../lib/utils"

const panel = "fixed z-50 m-0 flex max-h-none max-w-none flex-col rounded-panel border border-border bg-popover text-sm text-popover-foreground shadow-floating outline-none"

function Backdrop() {
  return <DialogBackdrop className="fixed inset-0 z-50 bg-overlay" />
}

/** For a short question or a small task. For a form, use a Sheet. */
function DialogContent({ className, children, ...props }: Omit<React.ComponentProps<typeof ContentPrimitive>, "children"> & { children?: React.ReactNode }) {
  return (
    <>
      <Backdrop />
      <ContentPrimitive {...props} className={cn(panel, "inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-md gap-4.5 overflow-y-auto p-5", className as string)}>{children}</ContentPrimitive>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} className={cn("flex flex-col gap-1.5", className)} />
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof TitlePrimitive>) {
  return <TitlePrimitive {...props} className={cn("text-lg/6 font-semibold", className as string)} />
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DescriptionPrimitive>) {
  return <DescriptionPrimitive {...props} className={cn("text-sm text-muted-foreground", className as string)} />
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} className={cn("flex flex-wrap justify-end gap-2", className)} />
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, panel }
