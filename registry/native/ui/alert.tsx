import * as React from "react"
import { View } from "react-native"

import { AlertCircleIcon, CheckIcon, InfoIcon, type IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type AlertProps = Omit<React.ComponentProps<typeof View>, "children"> & {
  /** A problem interrupts a screen reader. Information doesn't. */
  variant?: "info" | "success" | "destructive"
  title?: string
  icon?: IconShape
  children?: React.ReactNode
}

function Alert({ variant = "info", title, icon, className, children, ...props }: AlertProps) {
  const problem = variant === "destructive", good = variant === "success"
  return (
    <View {...(problem ? { role: "alert" as const, accessibilityLiveRegion: "assertive" as const } : good && { role: "status" as const, accessibilityLiveRegion: "polite" as const })} {...props} className={cn("flex-row gap-2.5 rounded-[10px] px-3.5 py-3", problem ? "bg-destructive-surface" : good ? "bg-status-normal-surface" : "bg-accent", className)}>
      <Icon icon={icon ?? (problem ? AlertCircleIcon : good ? CheckIcon : InfoIcon)} size={20} color={problem ? "destructive" : good ? "statusNormal" : "accentForeground"} />
      <Text className="min-w-0 flex-1">{title && <Text className="font-semibold">{title}{children ? " " : ""}</Text>}{children}</Text>
    </View>
  )
}

export { Alert, type AlertProps }
