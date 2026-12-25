import * as React from "react"
import { View } from "react-native"

import type { IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type EmptyStateProps = React.ComponentProps<typeof View> & {
  icon?: IconShape
  title: string
  /** Say what empty means here. "None recorded" is not the same as "none". */
  description?: string
}

function EmptyState({ icon, title, description, className, children, ...props }: EmptyStateProps) {
  return (
    <View {...props} className={cn("items-center gap-3.5 rounded-[10px] border border-dashed border-input px-5 py-6", className)}>
      {icon && <View className="size-13 items-center justify-center rounded-card bg-muted"><Icon icon={icon} size={28} /></View>}
      <View className="items-center gap-1"><Text className="text-center font-semibold">{title}</Text>{description && <Text className="text-center text-sm/5 text-muted-foreground">{description}</Text>}</View>
      {children}
    </View>
  )
}

export { EmptyState, type EmptyStateProps }
