import * as React from "react"
import { AppState, KeyboardAvoidingView, Modal, Platform, ScrollView, View } from "react-native"

import { PadlockIcon } from "../../shared/main-icons"
import { initialsOf } from "../../shared/names"
import { useUnlock, type UnlockOptions } from "../../shared/staff-sign-in"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"
import { Tile } from "./parts"

type LockScreenProps = Insets & UnlockOptions & {
  open: boolean
  name: string
  /** What is still on the screen and not saved: "Your note". Only say so when it is. */
  unsaved?: string
  /** True when they locked it themselves, so it doesn’t say that nobody was there. */
  chosen?: boolean
  /** What the phone asks for: "Face ID", "Fingerprint". Say "my passkey" when you don't know. */
  quick?: string
  /** For a tablet more people use. */
  onSwitch?: () => unknown
}

/** Covers the whole app until they show it is them. What was being written stays. Your server has to lock too. */
function LockScreen({ open, name, unsaved, chosen, quick = "my passkey", onSwitch, onPassword, onPasskey, onOpen, top = 0, bottom = 0 }: LockScreenProps) {
  const u = useUnlock({ onPassword, onPasskey, onOpen })
  return (
    <Modal visible={open} animationType="none" statusBarTranslucent onRequestClose={() => { /* Only being them opens it. */ }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-background"><ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="grow items-center justify-center px-5" contentContainerStyle={{ paddingTop: top + 24, paddingBottom: bottom + 24 }}>
        <View role="dialog" aria-modal aria-label="Locked" accessibilityViewIsModal className="w-full max-w-90 gap-5">
          <View aria-hidden className="self-center"><Tile tone="blue" size={76} round letters={initialsOf(name)} /><View className="absolute -right-1.5 -bottom-1.5 size-8 items-center justify-center rounded-full border-3 border-background bg-primary"><Icon icon={PadlockIcon} size={16} color="primaryForeground" /></View></View>
          <View className="gap-1.5"><Text role="heading" className="text-center text-[26px]/8 font-semibold tracking-[-0.6px]">Locked</Text><Text className="text-center text-muted-foreground">{`${name}, ${chosen ? "you locked this" : "nobody touched this for a while"}.${unsaved ? ` ${unsaved} is still here.` : ""}`}</Text></View>
          {u.wrong && <Alert variant="destructive">{u.wrong}</Alert>}
          {u.withPasskey && <Button size="lg" personOnly disabled={u.busy} onPress={u.withPasskey}>{`Use ${quick}`}</Button>}
          {onPassword && <View className="gap-3"><Field agentSecret><FieldLabel>Password</FieldLabel><Input secureTextEntry textContentType="password" autoComplete="current-password" autoCapitalize="none" editable={!u.busy} value={u.password} onChangeText={u.setPassword} onSubmitEditing={u.withPassword} /></Field><Button size="lg" personOnly variant={u.withPasskey ? "secondary" : "default"} disabled={u.busy} onPress={u.withPassword}>Unlock</Button></View>}
          {onSwitch && <Button variant="ghost" disabled={u.busy} onPress={onSwitch}>Sign in as somebody else</Button>}
        </View>
      </ScrollView></KeyboardAvoidingView>
    </Modal>
  )
}

interface IdleLockOptions { /** Minutes without a touch, or away from the app. */ minutes: number; onLock: () => void; /** True during a video visit. */ paused?: boolean; /** Called at most once a minute while they are working, so your server's own clock starts again too. */ onHere?: () => void }
/** Says when nobody touched the app for a while, also while it was in the background. Spread `touch` on the view around your whole app, and call `opened` when they unlocked. */
function useIdleLock({ minutes, onLock, paused, onHere }: IdleLockOptions) {
  const last = React.useRef(0), told = React.useRef(0), now = React.useRef({ onLock, onHere, paused }); React.useEffect(() => { now.current = { onLock, onHere, paused } })
  React.useEffect(() => {
    last.current = told.current = Date.now(); const most = minutes * 60_000
    const look = () => { const t = Date.now(); if (now.current.paused) last.current = t; if (t - last.current > most) return now.current.onLock(); if (last.current > told.current && t - told.current > 60_000) { told.current = t; now.current.onHere?.() } }
    const state = AppState.addEventListener("change", (s) => { if (s === "active") look() }), clock = setInterval(look, 5000); return () => { state.remove(); clearInterval(clock) }
  }, [minutes])
  const touch = React.useMemo(() => ({ onStartShouldSetResponderCapture: () => { if (Date.now() - last.current <= minutes * 60_000) last.current = Date.now(); return false } }), [minutes])
  return { touch, opened: React.useCallback(() => { last.current = told.current = Date.now() }, []) }
}

export { LockScreen, useIdleLock, type IdleLockOptions, type LockScreenProps }
