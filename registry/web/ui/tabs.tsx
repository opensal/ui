"use client"

import * as React from "react"
import { Tabs as TabsPrimitive, TabsList as ListPrimitive, TabsPanel as PanelPrimitive, TabsTab as TabPrimitive } from "@ui-sdk/react/tabs"

import { ShapeProvider, usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"

function Tabs({ className, shape, ...props }: React.ComponentProps<typeof TabsPrimitive> & { /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape }) {
  const tabs = <TabsPrimitive {...props} className={cn("flex flex-col gap-4 text-sm", className as string)} />
  return shape ? <ShapeProvider shape={shape}>{tabs}</ShapeProvider> : tabs
}

/** Only as wide as its words. On a narrow screen it scrolls inside itself. */
function TabsList({ className, ...props }: React.ComponentProps<typeof ListPrimitive>) {
  return <ListPrimitive {...props} className={cn("flex gap-5 overflow-x-auto border-b border-border [scrollbar-width:none]", usePill() && "gap-1 border-b-0", className as string)} />
}

function TabsTab({ className, count, children, ...props }: Omit<React.ComponentProps<typeof TabPrimitive>, "children"> & { /** How many are in it. */ count?: number; children?: React.ReactNode }) {
  const pill = usePill()
  return <TabPrimitive {...props} className={cn("inline-flex h-11 shrink-0 cursor-pointer items-center border-b-2 border-transparent px-0.5 text-sm font-medium whitespace-nowrap text-muted-foreground outline-offset-1 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-selected:border-ring aria-selected:font-semibold aria-selected:text-accent-foreground", pill && "group/tab h-9.5 gap-2 rounded-full border-b-0 px-3.5 font-semibold hover:bg-muted aria-selected:bg-accent", count !== undefined && "gap-2", className as string)}>{children}{count !== undefined && <span className={cn("tabular-nums", pill ? "min-w-5 rounded-full bg-muted px-1.5 py-px text-center text-[13px]/4.5 text-status-draft in-aria-selected:bg-primary in-aria-selected:text-primary-foreground" : "font-normal text-muted-foreground")}>{count}</span>}</TabPrimitive>
}

function TabsPanel({ className, ...props }: React.ComponentProps<typeof PanelPrimitive>) {
  return <PanelPrimitive {...props} className={cn("rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring", className as string)} />
}

export { Tabs, TabsList, TabsPanel, TabsTab }
