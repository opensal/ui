"use client"

import * as React from "react"
import { Command as CommandPrimitive, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command"

import { SearchIcon, type IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Kbd } from "./kbd"
import { floating, menuItem } from "./menu-style"

type CommandAction = { value: string; label: string; icon?: IconShape; keywords?: string[]; onSelect: () => void }
type CommandProps = {
  groups: { label: string; actions: CommandAction[] }[]
  "aria-label"?: string
  placeholder?: string
  empty?: string
  defaultQuery?: string
  className?: string
}

/** Search and act. Put it in a Dialog to open it over the page. */
function Command({ groups, "aria-label": label = "Search", placeholder = "Search or type a command", empty = "Nothing matches", defaultQuery, className }: CommandProps) {
  return (
    <CommandPrimitive autoHighlight defaultQuery={defaultQuery} className={cn(floating, "overflow-hidden rounded-card", className)}>
      <div className="flex h-13 items-center gap-2.5 border-b border-border px-4">
        <Icon icon={SearchIcon} size={20} className="text-muted-foreground" />
        <CommandInput aria-label={label} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent px-0.5 text-base/5.5 outline-none placeholder:text-muted-foreground placeholder:opacity-100" />
        <Kbd aria-hidden="true">Esc</Kbd>
      </div>
      <CommandEmpty className="text-center text-muted-foreground not-empty:px-4 not-empty:py-6">{empty}</CommandEmpty>
      <CommandList className="max-h-90 overflow-y-auto px-1.5 pb-1.5">
        {groups.map((g) => (
          <CommandGroup key={g.label}>
            <CommandGroupLabel className="px-2.5 pt-2.5 pb-1 text-[13px]/4.5 text-muted-foreground">{g.label}</CommandGroupLabel>
            {g.actions.map((a) => (
              <CommandItem key={a.value} value={a.value} label={a.label} keywords={a.keywords} onSelect={() => a.onSelect()} className={cn(menuItem, "group/command cursor-pointer")}>
                {a.icon && <Icon icon={a.icon} size={20} />}
                <span className="flex-1">{a.label}</span>
                <Kbd aria-hidden="true" className="hidden group-data-highlighted/command:block">↵</Kbd>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandPrimitive>
  )
}

export { Command, type CommandAction, type CommandProps }
