import * as React from "react"
import { View } from "react-native"

import type { IconShape } from "../../shared/icons"
import { Sheet } from "./dialog"
import { Choice } from "./select"

type MenuAction = { label: string; icon?: IconShape; destructive?: boolean; disabled?: boolean; onSelect: () => void }
type MenuProps = { open: boolean; onOpenChange: (open: boolean) => void; /** What the actions are for: "Potassium, 24 Dec". */ title: string; actions: MenuAction[]; bottomInset?: number }

/** Actions for one thing, in a sheet. A phone has no right-click, so put a button next to the thing. */
function Menu({ open, onOpenChange, title, actions, bottomInset }: MenuProps) {
  return <Sheet open={open} onOpenChange={onOpenChange} title={title} bottomInset={bottomInset}><View role="menu" className="-mx-2 gap-0.5">{actions.map((a) => <Choice key={a.label} icon={a.icon} destructive={a.destructive} disabled={a.disabled} onPress={() => { onOpenChange(false); a.onSelect() }}>{a.label}</Choice>)}</View></Sheet>
}

export { Menu, type MenuAction, type MenuProps }
