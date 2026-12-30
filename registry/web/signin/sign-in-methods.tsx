"use client"

import * as React from "react"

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
import { Tile } from "./parts"

type SignInMethodsProps = Omit<React.ComponentProps<"div">, "children"> & MethodsOptions & {
  /** "Changed 3 months ago" */
  password?: string
  devices?: SignedInDevice[]
  onChangePassword?: () => unknown
  onSetUpApp?: () => unknown
  /** New backup codes. The old ones stop working. */
  onNewCodes?: () => unknown
}

/** How somebody signs in, and where they are signed in now. The last second step can't be removed. */
function SignInMethods({ password, passkeys, app, devices, onChangePassword, onAddPasskey, onRemovePasskey, onSetUpApp, onNewCodes, onSignOut, className, ...props }: SignInMethodsProps) {
  const m = useMethods({ passkeys, app, onAddPasskey, onRemovePasskey, onSignOut })
  const row = (key: string, icon: IconShape, tone: SignInTone, name: string, detail: string | undefined, end: React.ReactNode) => <li key={key} className="flex min-h-17 flex-wrap items-center gap-x-3 gap-y-2 border-t border-border py-2.5 first:border-t-0"><Tile tone={tone} size={40}><Icon icon={icon} size={20} /></Tile><span className="min-w-32 flex-1"><b className="block font-semibold wrap-anywhere">{name}</b>{detail && <span className="text-sm text-muted-foreground">{detail}</span>}</span>{end}</li>
  const card = (title: string, rows: React.ReactNode) => <section aria-label={title} className="min-w-0 rounded-panel border border-border bg-card px-4.5 pt-4 pb-1.5 @2xl/methods:px-5.5"><h2 className="pb-1 text-lg/6 font-semibold">{title}</h2><ul>{rows}</ul></section>
  return (
    <div {...props} className={cn("@container/methods w-full min-w-0 text-base/5.5 text-foreground", className)}><div className="grid items-start gap-4 @4xl/methods:grid-cols-2">
      {m.wrong && <Alert variant="destructive" className="@4xl/methods:col-span-2">{m.wrong}</Alert>}
      {card("How you sign in", <>
        {password !== undefined && row("password", LockIcon, "blue", "Password", password, onChangePassword && <Button variant="secondary" personOnly onClick={onChangePassword}>Change</Button>)}
        {passkeys.map((k) => row(k.id, PadlockIcon, "teal", k.name, k.detail, m.remove && (m.last ? <span className="text-sm text-muted-foreground">Your only one</span> : <Button variant="secondary" personOnly aria-label={`Remove ${k.name}`} disabled={!!m.busy} onClick={() => m.remove!(k.id)}>Remove</Button>)))}
        {m.add && row("add", PadlockIcon, "neutral", passkeys.length ? "Another passkey" : "Passkey", "For this device, or a security key as a spare", <Button variant="secondary" personOnly disabled={!!m.busy} onClick={m.add}>Add</Button>)}
        {(app || onSetUpApp) && row("app", SmartphoneIcon, "green", "Sign-in app", "Six numbers that change every 30 seconds", app ? <Status kind="normal">On</Status> : <Button variant="secondary" personOnly onClick={onSetUpApp}>Set up</Button>)}
        {onNewCodes && row("codes", LockIcon, "amber", "Backup codes", "New ones stop the old ones", <Button variant="secondary" personOnly onClick={onNewCodes}>New codes</Button>)}</>)}
      {!!devices?.length && card("Where you are signed in", devices.map((d) => row(d.id, d.phone ? SmartphoneIcon : LockIcon, "neutral", d.name, d.detail, d.here ? <Status kind="normal">This one</Status> : m.signOut && <Button variant="secondary" agentConfirm={`Sign out ${d.name}`} aria-label={`Sign out ${d.name}`} disabled={!!m.busy} onClick={() => m.signOut!(d.id)}>Sign out</Button>)))}
    </div></div>
  )
}

export { SignInMethods, type SignInMethodsProps }
