"use client"

import * as React from "react"
import { Select as BaseSelect } from "@base-ui/react/select"

type SelectProps = Omit<BaseSelect.Root.Props<string>, "onValueChange"> & { onValueChange?: (value: string | null) => void }

function Select({ onValueChange, ...props }: SelectProps) {
  return <BaseSelect.Root onValueChange={(value) => onValueChange?.(value as string | null)} {...props} />
}

function SelectTrigger(props: BaseSelect.Trigger.Props) {
  return <BaseSelect.Trigger data-slot="select-trigger" {...props} />
}

function SelectValue(props: BaseSelect.Value.Props) {
  return <BaseSelect.Value data-slot="select-value" {...props} />
}

function SelectContent({ sideOffset, ...props }: BaseSelect.Popup.Props & { sideOffset?: number }) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner sideOffset={sideOffset} alignItemWithTrigger={false} className="z-50">
        <BaseSelect.Popup data-slot="select-content" {...props} />
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  )
}

function SelectItem(props: BaseSelect.Item.Props & { label?: string }) {
  return <BaseSelect.Item data-slot="select-item" {...props} />
}

function SelectItemText(props: BaseSelect.ItemText.Props) {
  return <BaseSelect.ItemText data-slot="select-item-text" {...props} />
}

function SelectItemIndicator(props: BaseSelect.ItemIndicator.Props) {
  return <BaseSelect.ItemIndicator data-slot="select-item-indicator" {...props} />
}

export { Select, SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectTrigger, SelectValue }
