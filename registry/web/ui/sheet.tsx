"use client"

import * as React from "react"
import { Dialog as Sheet, DialogBackdrop, DialogClose as SheetClose, DialogContent as ContentPrimitive, DialogTitle as TitlePrimitive, DialogTrigger as SheetTrigger } from "@ui-sdk/react/dialog"

import { CloseIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { panel } from "./dialog"
import { Icon } from "./icon"

type SheetContentProps = Omit<React.ComponentProps<typeof ContentPrimitive>, "children" | "title"> & {
  title: string
  /** The main action. It stays in view while the body scrolls. */
  footer?: React.ReactNode
  children?: React.ReactNode
}

/** A panel beside the page on a desktop, and a drawer from the bottom on a phone. */
function SheetContent({ title, footer, className, children, ...props }: SheetContentProps) {
  return (
    <>
      <DialogBackdrop className="fixed inset-0 z-50 bg-overlay" />
      <ContentPrimitive {...props} className={cn(panel, "inset-x-0 top-auto bottom-0 h-auto max-h-[92dvh] w-full rounded-b-none sm:inset-y-2.5 sm:right-2.5 sm:left-auto sm:h-[calc(100dvh-20px)] sm:max-h-none sm:w-105 sm:rounded-panel", className as string)}>
        <div className="flex items-center justify-between border-b border-border py-2.5 pr-2 pl-4.5">
          <TitlePrimitive className="text-base/5 font-semibold">{title}</TitlePrimitive>
          <SheetClose aria-label="Close" render={<Button variant="ghost" size="icon" />}><Icon icon={CloseIcon} /></SheetClose>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4.5 py-4">{children}</div>
        {footer && <div className="flex gap-2 border-t border-border px-4.5 py-3 *:flex-1">{footer}</div>}
      </ContentPrimitive>
    </>
  )
}

export { Sheet, SheetClose, SheetContent, SheetTrigger }
