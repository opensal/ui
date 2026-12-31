"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { PadlockIcon } from "../../shared/main-icons"
import { initialsOf } from "../../shared/names"
import { useUnlock, type UnlockOptions } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Tile } from "./parts"

type LockScreenProps = UnlockOptions & {
  open: boolean
  name: string
  /** What is still on the page and not saved: "Your note". Only say so when it is. */
  unsaved?: string
  /** True when they locked it themselves, so it doesn’t say that nobody was there. */
  chosen?: boolean
  /** For a computer more people use. */
  onSwitch?: () => unknown
  className?: string
}

/** Covers the whole app until they show it is them. Nothing behind it can be seen, read out or pressed, and what was being written stays. Your server has to lock too. */
function LockScreen({ open, name, unsaved, chosen, onSwitch, onPassword, onPasskey, onOpen, className }: LockScreenProps) {
  const u = useUnlock({ onPassword, onPasskey, onOpen }), box = React.useRef<HTMLDivElement>(null), id = React.useId(), [ready, setReady] = React.useState(false)
  React.useEffect(() => setReady(true), [])
  React.useEffect(() => {
    if (!open || !ready) return
    const was = document.activeElement as HTMLElement | null, off = [...document.body.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e !== box.current && !e.inert); off.forEach((e) => { e.inert = true }); box.current?.querySelector<HTMLElement>("button, input")?.focus()
    return () => { off.forEach((e) => { e.inert = false }); was?.focus?.() }
  }, [open, ready])
  if (!open || !ready) return null
  return createPortal(
    <div ref={box} role="dialog" aria-modal="true" aria-labelledby={id} data-slot="lock-screen" className={cn("fixed inset-0 z-100 flex flex-col items-center overflow-y-auto bg-background px-5 py-[max(28px,env(safe-area-inset-top))] text-base/5.5 text-foreground", className)}>
      <div className="m-auto flex w-full max-w-90 flex-col items-center gap-5 text-center">
        <span className="relative"><Tile tone="blue" size={76} round>{initialsOf(name)}</Tile><span aria-hidden="true" className="absolute -right-1.5 -bottom-1.5 flex size-8 items-center justify-center rounded-full border-3 border-background bg-primary text-primary-foreground"><Icon icon={PadlockIcon} size={16} /></span></span>
        <div className="flex flex-col gap-1.5"><h1 id={id} className="text-[26px]/8 font-semibold tracking-[-0.6px]">Locked</h1><p className="text-muted-foreground">{name}, {chosen ? "you locked this." : "nobody touched this for a while."}{unsaved && ` ${unsaved} is still here.`}</p></div>
        {u.wrong && <Alert variant="destructive" className="w-full text-left">{u.wrong}</Alert>}
        {u.withPasskey && <Button size="lg" personOnly className="w-full" disabled={u.busy} onClick={u.withPasskey}>Use my passkey</Button>}
        {onPassword && <form method="post" className="flex w-full flex-col gap-3 text-left" onSubmit={(e) => { e.preventDefault(); u.withPassword() }}><input type="text" name="username" autoComplete="username" value={name} readOnly hidden /><Field agentSecret><FieldLabel>Password</FieldLabel><Input type="password" name="password" autoComplete="current-password" disabled={u.busy} value={u.password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => u.setPassword(e.target.value)} className="h-12 pointer-coarse:h-12" /></Field><Button type="submit" size="lg" personOnly variant={u.withPasskey ? "secondary" : "default"} className="w-full" disabled={u.busy}>Unlock</Button></form>}
        {onSwitch && <Button variant="ghost" disabled={u.busy} onClick={onSwitch}>Sign in as somebody else</Button>}
      </div>
    </div>, document.body)
}

const TOUCHES = ["pointerdown", "keydown", "wheel", "touchstart"] as const
interface IdleLockOptions {
  /** Minutes without a touch. */
  minutes: number
  onLock: () => void
  /** True during a video visit: somebody is there without touching anything. */
  paused?: boolean
  /** Called at most once a minute while they are working, so your server's own clock starts again too. */
  onHere?: () => void
  /** A touch in one window counts for every window with the same word. */
  shared?: string
}
/** Says when nobody touched the app for a while, also after the computer slept. */
function useIdleLock({ minutes, onLock, paused, onHere, shared = "opensal-touched" }: IdleLockOptions) {
  const last = React.useRef(0), told = React.useRef(0), now = React.useRef({ onLock, onHere, paused }); React.useEffect(() => { now.current = { onLock, onHere, paused } })
  React.useEffect(() => {
    last.current = told.current = Date.now(); const most = minutes * 60_000
    const others = () => { try { return Number(localStorage.getItem(shared)) || 0 } catch { return 0 } }, touched = () => { const t = Date.now(); if (t - Math.max(last.current, others()) > most) return look(); last.current = t; try { localStorage.setItem(shared, String(t)) } catch { /* Only this window counts then. */ } }
    const look = () => { const t = Date.now(); if (now.current.paused) last.current = t; const touch = Math.max(last.current, others()); if (t - touch > most) return now.current.onLock(); if (touch > told.current && t - told.current > 60_000) { told.current = t; now.current.onHere?.() } }
    TOUCHES.forEach((e) => window.addEventListener(e, touched, { passive: true, capture: true })); document.addEventListener("visibilitychange", look); const clock = setInterval(look, 5000)
    return () => { TOUCHES.forEach((e) => window.removeEventListener(e, touched, { capture: true })); document.removeEventListener("visibilitychange", look); clearInterval(clock) }
  }, [minutes, shared])
  /** Call it when they unlocked. */
  return React.useCallback(() => { last.current = told.current = Date.now(); try { localStorage.setItem(shared, String(Date.now())) } catch { /* Only this window counts then. */ } }, [shared])
}

export { LockScreen, useIdleLock, type IdleLockOptions, type LockScreenProps }
