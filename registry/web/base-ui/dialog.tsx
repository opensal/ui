"use client"

import * as React from "react"
import { Dialog as BaseDialog } from "@base-ui/react/dialog"

type DialogProps = Omit<BaseDialog.Root.Props, "onOpenChange"> & { onOpenChange?: (open: boolean) => void }

function Dialog({ onOpenChange, ...props }: DialogProps) {
  return <BaseDialog.Root onOpenChange={(open) => onOpenChange?.(open)} {...props} />
}

function DialogTrigger(props: BaseDialog.Trigger.Props) {
  return <BaseDialog.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogBackdrop(props: BaseDialog.Backdrop.Props) {
  return <BaseDialog.Portal><BaseDialog.Backdrop data-slot="dialog-backdrop" {...props} /></BaseDialog.Portal>
}

function DialogContent(props: BaseDialog.Popup.Props) {
  return <BaseDialog.Portal><BaseDialog.Popup data-slot="dialog-content" {...props} /></BaseDialog.Portal>
}

function DialogTitle(props: BaseDialog.Title.Props) {
  return <BaseDialog.Title data-slot="dialog-title" {...props} />
}

function DialogDescription(props: BaseDialog.Description.Props) {
  return <BaseDialog.Description data-slot="dialog-description" {...props} />
}

function DialogClose(props: BaseDialog.Close.Props) {
  return <BaseDialog.Close data-slot="dialog-close" {...props} />
}

export { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger }
