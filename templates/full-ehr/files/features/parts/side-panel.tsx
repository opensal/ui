"use client"

import type * as React from "react"

import { CloseIcon } from "@/components/opensal/shared/icons"
import { cn } from "@/components/opensal/lib/utils"
import { Button } from "@/components/opensal/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/opensal/ui/dialog"
import { Icon } from "@/components/opensal/ui/icon"

/** A panel beside the page for a task, and a drawer from the bottom on a phone. The buttons in `footer` stay in view. */
export function SidePanel({ open, onClose, title, detail, footer, wide, large, children }: { open: boolean; onClose: () => void; title: string; detail?: string; footer?: React.ReactNode; wide?: boolean; /** In the middle of the window, for a whole form. */ large?: boolean; children: React.ReactNode }) {
  return (
    <Dialog open={open} onOpenChange={(o: boolean) => { if (!o) onClose() }}>
      <DialogContent className={cn("inset-x-0 top-auto bottom-0 m-0 h-auto max-h-[calc(100dvh-44px)] w-full max-w-none gap-0 overflow-hidden rounded-[28px_28px_0_0] border-0 p-0 text-[15px]/5.25 sm:inset-y-4 sm:right-4 sm:left-auto sm:max-h-none sm:w-140 sm:rounded-[30px] sm:text-sm", wide && "sm:w-[min(920px,calc(100vw-32px))]", large && "sm:right-0 sm:left-0 sm:mx-auto sm:w-[min(1240px,calc(100vw-32px))]")}>
        <div className="flex shrink-0 items-start gap-3 pt-4.5 pr-2.5 pb-2.5 pl-4.5 sm:pt-5 sm:pr-4 sm:pb-3.5 sm:pl-6"><div className="min-w-0 flex-1"><DialogTitle className="text-[22px]/7 tracking-[-0.4px]">{title}</DialogTitle>{detail && <p className="text-muted-foreground">{detail}</p>}</div><DialogClose aria-label="Close" render={<Button variant="ghost" size="icon" />}><Icon icon={CloseIcon} size={20} /></DialogClose></div>
        <div className="@container/page flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4.5 pt-0.5 pb-4.5 sm:px-6 sm:pb-5 *:shrink-0">{children}</div>
        {footer && <div className="flex shrink-0 justify-end gap-2.5 border-t border-border px-4.5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] max-sm:*:flex-1 sm:px-6 sm:pt-3.5 *:h-11">{footer}</div>}
      </DialogContent>
    </Dialog>
  )
}
