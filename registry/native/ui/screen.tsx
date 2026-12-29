import * as React from "react"
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native"

import { ChevronLeftIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"
import { Text } from "./text"

/** Room for the clock and the home bar, from your safe area library. */
export type Insets = { top?: number; bottom?: number }
type ScreenProps = Insets & {
  title?: string
  /** Under the title. */
  subtitle?: React.ReactNode
  /** Beside the title. */
  aside?: React.ReactNode
  onBack?: () => void
  /** Where back goes: "Back to summary". */
  backLabel?: string
  /** The main action. It stays in view while the rest scrolls, and above the keyboard. */
  footer?: React.ReactNode
  /** For a tab bar, which brings its own edges. */
  bar?: React.ReactNode
  /** Turn it off when something inside scrolls by itself. */
  scroll?: boolean
  /** To scroll to something yourself. */
  scroller?: React.Ref<React.ComponentRef<typeof ScrollView>>
  className?: string
  children?: React.ReactNode
}

function Screen({ title, subtitle, aside, onBack, backLabel = "Back", footer, bar, scroll = true, scroller, top = 0, bottom = 0, className, children }: ScreenProps) {
  const heading = title && (onBack
    ? <View className="-ml-2.5 flex-row items-center gap-0.5"><Button variant="ghost" size="icon" aria-label={backLabel} onPress={onBack}><Icon icon={ChevronLeftIcon} size={24} color="accentForeground" /></Button><Text role="heading" className="shrink text-xl/6.5 font-semibold">{title}</Text></View>
    : <View className="gap-0.5"><View className="flex-row items-center justify-between gap-3"><Text role="heading" className="shrink text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</Text>{aside}</View>{subtitle}</View>)
  const edges = { paddingTop: top + (onBack ? -1 : 7) }, body = <>{heading}{children}</>
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-background">
      {scroll ? <ScrollView ref={scroller} keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName={cn("gap-4.5 px-4 pb-5", className)} contentContainerStyle={edges}>{body}</ScrollView> : <View className={cn("min-h-0 flex-1 gap-3.5 px-4 pb-4", className)} style={edges}>{body}</View>}
      {footer && <View className="gap-2.5 border-t border-border bg-card px-4 pt-3" style={{ paddingBottom: Math.max(12, bottom - 4) }}>{footer}</View>}
      {bar}
    </KeyboardAvoidingView>
  )
}

export { Screen, type ScreenProps }
