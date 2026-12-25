import * as React from "react"
import { View } from "react-native"

import { AlertCircleIcon, InfoIcon, type IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type AlertProps = Omit<React.ComponentProps<typeof View>, "children"> & {
  /** A problem interrupts a screen reader. Information doesn't. */
  variant?: "info" | "destructive"
  title?: string
  icon?: IconShape
  children?: React.ReactNode
}

function Alert({ variant = "info", title, icon, className, children, ...props }: AlertProps) {
  const problem = variant === "destructive"
  return (
    <View {...(problem && { role: "alert" as const, accessibilityLiveRegion: "assertive" as const })} {...props} className={cn("flex-row gap-2.5 rounded-[10px] px-3.5 py-3.25", problem ? "bg-destructive-surface" : "bg-accent", className)}>
      <Icon icon={icon ?? (problem ? AlertCircleIcon : InfoIcon)} size={20} color={problem ? "destructive" : "accentForeground"} />
      <Text className="min-w-0 flex-1 text-sm/5">{title && <Text className="text-sm/5 font-semibold">{title}{children ? " " : ""}</Text>}{children}</Text>
    </View>
  )
}

export { Alert, type AlertProps }
