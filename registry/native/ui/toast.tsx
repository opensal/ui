import * as React from "react"
import { AccessibilityInfo, Platform, View } from "react-native"

import { AlertCircleIcon, CheckIcon, InfoIcon } from "../../shared/icons"
import { Button } from "./button"
import { Icon } from "./icon"
import { Text } from "./text"

type ToastKind = "success" | "info" | "warning" | "error"
type ToastOptions = { description?: string; action?: { label: string; onAction: () => void } }
type Message = ToastOptions & { id: number; kind: ToastKind; title: string }

const KIND = { success: { icon: CheckIcon, color: "statusNormal" }, info: { icon: InfoIcon, color: "accentForeground" }, warning: { icon: AlertCircleIcon, color: "statusHigh" }, error: { icon: AlertCircleIcon, color: "destructive" } } as const
let list: Message[] = [], next = 0
const listeners = new Set<() => void>()
const change = (to: Message[]) => { list = to; listeners.forEach((l) => l()) }
const show = (kind: ToastKind) => (title: string, options: ToastOptions = {}) => {
  change([...list.slice(-2), { ...options, id: ++next, kind, title }])
  if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility([title, options.description].filter(Boolean).join(". "))
}
/** toast.success("Draft saved", { description: "A clinician still has to sign it" }) */
const toast = { success: show("success"), info: show("info"), warning: show("warning"), error: show("error") }

function Toast({ message, short }: { message: Message; short?: boolean }) {
  const close = React.useCallback(() => change(list.filter((m) => m.id !== message.id)), [message.id])
  // A message with an action stays longer, so there is time to press it.
  React.useEffect(() => { const t = setTimeout(close, message.action ? 10000 : 5000); return () => clearTimeout(t) }, [close, message.action])
  const { icon, color } = KIND[message.kind]
  if (short) return <View role="status" accessibilityLiveRegion="polite" className="max-w-115 flex-row items-center gap-2.5 self-center rounded-[22px] bg-tooltip px-4.5 py-3"><Icon icon={icon} color="onSolid" /><Text className="shrink text-on-solid">{[message.title, message.description].filter(Boolean).join(". ")}</Text></View>
  return (
    <View role="status" accessibilityLiveRegion="polite" className="min-h-15 flex-row items-center gap-3 rounded-panel border border-border bg-popover py-2.5 pr-3 pl-5 shadow-floating">
      <Icon icon={icon} size={22} color={color} />
      <View className="min-w-0 flex-1"><Text className="font-semibold">{message.title}</Text>{message.description && <Text className="text-sm/5 text-muted-foreground">{message.description}</Text>}</View>
      {message.action && <Button variant="ghost" onPress={() => { message.action?.onAction(); close() }}>{message.action.label}</Button>}
    </View>
  )
}

/** Put this once, near the root of the app. Never use a toast for a critical result: it goes away on its own. */
function Toaster({ bottom = 16, short }: { bottom?: number; /** One dark line in the middle, for messages without a button. */ short?: boolean }) {
  const messages = React.useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => list, () => list)
  return <View pointerEvents="box-none" className="absolute right-4 left-4 gap-3" style={{ bottom }}>{messages.map((m) => <Toast key={m.id} message={m} short={short && !m.action} />)}</View>
}

export { toast, Toaster, type ToastOptions }
