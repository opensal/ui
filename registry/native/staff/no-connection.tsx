import { Linking, View } from "react-native"

import { PhoneIcon } from "../../shared/icons"
import { NoCloudIcon } from "../../shared/staff-icons"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type NoConnectionProps = {
  title?: string
  detail?: string
  /** What is still on the screen and not saved: "Your note for Rowan". Only say so when it is. */
  unsaved?: string
  onRetry?: () => unknown
  /** The clinic's number, for what can't wait. */
  phone?: string
  className?: string
}

/** The screen when there is no connection. It says what can't be opened, and what is still safe. */
function NoConnection({ title = "No connection", detail = "Charts are never kept on this device, so they can’t be opened now. They come back by themselves.", unsaved, onRetry, phone, className }: NoConnectionProps) {
  return (
    <View className={cn("w-full max-w-100 items-center gap-4 self-center py-8", className)}>
      <View aria-hidden className="size-28 items-center justify-center rounded-full bg-muted"><Icon icon={NoCloudIcon} size={52} strokeWidth={1.3} color="mutedForeground" /></View>
      <View className="gap-1.5"><Text role="heading" className="text-center text-[28px]/8.5 font-semibold tracking-[-0.7px]">{title}</Text><Text className="text-center text-muted-foreground">{detail}</Text></View>
      {unsaved && <View className="w-full rounded-card border border-border bg-card px-4 py-3.5"><Text><Text className="font-semibold">{`${unsaved} is still here.`}</Text> It is not saved yet. Keep this open.</Text></View>}
      <View className="w-full gap-2.5">{onRetry && <Button size="lg" onPress={onRetry}>Try again</Button>}{phone && <Button size="lg" variant="secondary" onPress={() => { Linking.openURL(`tel:${phone.replace(/[^\d+]/g, "")}`).catch(() => undefined) }}><Icon icon={PhoneIcon} size={20} />Call the clinic</Button>}</View>
    </View>
  )
}

/** One line on top of the app while there is no connection. `top` is the room for the clock. */
function ConnectionBar({ online, children = "Nothing new can be opened or sent.", top = 0 }: { /** From your network library. */ online: boolean; children?: string; top?: number }) {
  if (online) return null
  return <View role="status" aria-live="polite" className="flex-row items-center gap-2.5 bg-status-pending-surface px-4 pb-2.5" style={{ paddingTop: top + 10 }}><Icon icon={NoCloudIcon} size={20} color="statusPending" /><Text className="min-w-0 flex-1 text-[15px]/5 text-status-pending"><Text className="text-[15px]/5 font-semibold text-status-pending">No connection.</Text> {children}</Text></View>
}

export { ConnectionBar, NoConnection, type NoConnectionProps }
