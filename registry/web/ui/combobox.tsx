"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxList, ComboboxTrigger } from "@ui-sdk/react/combobox"

import { CheckIcon, ChevronDownIcon } from "../../shared/icons"
import { fold, searchOptions } from "../../shared/search"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { inputStyle, pillInput } from "./field"
import { Icon } from "./icon"
import { floating, menuItem, pillFloating, pillItem } from "./menu-style"

type ComboboxOption = { value: string; label: string; /** Beside the label, such as a code. It can be searched too. */ detail?: string; disabled?: boolean }
type ComboboxProps = {
  options: ComboboxOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Runs as someone types. Use it to load options from a server. */
  onQueryChange?: (query: string) => void
  placeholder?: string
  /** For a long list: no arrow, and nothing shows until someone types. */
  search?: boolean
  empty?: string
  name?: string
  disabled?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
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
function Combobox({ options, value, defaultValue, onValueChange, onQueryChange, placeholder, search, empty = "Nothing matches", name, disabled, shape, className, ...input }: ComboboxProps) {
  const pill = usePill(shape)
  const [query, setQuery] = React.useState("")
  const shown = searchOptions(options, query)
  return (
    <ComboboxPrimitive items={options} filter={(item, text) => searchOptions(options, text).some((o) => o.value === item.value)} autoHighlight value={value} defaultValue={defaultValue} disabled={disabled} name={name} onValueChange={(next: string | null) => onValueChange?.(next)} onQueryChange={(next: string) => { setQuery(next); onQueryChange?.(next) }}>
      <div className={cn("relative", className)}>
        <ComboboxInput {...input} placeholder={placeholder} className={cn(inputStyle, "h-10.5 aria-expanded:border-ring", pill && pillInput, !search && (pill ? "pr-11" : "pr-10"))} />
        {!search && <ComboboxTrigger aria-label="Show the list" tabIndex={-1} className={cn("absolute top-0 right-0 flex h-10.5 w-10.5 cursor-pointer items-center justify-center disabled:cursor-not-allowed", pill && "right-1")}><Icon icon={ChevronDownIcon} /></ComboboxTrigger>}
      </div>
      <ComboboxContent sideOffset={6} className={cn(floating, search && !query.trim() && "hidden", "z-50 max-h-(--available-height) w-(--anchor-width) overflow-y-auto p-1.5 outline-none", pill && pillFloating)}>
        <ComboboxEmpty className={cn("px-2.5 text-muted-foreground not-empty:py-2.25", pill && "px-3.5")}>{shown.length ? null : empty}</ComboboxEmpty>
        <ComboboxList>
          {shown.map((o) => (
            <ComboboxItem key={o.value} value={o.value} label={o.label} disabled={o.disabled} className={cn(menuItem, "cursor-pointer", pill && pillItem)}>
              <span className="flex-1 tabular-nums"><Match label={o.label} query={shown === options ? "" : query.trim()} /></span>
              {o.detail && <span className="tabular-nums text-muted-foreground">{o.detail}</span>}
              <ComboboxItemIndicator><Icon icon={CheckIcon} /></ComboboxItemIndicator>
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPrimitive>
  )
}

export { Combobox, type ComboboxOption, type ComboboxProps }
