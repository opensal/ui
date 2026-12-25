"use client"

import { Tabs as BaseTabs } from "@base-ui/react/tabs"

type TabsProps = Omit<BaseTabs.Root.Props, "onValueChange" | "value" | "defaultValue"> & { value?: string; defaultValue?: string; onValueChange?: (value: string) => void }

function Tabs({ onValueChange, ...props }: TabsProps) {
  return <BaseTabs.Root data-slot="tabs" onValueChange={(value) => onValueChange?.(String(value))} {...props} />
}

function TabsList(props: BaseTabs.List.Props) {
  return <BaseTabs.List data-slot="tabs-list" activateOnFocus {...props} />
}

function TabsTab(props: BaseTabs.Tab.Props) {
  return <BaseTabs.Tab data-slot="tabs-tab" {...props} />
}

function TabsPanel(props: BaseTabs.Panel.Props) {
  return <BaseTabs.Panel data-slot="tabs-panel" {...props} />
}

export { Tabs, TabsList, TabsPanel, TabsTab }
