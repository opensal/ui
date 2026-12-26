import * as React from "react"
import { Pressable, View } from "react-native"

import { CheckIcon, ChevronDownIcon, type IconShape } from "../../shared/icons"
import { ShapeProvider, usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Sheet } from "./dialog"
import { useField } from "./field"
import { Icon } from "./icon"
import { Text } from "./text"

type SelectOption = { value: string; label: string; disabled?: boolean }
type SelectProps = { options: SelectOption[]; value?: string | null; defaultValue?: string; onValueChange?: (value: string) => void; placeholder?: string; disabled?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string; bottomInset?: number; "aria-label"?: string }

/** One row of a list in a sheet. */
function Choice({ icon, selected, destructive, disabled, onPress, children }: { icon?: IconShape; selected?: boolean; destructive?: boolean; disabled?: boolean; onPress: () => void; children: string }) {
  const pill = usePill()
  return (
    <Pressable role={selected === undefined ? "menuitem" : "radio"} aria-label={children} aria-checked={selected} accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={onPress} className={cn("min-h-12 flex-row items-center gap-3 rounded-lg px-2.5", pill && "rounded-full px-4", destructive ? "active:bg-destructive-surface" : "active:bg-accent", selected && "bg-accent")}>
      {icon && <Icon icon={icon} size={20} color={destructive ? "destructive" : disabled ? "mutedForeground" : "foreground"} />}
      <Text className={cn("flex-1", selected && "font-semibold text-accent-foreground", destructive && "text-destructive", disabled && "text-muted-foreground")}>{children}</Text>
      {selected && <Icon icon={CheckIcon} size={20} color="accentForeground" />}
    </Pressable>
  )
}

/** Opens its options in a sheet. Put it in a Field with a FieldLabel, or give it an aria-label. */
function Select({ options, value, defaultValue, onValueChange, placeholder = "Choose one", disabled, shape, className, bottomInset, "aria-label": name }: SelectProps) {
  const field = useField(), label = name ?? field?.label ?? placeholder, [own, setOwn] = React.useState(defaultValue), [open, setOpen] = React.useState(false), now = value === undefined ? own : value, chosen = options.find((o) => o.value === now), pill = usePill(shape)
  return (
    <ShapeProvider shape={pill ? "pill" : "rounded"}>
      <Pressable role="combobox" aria-label={`${label}, ${chosen?.label ?? placeholder}`} accessibilityHint={field?.hint} aria-expanded={open} accessibilityState={{ expanded: open, disabled }} disabled={disabled} onPress={() => setOpen(true)} className={cn("h-12 w-full flex-row items-center justify-between gap-2 rounded-control border border-input bg-card px-3", pill && "rounded-full px-4.5", open && "border-ring", field?.invalid && "border-destructive", disabled && "border-border bg-muted", className)}>
        <Text numberOfLines={1} className={cn("shrink", (!chosen || disabled) && "text-muted-foreground")}>{chosen?.label ?? placeholder}</Text>
        <Icon icon={ChevronDownIcon} color={disabled ? "mutedForeground" : "foreground"} />
      </Pressable>
      <Sheet open={open} onOpenChange={setOpen} title={label} bottomInset={bottomInset}>
        <View role="radiogroup" aria-label={label} className="-mx-2 gap-0.5">{options.map((o) => <Choice key={o.value} selected={o.value === now} disabled={o.disabled} onPress={() => { setOwn(o.value); onValueChange?.(o.value); setOpen(false) }}>{o.label}</Choice>)}</View>
      </Sheet>
    </ShapeProvider>
  )
}

export { Choice, Select, type SelectOption, type SelectProps }
