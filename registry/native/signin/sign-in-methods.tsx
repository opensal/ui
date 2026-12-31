import * as React from "react"
import { View } from "react-native"

import { SmartphoneIcon } from "../../shared/app-icons"
import { LockIcon, type IconShape } from "../../shared/icons"
import { PadlockIcon } from "../../shared/main-icons"
import type { SignInTone } from "../../shared/sign-in"
import { useMethods, type MethodsOptions, type SignedInDevice } from "../../shared/staff-sign-in"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { iconColor, Tile } from "./parts"

type SignInMethodsProps = MethodsOptions & {
  /** "Changed 3 months ago" */
  password?: string
  devices?: SignedInDevice[]
  onChangePassword?: () => unknown
  onSetUpApp?: () => unknown
  /** New backup codes. The old ones stop working. */
  onNewCodes?: () => unknown
  className?: string
}

/** How somebody signs in, and where they are signed in now. The last second step can't be removed. */
function SignInMethods({ password, passkeys, app, devices, onChangePassword, onAddPasskey, onRemovePasskey, onSetUpApp, onNewCodes, onSignOut, className }: SignInMethodsProps) {
  const m = useMethods({ passkeys, app, onAddPasskey, onRemovePasskey, onSignOut })
  const row = (key: string, icon: IconShape, tone: SignInTone, name: string, detail: string | undefined, end: React.ReactNode, first?: boolean) => <View key={key} className={cn("min-h-17 flex-row flex-wrap items-center gap-x-3 gap-y-2 py-2.5", !first && "border-t border-border")}><Tile tone={tone} size={40}><Icon icon={icon} size={20} color={iconColor(tone)} /></Tile><View className="min-w-32 flex-1 basis-32"><Text className="font-semibold">{name}</Text>{detail && <Text className="text-sm/5.5 text-muted-foreground">{detail}</Text>}</View>{end}</View>
  const card = (title: string, rows: React.ReactNode) => <View role="group" aria-label={title} className="rounded-panel border border-border bg-card px-4.5 pt-4 pb-1.5"><Text role="heading" className="pb-1 text-lg/6 font-semibold">{title}</Text>{rows}</View>
  return (
    <View className={cn("w-full max-w-170 gap-4 self-center", className)}>
      {m.wrong && <Alert variant="destructive">{m.wrong}</Alert>}
      {card("How you sign in", <>
        {password !== undefined && row("password", LockIcon, "blue", "Password", password, onChangePassword && <Button variant="secondary" personOnly onPress={onChangePassword}>Change</Button>, true)}
        {passkeys.map((k, i) => row(k.id, PadlockIcon, "teal", k.name, k.detail, m.remove && (m.last ? <Text className="text-sm text-muted-foreground">Your only one</Text> : <Button variant="secondary" personOnly aria-label={`Remove ${k.name}`} disabled={!!m.busy} onPress={() => m.remove!(k.id)}>Remove</Button>), password === undefined && i === 0))}
        {m.add && row("add", PadlockIcon, "neutral", passkeys.length ? "Another passkey" : "Passkey", "For this device, or a security key as a spare", <Button variant="secondary" personOnly disabled={!!m.busy} onPress={m.add}>Add</Button>, password === undefined && !passkeys.length)}
        {(app || onSetUpApp) && row("app", SmartphoneIcon, "green", "Sign-in app", "Six numbers that change every 30 seconds", app ? <Status kind="normal">On</Status> : <Button variant="secondary" personOnly onPress={onSetUpApp}>Set up</Button>)}
        {onNewCodes && row("codes", LockIcon, "amber", "Backup codes", "New ones stop the old ones", <Button variant="secondary" personOnly onPress={onNewCodes}>New codes</Button>)}</>)}
      {!!devices?.length && card("Where you are signed in", devices.map((d, i) => row(d.id, d.phone ? SmartphoneIcon : LockIcon, "neutral", d.name, d.detail, d.here ? <Status kind="normal">This one</Status> : m.signOut && <Button variant="secondary" agentConfirm={`Sign out ${d.name}`} aria-label={`Sign out ${d.name}`} disabled={!!m.busy} onPress={() => m.signOut!(d.id)}>Sign out</Button>, i === 0)))}
    </View>
  )
}

export { SignInMethods, type SignInMethodsProps }
