"use client"

import * as React from "react"
import { Select as SelectPrimitive, SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectTrigger, SelectValue } from "@ui-sdk/react/select"

import { CheckIcon, ChevronDownIcon } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { inputStyle, pillInput } from "./field"
import { Icon } from "./icon"
import { floating, menuItem, pillFloating, pillItem } from "./menu-style"

type SelectOption = { value: string; label: string; disabled?: boolean }
type SelectProps = {
  options: SelectOption[]
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  name?: string
  required?: boolean
  /** What choosing does, in one sentence, when that saves at once. An agent then has to ask a person first. */
  agentConfirm?: string
  disabled?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  className?: string
  id?: string
  "aria-label"?: string
}

/** Put it in a Field with a FieldLabel, or give it an aria-label. */
function Select({ options, value, defaultValue, onValueChange, placeholder = "Choose one", name, required, agentConfirm, disabled, shape, className, ...trigger }: SelectProps) {
  const pill = usePill(shape)
  return (
    <SelectPrimitive items={options} value={value} defaultValue={defaultValue} onValueChange={(next: string | null) => { if (next !== null) onValueChange?.(next) }} name={name} required={required} disabled={disabled}>
      <SelectTrigger {...trigger} data-agent-confirm={agentConfirm} className={cn(inputStyle, "group/select flex h-10.5 cursor-pointer items-center justify-between gap-2 text-left aria-expanded:border-ring", pill && pillInput, className)}>
        <SelectValue placeholder={placeholder} className="min-w-0 truncate data-placeholder:text-muted-foreground" />
        <Icon icon={ChevronDownIcon} className="group-disabled/select:text-muted-foreground" />
      </SelectTrigger>
      <SelectContent sideOffset={6} className={cn(floating, "z-50 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto p-1.5 outline-none", pill && pillFloating)}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} label={o.label} disabled={o.disabled} className={cn(menuItem, "cursor-pointer", pill && pillItem)}>
            <SelectItemText className="flex-1">{o.label}</SelectItemText>
            <SelectItemIndicator><Icon icon={CheckIcon} /></SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </SelectPrimitive>
  )
}

export { Select, type SelectOption, type SelectProps }
