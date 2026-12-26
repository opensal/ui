"use client"

import * as React from "react"
import { toast as toastPrimitive, Toast, ToastAction, ToastDescription, ToastRegion, ToastTitle } from "@ui-sdk/react/toast"

import { AlertCircleIcon, CheckIcon, InfoIcon } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { buttonVariants } from "./button"
import { Icon } from "./icon"
import { floating } from "./menu-style"

type ToastKind = "success" | "info" | "warning" | "error"
type ToastOptions = { description?: string; action?: { label: string; onAction: () => void } }

const KIND = {
  success: { icon: CheckIcon, show: "group-data-[type=success]/toast:flex text-status-normal" },
  info: { icon: InfoIcon, show: "group-data-[type=info]/toast:flex text-accent-foreground" },
  warning: { icon: AlertCircleIcon, show: "group-data-[type=warning]/toast:flex text-status-high" },
  error: { icon: AlertCircleIcon, show: "group-data-[type=error]/toast:flex text-destructive" },
} as const

const show = (kind: ToastKind) => (title: string, options?: ToastOptions) => { toastPrimitive[kind](title, options) }
/** toast.success("Draft saved", { description: "A clinician still has to sign it" }) */
const toast = { success: show("success"), info: show("info"), warning: show("warning"), error: show("error") }

/** Put this once, near the root of the app. Never use a toast for a critical result: it goes away on its own. */
function Toaster({ className }: { className?: string }) {
  const pill = usePill()
  return (
    <ToastRegion className={cn("fixed right-4 bottom-4 left-4 z-60 m-0 flex flex-col gap-3 border-0 bg-transparent p-0 text-sm sm:left-auto sm:w-93", className)}>
      {() => (
        <Toast className={cn(floating, "group/toast flex min-h-15 items-center gap-3 rounded-panel py-2.5 pr-3 pl-5")}>
          {(Object.keys(KIND) as ToastKind[]).map((k) => <span key={k} className={cn("hidden", KIND[k].show)}><Icon icon={KIND[k].icon} size={22} /></span>)}
          <span className="flex min-w-0 flex-1 flex-col"><ToastTitle className="font-semibold" /><ToastDescription className="text-muted-foreground" /></span>
          <ToastAction className={cn(buttonVariants({ variant: "ghost" }), pill && "rounded-full px-4.5")} />
        </Toast>
      )}
    </ToastRegion>
  )
}

export { toast, Toaster, type ToastOptions }
