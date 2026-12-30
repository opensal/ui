"use client"

import * as React from "react"
import { Command as CommandPrimitive, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command"

import { SearchIcon, type IconShape } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Kbd } from "./kbd"
import { floating, menuItem, pillItem } from "./menu-style"

type CommandAction = { value: string; label: string; icon?: IconShape; /** A logo or another small picture, instead of the icon. */ mark?: React.ReactNode; /** A second line, saying what it is. */ detail?: string; keywords?: string[]; onSelect: () => void }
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
  const pill = usePill()
  return (
    <CommandPrimitive autoHighlight defaultQuery={defaultQuery} className={cn(floating, "overflow-hidden rounded-panel", className)}>
      <div className="flex h-13 items-center gap-2.5 border-b border-border px-5">
        <Icon icon={SearchIcon} size={20} className="text-muted-foreground" />
        <CommandInput aria-label={label} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent px-0.5 text-base/5.5 outline-none placeholder:text-muted-foreground placeholder:opacity-100" />
        <Kbd aria-hidden="true">Esc</Kbd>
      </div>
      <CommandEmpty className="text-center text-muted-foreground not-empty:px-4 not-empty:py-6">{empty}</CommandEmpty>
      <CommandList className={cn("max-h-90 overflow-y-auto px-1.5 pb-1.5", pill && "px-2 pb-2")}>
        {groups.map((g) => (
          <CommandGroup key={g.label}>
            <CommandGroupLabel className={cn("px-2.5 pt-2.5 pb-1 text-[13px]/4.5 text-muted-foreground", pill && "px-3.5")}>{g.label}</CommandGroupLabel>
            {g.actions.map((a) => (
              <CommandItem key={a.value} value={a.value} label={a.label} keywords={a.keywords} onSelect={() => a.onSelect()} className={cn(menuItem, "group/command cursor-pointer", pill && pillItem, a.detail && "gap-3 rounded-[18px] py-2")}>
                {(a.mark || a.icon) && (a.detail ? <span className="flex size-9.5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">{a.mark ?? <Icon icon={a.icon!} size={19} />}</span> : a.mark ?? <Icon icon={a.icon!} size={20} />)}
                {a.detail ? <span className="min-w-0 flex-1"><b className="block text-base/6 font-semibold">{a.label}</b><span className="block truncate text-[15px]/5 font-normal text-muted-foreground">{a.detail}</span></span> : <span className="flex-1">{a.label}</span>}
                <Kbd aria-hidden="true" className="hidden group-data-highlighted/command:block">Enter</Kbd>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandPrimitive>
  )
}

export { Command, type CommandAction, type CommandProps }
