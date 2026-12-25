"use client"

import * as React from "react"
import { Menu, MenuContent as ContentPrimitive, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItem as ItemPrimitive, MenuSeparator as SeparatorPrimitive, MenuTrigger } from "@ui-sdk/react/menu"

import type { IconShape } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Kbd } from "./kbd"
import { floating, menuItem, pillFloating, pillItem } from "./menu-style"

function MenuContent({ className, sideOffset = 8, align = "start", ...props }: React.ComponentProps<typeof ContentPrimitive>) {
  return <ContentPrimitive sideOffset={sideOffset} align={align} {...props} className={cn(floating, "z-50 max-h-(--available-height) min-w-59 overflow-y-auto p-1.5 outline-none", usePill() && pillFloating, className as string)} />
}

type MenuItemProps = {
  icon?: IconShape
  /** The key that does the same thing, shown beside the words. */
  shortcut?: string
  destructive?: boolean
  disabled?: boolean
  onSelect?: () => unknown
  className?: string
  children: string
}

function MenuItem({ icon, shortcut, destructive, disabled, onSelect, className, children }: MenuItemProps) {
  return (
    <ItemPrimitive label={children} disabled={disabled} onSelect={() => onSelect?.() as void} className={cn(menuItem, "cursor-pointer", usePill() && pillItem, destructive && "text-destructive data-highlighted:bg-destructive-surface data-highlighted:text-destructive hover:bg-destructive-surface hover:text-destructive", className)}>
      {icon && <Icon icon={icon} />}
      <span className="flex-1">{children}</span>
      {shortcut && <Kbd aria-hidden="true">{shortcut}</Kbd>}
    </ItemPrimitive>
  )
}

function MenuSeparator({ className }: { className?: string }) {
  return <SeparatorPrimitive className={cn("my-1.5 h-px bg-border", className)} />
}

function MenuLabel({ className, ...props }: React.ComponentProps<typeof MenuGroupLabel>) {
  return <MenuGroupLabel {...props} className={cn("px-2.5 pt-2.5 pb-1 text-[13px]/4.5 text-muted-foreground", usePill() && "px-3.5", className as string)} />
}

export { Menu, MenuContent, MenuContextTrigger, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuTrigger, type MenuItemProps }
