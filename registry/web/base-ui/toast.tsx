"use client"

import * as React from "react"
import { Toast as BaseToast } from "@base-ui/react/toast"

type Options = { description?: string; action?: { label: string; onAction: () => void } }

const manager = BaseToast.createToastManager()
const add = (type: string) => (title: string, { description, action }: Options = {}) => {
  const id: string = manager.add({
    type, title, description, priority: type === "error" ? "high" : "low",
    actionProps: action && { children: action.label, onClick: () => { action.onAction(); manager.close(id) } },
  })
  return id
}
const toast = { success: add("success"), info: add("info"), warning: add("warning"), error: add("error") }

const Children = React.createContext<() => React.ReactNode>(() => null)
type Item = ReturnType<typeof BaseToast.useToastManager>["toasts"][number]
const One = React.createContext<Item | null>(null)

function List({ className }: { className?: string }) {
  const { toasts } = BaseToast.useToastManager(), render = React.useContext(Children)
  return (
    <BaseToast.Portal>
      <BaseToast.Viewport data-slot="toast-region" className={className}>{toasts.map((t) => <One.Provider key={t.id} value={t}>{render()}</One.Provider>)}</BaseToast.Viewport>
    </BaseToast.Portal>
  )
}

function ToastRegion({ children, className }: { children: () => React.ReactNode; className?: string }) {
  return <BaseToast.Provider toastManager={manager}><Children.Provider value={children}><List className={className} /></Children.Provider></BaseToast.Provider>
}

function Toast(props: Omit<BaseToast.Root.Props, "toast">) {
  const one = React.useContext(One)
  return one && <BaseToast.Root data-slot="toast" toast={one} {...props} />
}

function ToastTitle(props: BaseToast.Title.Props) {
  return <BaseToast.Title data-slot="toast-title" render={<div />} {...props} />
}

function ToastDescription(props: BaseToast.Description.Props) {
  return <BaseToast.Description data-slot="toast-description" render={<div />} {...props} />
}

function ToastAction(props: BaseToast.Action.Props) {
  return <BaseToast.Action data-slot="toast-action" {...props} />
}

export { toast, Toast, ToastAction, ToastDescription, ToastRegion, ToastTitle }
