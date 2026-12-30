import { Modal, useWindowDimensions, View } from "react-native"

import { LockIcon, NoteIcon } from "../../shared/icons"
import { ENDED, useEnded, type EndedOptions, type EndedReason } from "../../shared/sign-in"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"
import { iconColor, Tile } from "./parts"

type SessionEndedProps = Pick<Insets, "bottom"> & EndedOptions & {
  open: boolean
  /** Where they were signed in: "City Hospital". */
  place: string
  reason?: EndedReason
  /** How long nobody did anything, for "idle". */
  minutes?: number
  /** What is still on the page and not saved: "Your note". Only say so when it is. */
  unsaved?: string
}

/** Covers the whole screen, so nothing about a patient stays in sight. It can't be waved away: they sign in again, or leave. */
function SessionEnded({ open, place, reason = "idle", minutes, unsaved, onSignIn, onLeave, bottom = 0 }: SessionEndedProps) {
  const e = useEnded({ onSignIn, onLeave }), wide = useWindowDimensions().width >= 640, title = `You’re signed out of ${place}`
  return (
    <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => { /* Only the two buttons close it. */ }}>
      <View className="flex-1 bg-background">
        <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="absolute inset-0 gap-4 overflow-hidden p-8">{Array.from({ length: 9 }, (_, i) => <View key={i} className="h-37.5 rounded-[26px] bg-muted" />)}</View>
        <View className={cn("flex-1 justify-end bg-overlay", wide && "items-center justify-center")}>
          <View role="alertdialog" aria-modal aria-label={title} accessibilityViewIsModal className={cn("w-full gap-4 rounded-t-[32px] bg-popover px-5 pt-8", wide && "max-w-120 rounded-[36px] px-8")} style={{ paddingBottom: wide ? 24 : Math.max(20, bottom) }}>
            <Tile tone="blue" size={72} className="self-center"><Icon icon={LockIcon} size={30} color={iconColor("blue")} /></Tile>
            <View className="gap-2"><Text role="heading" className="text-center text-2xl/7.5 font-semibold tracking-[-0.7px]">{title}</Text><Text className="text-center text-muted-foreground">{ENDED[reason](minutes)}</Text></View>
            {unsaved && <View className="flex-row items-center gap-3 rounded-[22px] bg-green-surface px-4 py-3.5"><View className="shrink-0"><Icon icon={NoteIcon} size={22} color={iconColor("green")} /></View><Text className="min-w-0 shrink"><Text className="font-semibold">{`${unsaved} is still here.`}</Text> Sign in again to save it.</Text></View>}
            {e.error && <Alert variant="destructive">{e.error}</Alert>}
            <View className="gap-2"><Button size="lg" disabled={!!e.busy} onPress={e.signIn}>Sign in again</Button><Button size="lg" variant="ghost" personOnly disabled={!!e.busy} onPress={e.leave}>{unsaved ? "Leave without saving" : "Leave"}</Button></View>
          </View>
        </View>
      </View>
    </Modal>
  )
}

export { SessionEnded, type SessionEndedProps }
