"use client"

import * as React from "react"
import { Combobox as BaseCombobox } from "@base-ui/react/combobox"

import { searchOptions } from "../../shared/search"

type Option = { value: string; label: string }
type ComboboxProps = {
  items: Option[]
  /** Unused here: the search rule is the same one, from shared/search. */
  filter?: (item: Option, query: string) => boolean
  autoHighlight?: boolean
  value?: string | null
  defaultValue?: string | null
  disabled?: boolean
  name?: string
  onValueChange?: (value: string | null) => void
  onQueryChange?: (query: string) => void
  children?: React.ReactNode
}

function Combobox({ items, filter: _filter, onValueChange, onQueryChange, ...props }: ComboboxProps) {
  const label = (value: string) => items.find((o) => o.value === value)?.label ?? value
  return <BaseCombobox.Root {...props} items={items.map((o) => o.value)} filter={(value: string, query) => searchOptions(items, query).some((o) => o.value === value)} itemToStringLabel={label} onValueChange={(value) => onValueChange?.(value as string | null)} onInputValueChange={(query) => onQueryChange?.(query)} />
}

function ComboboxInput(props: BaseCombobox.Input.Props) {
  return <BaseCombobox.Input data-slot="combobox-input" {...props} />
}

function ComboboxTrigger(props: BaseCombobox.Trigger.Props) {
  return <BaseCombobox.Trigger data-slot="combobox-trigger" {...props} />
}

function ComboboxContent({ sideOffset, ...props }: BaseCombobox.Popup.Props & { sideOffset?: number }) {
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner sideOffset={sideOffset} className="z-50"><BaseCombobox.Popup data-slot="combobox-content" {...props} /></BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  )
}

/** Base UI only knows about an empty list when it filters. Here the list is already filtered, so say it plainly. */
function ComboboxEmpty({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div role="status" data-slot="combobox-empty" className={className}>{children}</div>
}

function ComboboxList(props: BaseCombobox.List.Props) {
  return <BaseCombobox.List data-slot="combobox-list" {...props} />
}

function ComboboxItem({ label: _label, ...props }: BaseCombobox.Item.Props & { label?: string }) {
  return <BaseCombobox.Item data-slot="combobox-item" {...props} />
}

function ComboboxItemIndicator(props: BaseCombobox.ItemIndicator.Props) {
  return <BaseCombobox.ItemIndicator data-slot="combobox-item-indicator" {...props} />
}

export { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxList, ComboboxTrigger }
