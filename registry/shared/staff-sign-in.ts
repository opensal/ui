// Signing in with two steps: what the parts need to know. Shared by the web and React Native. Nothing here checks a password or a code: your server does.
import * as React from "react"

/** What a check says back. Words are shown to the person. Nothing means it was right. A check that throws says the connection failed. */
export type Said = string | null | undefined | void
const OFFLINE = "That didn’t work. Check your connection and try again."

/** Runs one check at a time, and keeps what went wrong until the next one. */
export function useCheck() {
  const [busy, setBusy] = React.useState(false), [wrong, setWrong] = React.useState<string | null>(null), running = React.useRef(false), live = React.useRef(true)
  React.useEffect(() => { live.current = true; return () => { live.current = false } }, [])
  const run = async (check: () => Said | Promise<Said>): Promise<boolean> => {
    if (running.current) return false
    running.current = true; setBusy(true); setWrong(null); let said: Said = OFFLINE
    try { said = await check() } catch { /* The words for a lost connection stay. */ }
    running.current = false; if (live.current) { setBusy(false); setWrong(said || null) }
    return !said
  }
  return { busy, wrong, setWrong, run }
}

export const PASSWORD_LENGTH = 12
/** The two things a new password needs. Check them again on your server, with a real list of stolen passwords. */
export function passwordRules(password: string, not: string[] = []) {
  const low = password.toLowerCase(), about = not.flatMap((w) => w.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter((w) => w.length > 3)
  return [{ id: "long", words: `${PASSWORD_LENGTH} letters or more`, ok: password.length >= PASSWORD_LENGTH }, { id: "hard", words: "Hard to guess, without your name", ok: password.length > 0 && !/passw|123456|qwerty|letmein|welcome|(.)\1{5}/.test(low) && !about.some((w) => low.includes(w)) }]
}
export const passwordIsFine = (password: string, not?: string[]) => passwordRules(password, not).every((r) => r.ok)
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

/** The numbers of a code box: only digits, and never more than fit. A pasted "464 824" works. */
export const digits = (text: string, length: number) => text.replace(/\D/g, "").slice(0, length)
/** A setup key in groups of four, so it can be typed from the screen. */
export const inFours = (key: string) => key.replace(/\s/g, "").match(/.{1,4}/g)?.join(" ") ?? ""

export type SecondWay = "passkey" | "app"
/** What comes after the password. "done" is for a service that asks for the second step in another place. */
export type AfterPassword = { next: SecondWay | "done" } | { wrong: string }
export interface SignInOptions {
  /** Check the password on your server. Say what comes next, or what is wrong, in words that never tell whether the email is known. */
  onPassword: (email: string, password: string) => Promise<AfterPassword>
  /** Six numbers from a sign-in app. */
  onCode?: (code: string) => Said | Promise<Said>
  /** Ask the device for a passkey. It takes the place of the password and the code. */
  onPasskey?: () => Said | Promise<Said>
  onBackupCode?: (code: string) => Said | Promise<Said>
  /** Send a link for a new password. The form says the same whether the email is known or not. */
  onForgot?: (email: string) => unknown
  defaultEmail?: string
}
export type SignInStep = "password" | "code" | "passkey" | "backup" | "forgot"
export function useSignIn({ onPassword, onCode, onPasskey, onBackupCode, onForgot, defaultEmail = "" }: SignInOptions) {
  const [step, setStep] = React.useState<SignInStep>("password"), [email, setEmail] = React.useState(defaultEmail), [password, setPassword] = React.useState(""), [code, setCode] = React.useState(""), [note, setNote] = React.useState<string | null>(null), [second, setSecond] = React.useState<SecondWay>("app"), check = useCheck()
  const go = (to: SignInStep, words: string | null = null) => { check.setWrong(null); setCode(""); setNote(words); setStep(to) }
  const signIn = () => {
    if (!isEmail(email) || !password) return check.setWrong("Enter your email and your password.")
    void check.run(async () => { const r = await onPassword(email.trim(), password); if ("wrong" in r) return r.wrong; setPassword(""); if (r.next !== "done") { setSecond(r.next); go(r.next === "app" ? "code" : "passkey") } })
  }
  const withCode = () => { if (code.length !== 6) return check.setWrong("Type all 6 numbers."); void check.run(async () => { const said = await onCode?.(code); if (said) setCode(""); return said }) }
  const withBackup = () => { if (!code.trim()) return check.setWrong("Type one of your backup codes."); void check.run(() => onBackupCode?.(code.trim())) }
  const forgot = () => { if (!isEmail(email)) return check.setWrong("Enter your email."); void check.run(async () => { await onForgot?.(email.trim()); go("password", "If that email belongs to somebody here, a link is on its way.") }) }
  return { step, go, email, setEmail, password, setPassword, code, setCode, note, busy: check.busy, wrong: check.wrong, second: second === "app" ? ("code" as const) : ("passkey" as const), signIn, withCode, withBackup, forgot, passkey: onPasskey && (() => void check.run(onPasskey)) }
}

export interface SecondStepOptions {
  /** Which ways to offer, the safest first. */
  ways?: SecondWay[]
  /** Make a passkey on this device, and use it once so you know it works. */
  onPasskey?: () => Said | Promise<Said>
  /** Start a sign-in app: give the link for the code to scan, and the key to type. Make both on your server. */
  onStartApp?: () => Promise<{ link: string; key: string }>
  /** The first six numbers from the app. */
  onCode?: (code: string) => Said | Promise<Said>
}
export function useSecondStep({ ways = ["passkey", "app"], onPasskey, onStartApp, onCode }: SecondStepOptions) {
  const [way, setWay] = React.useState<SecondWay>(ways[0] ?? "passkey"), [app, setApp] = React.useState<{ link: string; key: string } | null>(null), [code, setCode] = React.useState(""), check = useCheck(), started = React.useRef(false)
  const start = () => { if (started.current || !onStartApp) return; started.current = true; void check.run(async () => { try { setApp(await onStartApp()) } catch (e) { started.current = false; throw e } }) }
  const choose = (to: SecondWay) => { check.setWrong(null); setWay(to); if (to === "app") start() }
  const first = React.useRef(start); React.useEffect(() => { first.current = start }); React.useEffect(() => { if ((ways[0] ?? "passkey") === "app") first.current() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => { if (way === "passkey") return void check.run(() => onPasskey?.()); if (!app) return start(); if (code.length !== 6) return check.setWrong("Type all 6 numbers."); void check.run(async () => { const said = await onCode?.(code); if (said) setCode(""); return said }) }
  return { ways, way, choose, app, code, setCode, next, busy: check.busy, wrong: check.wrong }
}
export const WAYS: Record<SecondWay, { name: string; detail: string }> = { passkey: { name: "Passkey", detail: "Your face, fingerprint or device PIN. The safest." }, app: { name: "Sign-in app", detail: "Six numbers that change every 30 seconds." } }

export interface UnlockOptions { /** Check the password on your server. After a few wrong ones, end the session there. */ onPassword?: (password: string) => Said | Promise<Said>; /** A passkey, or the face or finger check of the phone. */ onPasskey?: () => Said | Promise<Said>; /** Called when it is open again. */ onOpen: () => void }
export function useUnlock({ onPassword, onPasskey, onOpen }: UnlockOptions) {
  const [password, setPassword] = React.useState(""), check = useCheck(), open = (ok: boolean) => { if (ok) { setPassword(""); onOpen() } }
  return { password, setPassword, busy: check.busy, wrong: check.wrong, withPassword: () => { if (!password) return check.setWrong("Type your password."); void check.run(() => onPassword?.(password)).then(open) }, withPasskey: onPasskey && (() => void check.run(onPasskey).then(open)) }
}

export interface ConfirmOptions { onCode?: (code: string) => Said | Promise<Said>; onPasskey?: () => Said | Promise<Said>; /** It is them. Do what they asked for now. */ onConfirmed: () => void }
export function useConfirm({ onCode, onPasskey, onConfirmed }: ConfirmOptions) {
  const [code, setCode] = React.useState(""), check = useCheck(), done = (ok: boolean) => { setCode(""); if (ok) onConfirmed() }
  return { code, setCode, busy: check.busy, wrong: check.wrong, withCode: onCode && (() => { if (code.length !== 6) return check.setWrong("Type all 6 numbers."); void check.run(() => onCode(code)).then(done) }), withPasskey: onPasskey && (() => void check.run(onPasskey).then(done)) }
}

export interface Passkey { id: string; name: string; /** "Added October 2" */ detail?: string }
export interface SignedInDevice { id: string; name: string; /** "Main Street, today at 9:10" */ detail?: string; /** The one they hold now. */ here?: boolean; phone?: boolean }
export interface MethodsOptions {
  passkeys: Passkey[]
  /** A sign-in app is set up. */
  app?: boolean
  onAddPasskey?: () => Said | Promise<Said>
  onRemovePasskey?: (id: string) => Said | Promise<Said>
  onSignOut?: (id: string) => Said | Promise<Said>
}
export function useMethods({ passkeys, app, onAddPasskey, onRemovePasskey, onSignOut }: MethodsOptions) {
  const check = useCheck(), [on, setOn] = React.useState(""), act = (id: string, work: () => Said | Promise<Said>) => { setOn(id); void check.run(work) }
  return { busy: check.busy ? on : "", wrong: check.wrong, /** The last way in can never be removed. */ last: passkeys.length === 1 && !app, add: onAddPasskey && (() => act("add", onAddPasskey)), remove: onRemovePasskey && ((id: string) => act(id, () => onRemovePasskey(id))), signOut: onSignOut && ((id: string) => act(id, () => onSignOut(id))) }
}
