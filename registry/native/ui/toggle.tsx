import * as React from "react"
import { Pressable } from "react-native"

import { CheckIcon, type IconShape } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type ToggleProps = {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  icon?: IconShape
  /** Shows a tick while it is on. For answers where more than one can be true, like symptoms. */
  tick?: boolean
  disabled?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  className?: string
  children: string
}

/** A small button that stays on or off, for showing and hiding parts of a screen. */
function Toggle({ pressed, onPressedChange, icon, tick, disabled, shape, className, children }: ToggleProps) {
  const pill = usePill(shape), color = disabled ? "mutedForeground" : pressed ? "accentForeground" : "foreground"
  return (
    <Pressable role="checkbox" aria-label={children} aria-checked={pressed} accessibilityState={{ checked: pressed, disabled }} disabled={disabled} onPress={() => onPressedChange(!pressed)} className={cn("min-h-11 flex-row items-center justify-center gap-2 self-start rounded-control border border-border-strong bg-card px-3.5", pill && "rounded-full", pressed && "border-ring bg-accent", disabled && "border-muted bg-muted", className)}>
      {tick && pressed ? <Icon icon={CheckIcon} color={color} /> : icon && <Icon icon={icon} color={color} />}
      <Text className={cn("font-semibold", pressed && "text-accent-foreground", disabled && "text-muted-foreground")}>{children}</Text>
    </Pressable>
  )
}

export { Toggle, type ToggleProps }
