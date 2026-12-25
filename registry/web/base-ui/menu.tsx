"use client"

import * as React from "react"
import { Menu as BaseMenu } from "@base-ui/react/menu"

type Point = { x: number; y: number }
type MenuProps = Omit<BaseMenu.Root.Props, "onOpenChange" | "children"> & { onOpenChange?: (open: boolean) => void; children?: React.ReactNode }
type Placement = Pick<BaseMenu.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset">

const At = React.createContext<{ point: Point | null; openAt: (point: Point) => void } | null>(null)

/** One root for a button's menu and for a right-click menu, as it is on UI SDK. */
function Menu({ open: controlled, defaultOpen = false, onOpenChange, children, ...props }: MenuProps) {
  const [own, setOwn] = React.useState(defaultOpen), [point, setPoint] = React.useState<Point | null>(null)
  const change = (next: boolean) => { setOwn(next); onOpenChange?.(next) }
  return (
    <At.Provider value={{ point, openAt: (p) => { setPoint(p); change(true) } }}>
      <BaseMenu.Root {...props} open={controlled ?? own} onOpenChange={(next, details) => { if (next && details.reason !== "imperative-action") setPoint(null); change(next) }}>{children}</BaseMenu.Root>
    </At.Provider>
  )
}

function MenuTrigger(props: BaseMenu.Trigger.Props) {
  return <BaseMenu.Trigger data-slot="menu-trigger" {...props} />
}

function MenuContextTrigger({ onContextMenu, ...props }: React.ComponentProps<"div">) {
  const at = React.useContext(At)
  return (
    <div
      data-slot="menu-context-trigger"
      {...props}
      onContextMenu={(event) => {
        onContextMenu?.(event)
        if (event.defaultPrevented) return
        event.preventDefault()
        const box = event.currentTarget.getBoundingClientRect(), byKey = !event.clientX && !event.clientY
        at?.openAt(byKey ? { x: box.left + 16, y: box.bottom } : { x: event.clientX, y: event.clientY })
      }}
    />
  )
}

function MenuContent({ side, align, sideOffset, alignOffset, ...props }: BaseMenu.Popup.Props & Placement) {
  const point = React.useContext(At)?.point
  const anchor = React.useMemo(() => (point ? { getBoundingClientRect: () => DOMRect.fromRect({ ...point, width: 0, height: 0 }) } : undefined), [point])
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner {...{ side, align, alignOffset, anchor }} sideOffset={point ? 2 : sideOffset} className="z-50">
        <BaseMenu.Popup data-slot="menu-content" {...props} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

function MenuItem({ onSelect, label, ...props }: Omit<BaseMenu.Item.Props, "onSelect"> & { onSelect?: () => void }) {
  return <BaseMenu.Item data-slot="menu-item" label={label} onClick={() => onSelect?.()} {...props} />
}

function MenuGroup(props: BaseMenu.Group.Props) {
  return <BaseMenu.Group data-slot="menu-group" {...props} />
}

function MenuGroupLabel(props: BaseMenu.GroupLabel.Props) {
  return <BaseMenu.GroupLabel data-slot="menu-group-label" {...props} />
}

function MenuSeparator(props: BaseMenu.Separator.Props) {
  return <BaseMenu.Separator data-slot="menu-separator" {...props} />
}

export { Menu, MenuContent, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger }
