import * as React from "react"
import { Pressable, View } from "react-native"

import { CloseIcon, type IconShape } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon, type ThemeColor } from "../ui/icon"
import { Text } from "../ui/text"

const TONE = { neutral: ["bg-status-draft-surface", "text-status-draft", "statusDraft"], accent: ["bg-accent", "text-accent-foreground", "accentForeground"], draft: ["bg-status-draft-surface", "text-status-draft", "statusDraft"], pending: ["border-dashed border-status-pending-border bg-status-pending-surface", "text-status-pending", "statusPending"], outline: ["border-input", "text-status-draft", "statusDraft"] } as const

/** A label the size of a status, for words that are not one of the seven statuses. */
function Tag({ tone = "accent", icon, onRemove, shape, className, children }: { tone?: keyof typeof TONE; icon?: IconShape; /** Adds a small button that takes the tag away. */ onRemove?: () => unknown; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string; children: string }) {
  const [box, text, color] = TONE[tone], pill = usePill(shape)
  return (
    <View className={cn("min-h-6.5 flex-row items-center gap-1.5 self-start rounded-chip border border-transparent pr-2.25 pl-2", box, pill && (icon ? "rounded-full pr-2.75 pl-2.25" : "rounded-full px-2.75"), onRemove && "gap-1 pr-0.75", className)}>
      {icon && <Icon icon={icon} size={14} strokeWidth={2} color={color as ThemeColor} />}<Text className={cn("text-[13px]/4.5 font-semibold", text)}>{children}</Text>
      {onRemove && <Pressable role="button" aria-label={`Remove ${children}`} hitSlop={13} onPress={() => onRemove()} className={cn("size-4.5 items-center justify-center rounded-[5px] active:bg-border-strong", pill && "rounded-full")}><Icon icon={CloseIcon} size={14} strokeWidth={2} color={color as ThemeColor} /></Pressable>}
    </View>
  )
}

export { Tag }
