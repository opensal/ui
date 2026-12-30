"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { usePathname, useRouter } from "next/navigation"

import { Initials } from "@/components/opensal/main/parts"
import { Button } from "@/components/opensal/ui/button"
import { authClient } from "@/lib/auth-client"
import { TextBox } from "../parts/form"
import { bigButton } from "../parts/split"
import { signOut } from "../sign-in/actions"
import { here, unlockByPassword, ways } from "./actions"

const KEY = "opensal-touched", TOUCHES = ["pointerdown", "keydown", "wheel", "touchstart"] as const
/**
 * Covers the app when nobody touched it for a while. What was being written stays underneath.
 * The server locks as well, by its own clock, so taking the cover away in a browser opens nothing.
 */
export function IdleLock({ after, name, initials }: { after: number; name: string; initials: string }) {
  const [locked, setLocked] = React.useState(false), inCall = usePathname().startsWith("/telehealth/room/"), last = React.useRef(0), told = React.useRef(0), box = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    last.current = told.current = Date.now()
    const touched = () => { const now = Date.now(); if (now - last.current > after * 60_000) return; last.current = now; try { localStorage.setItem(KEY, String(now)) } catch { /* Only this window counts then. */ } }
    const look = () => {
      let other = 0; try { other = Number(localStorage.getItem(KEY)) || 0 } catch { /* Only this window counts then. */ }
      const now = Date.now(); if (inCall) last.current = now
      const touch = Math.max(last.current, other); if (now - touch > after * 60_000) return setLocked(true)
      if (touch > told.current && now - told.current > 60_000) { told.current = now; void here().then((yes) => { if (!yes) setLocked(true) }, () => {}) }
    }
    TOUCHES.forEach((t) => window.addEventListener(t, touched, { passive: true, capture: true })); document.addEventListener("visibilitychange", look); const clock = setInterval(look, 10_000)
    return () => { TOUCHES.forEach((t) => window.removeEventListener(t, touched, { capture: true })); document.removeEventListener("visibilitychange", look); clearInterval(clock) }
  }, [after, inCall])
  // Nothing behind the cover can be read, reached with a key, or pressed.
  React.useEffect(() => { if (!locked) return; const off = [...document.body.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e !== box.current && !e.inert); off.forEach((e) => { e.inert = true }); return () => off.forEach((e) => { e.inert = false }) }, [locked])
  if (!locked) return null
  return createPortal(<div ref={box} role="dialog" aria-modal="true" aria-label="Locked" className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-y-auto bg-background p-6 text-sm text-foreground"><Unlock name={name} initials={initials} onOpen={() => { last.current = told.current = Date.now(); try { localStorage.setItem(KEY, String(Date.now())) } catch { /* Only this window counts then. */ } setLocked(false) }} /></div>, document.body)
}

/** The way back in: a passkey, or the password. */
export function Unlock({ name, initials, onOpen }: { name: string; initials: string; onOpen?: () => void }) {
  const [password, setPassword] = React.useState(""), [wrong, setWrong] = React.useState(""), [busy, setBusy] = React.useState(false), router = useRouter(), [passkey, setPasskey] = React.useState(false)
  React.useEffect(() => { void ways().then((w) => setPasskey(!!w?.passkey), () => {}) }, [])
  const open = () => { setPassword(""); if (onOpen) onOpen(); else location.assign("/welcome"); router.refresh() }
  const said = async (ok: boolean, words: string) => { setBusy(false); if (ok) return open(); setWrong(words) }
  return <div className="flex w-full max-w-90 flex-col items-center gap-4 text-center"><Initials size={64}>{initials}</Initials><div><h1 className="text-2xl/8 font-semibold tracking-[-0.5px]">Locked</h1><p className="text-muted-foreground">{name}, nobody touched this for a while.{onOpen && " What you were writing is still here."}</p></div>
    {passkey && <Button personOnly className={bigButton} disabled={busy} onClick={async () => { setBusy(true); setWrong(""); const r = await authClient.signIn.passkey().catch(() => null); void said(!!r && !r.error, "That passkey didn’t work. Use your password.") }}>Use my passkey</Button>}
    <form method="post" className="flex w-full flex-col gap-3 text-left" onSubmit={async (e) => { e.preventDefault(); if (!password) return setWrong("Type your password."); setBusy(true); setWrong(""); void said(await unlockByPassword(password).catch(() => false), "That isn’t right. After five wrong tries you have to sign in again.") }}><TextBox label="Password" type="password" name="password" autoComplete="current-password" secret value={password} onChange={setPassword} error={wrong || undefined} /><Button type="submit" variant={passkey ? "secondary" : "default"} className={bigButton} disabled={busy}>Unlock</Button></form>
    <form action={signOut}><Button type="submit" variant="ghost">Sign in as somebody else</Button></form></div>
}
