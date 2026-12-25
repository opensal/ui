"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxList, ComboboxTrigger } from "@ui-sdk/react/combobox"

import { CheckIcon, ChevronDownIcon } from "../../shared/icons"
import { fold, searchOptions } from "../../shared/search"
import { cn } from "../lib/utils"
import { inputStyle } from "./field"
import { Icon } from "./icon"
import { floating, menuItem } from "./menu-style"

type ComboboxOption = { value: string; label: string; disabled?: boolean }
type ComboboxProps = {
  options: ComboboxOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Runs as someone types. Use it to load options from a server. */
  onQueryChange?: (query: string) => void
  placeholder?: string
  empty?: string
  name?: string
  disabled?: boolean
  className?: string
  "aria-label"?: string
}

/** The label with the part that was typed in bold. */
function Match({ label, query }: { label: string; query: string }) {
  const at = query ? fold(label).indexOf(fold(query)) : -1
  // Folding can change the length of a word, so only mark it when it didn't.
  if (at < 0 || fold(label).length !== label.length) return <>{label}</>
  return <>{label.slice(0, at)}<b className="font-bold">{label.slice(at, at + query.length)}</b>{label.slice(at + query.length)}</>
}

/** Put it in a Field with a FieldLabel, or give it an aria-label. */
function Combobox({ options, value, defaultValue, onValueChange, onQueryChange, placeholder, empty = "Nothing matches", name, disabled, className, ...input }: ComboboxProps) {
  const [query, setQuery] = React.useState("")
  const shown = searchOptions(options, query)
  return (
    <ComboboxPrimitive items={options} filter={(item, text) => searchOptions(options, text).some((o) => o.value === item.value)} autoHighlight value={value} defaultValue={defaultValue} disabled={disabled} name={name} onValueChange={(next: string | null) => onValueChange?.(next)} onQueryChange={(next: string) => { setQuery(next); onQueryChange?.(next) }}>
      <div className={cn("relative", className)}>
        <ComboboxInput {...input} placeholder={placeholder} className={cn(inputStyle, "h-10.5 pr-10 aria-expanded:border-ring")} />
        <ComboboxTrigger aria-label="Show the list" tabIndex={-1} className="absolute top-0 right-0 flex h-10.5 w-10.5 cursor-pointer items-center justify-center disabled:cursor-not-allowed"><Icon icon={ChevronDownIcon} /></ComboboxTrigger>
      </div>
      <ComboboxContent sideOffset={6} className={cn(floating, "z-50 max-h-(--available-height) w-(--anchor-width) overflow-y-auto p-1.5 outline-none")}>
        <ComboboxEmpty className="px-2.5 text-muted-foreground not-empty:py-2.25">{shown.length ? null : empty}</ComboboxEmpty>
        <ComboboxList>
          {shown.map((o) => (
            <ComboboxItem key={o.value} value={o.value} label={o.label} disabled={o.disabled} className={cn(menuItem, "cursor-pointer")}>
              <span className="flex-1 tabular-nums"><Match label={o.label} query={shown === options ? "" : query.trim()} /></span>
              <ComboboxItemIndicator><Icon icon={CheckIcon} /></ComboboxItemIndicator>
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPrimitive>
  )
}

export { Combobox, type ComboboxOption, type ComboboxProps }
