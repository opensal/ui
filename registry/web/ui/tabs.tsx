"use client"

import * as React from "react"
import { Tabs as TabsPrimitive, TabsList as ListPrimitive, TabsPanel as PanelPrimitive, TabsTab as TabPrimitive } from "@ui-sdk/react/tabs"

import { cn } from "../lib/utils"

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive>) {
  return <TabsPrimitive {...props} className={cn("flex flex-col gap-4 text-sm", className as string)} />
}

/** Only as wide as its words. On a narrow screen it scrolls inside itself. */
function TabsList({ className, ...props }: React.ComponentProps<typeof ListPrimitive>) {
  return <ListPrimitive {...props} className={cn("flex gap-5 overflow-x-auto border-b border-border [scrollbar-width:none]", className as string)} />
}

function TabsTab({ className, ...props }: React.ComponentProps<typeof TabPrimitive>) {
  return <TabPrimitive {...props} className={cn("inline-flex h-11 shrink-0 cursor-pointer items-center border-b-2 border-transparent px-0.5 text-sm font-medium whitespace-nowrap text-muted-foreground outline-offset-1 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-selected:border-ring aria-selected:font-semibold aria-selected:text-accent-foreground", className as string)} />
}

function TabsPanel({ className, ...props }: React.ComponentProps<typeof PanelPrimitive>) {
  return <PanelPrimitive {...props} className={cn("rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring", className as string)} />
}

export { Tabs, TabsList, TabsPanel, TabsTab }
