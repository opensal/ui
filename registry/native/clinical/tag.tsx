import * as React from "react"
import { View } from "react-native"

import type { IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon, type ThemeColor } from "../ui/icon"
import { Text } from "../ui/text"

const TONE = { accent: ["bg-accent", "text-accent-foreground", "accentForeground"], draft: ["bg-status-draft-surface", "text-status-draft", "statusDraft"], pending: ["border-dashed border-status-pending-border bg-status-pending-surface", "text-status-pending", "statusPending"], outline: ["border-input", "text-status-draft", "statusDraft"] } as const

/** A label the size of a status, for words that are not one of the seven statuses. */
function Tag({ tone = "accent", icon, className, children }: { tone?: keyof typeof TONE; icon?: IconShape; className?: string; children: string }) {
  const [box, text, color] = TONE[tone]
  return <View className={cn("min-h-6.5 flex-row items-center gap-1.5 self-start rounded-chip border border-transparent pr-2.25 pl-2", box, className)}>{icon && <Icon icon={icon} size={14} strokeWidth={2} color={color as ThemeColor} />}<Text className={cn("text-[13px]/4.5 font-semibold", text)}>{children}</Text></View>
}

export { Tag }
