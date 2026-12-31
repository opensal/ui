"use client"

import * as React from "react"

import { BackupCodes as Codes } from "@/components/opensal/signin/backup-codes"
import { CodeInput } from "@/components/opensal/signin/code-input"
import { SecondStep as Choose } from "@/components/opensal/signin/second-step"
import { authClient } from "@/lib/auth-client"
import { TextBox, Tick } from "./form"

/** The six boxes, for a form that sends itself: the numbers are in `code`. */
export function Code({ wrong }: { wrong: boolean }) {
  const [code, setCode] = React.useState("")
  return <><input type="hidden" name="code" value={code} /><CodeInput value={code} onChange={setCode} invalid={wrong} /></>
}
export const isLongEnough = (p: string) => p.length >= 12
const COMMON = /password|123456|qwerty|letmein|welcome/i
/** A new password with its two rules. The server checks them again. */
export function NewPassword({ value, onChange }: { value: string; onChange: (password: string) => void }) {
  return <><TextBox label="Password" type="password" name="password" autoComplete="new-password" secret value={value} onChange={onChange} /><ul className="-mt-2"><Tick done={isLongEnough(value)}>12 letters or more</Tick><Tick done={value.length > 0 && !COMMON.test(value)}>Not on a list of stolen passwords</Tick></ul></>
}
export const passwordIsFine = (p: string) => isLongEnough(p) && !COMMON.test(p)

type App = { link: string; key: string; codes: string[] }
const STUCK = "This didn’t start. Go back and try again.", SAMPLE_APP: App = { link: "otpauth://totp/Sample?secret=DEMODEMODEMODEMO", key: "DEMODEMODEMODEMO", codes: [] }
/**
 * Choosing how to confirm that it is you, besides the password.
 * With a `password` it is real: the passkey or the app is set up, and `onNext` gets the backup codes. Without one it is the sample.
 */
export function SecondStep({ password, onNext, onBack }: { password?: string; onNext: (codes?: string[]) => void; onBack: () => void }) {
  const app = React.useRef<App | null>(null), real = password !== undefined
  /** Both ways get backup codes, so both start here. */
  const start = async (): Promise<App> => {
    if (app.current) return app.current
    if (!real) return SAMPLE_APP
    const { data } = await authClient.twoFactor.enable({ password }); if (!data || !("totpURI" in data) || !data.totpURI) throw new Error(STUCK)
    return (app.current = { link: data.totpURI, key: new URL(data.totpURI).searchParams.get("secret") ?? "", codes: data.backupCodes ?? [] })
  }
  const passkey = async () => {
    if (!real) return onNext()
    const made = await start().catch(() => null); if (!made) return STUCK
    const added = await authClient.passkey.addPasskey({ name: "Passkey" }); if (!added || added.error) return "Your device didn’t make a passkey. Try again, or use a sign-in app."
    const tried = await authClient.signIn.passkey(); if (tried?.error) return "Use the new passkey once, to check that it works."
    onNext(made.codes)
  }
  const code = async (six: string) => { if (!real) return onNext(); const r = await authClient.twoFactor.verifyTotp({ code: six }); if (r.error) return "Those numbers aren’t right. Use the newest ones."; onNext(app.current?.codes) }
  return <Choose onPasskey={passkey} onStartApp={start} onCode={code} onBack={onBack} />
}
const SAMPLE_CODES = ["4K7P", "9QRT", "B2XW", "H8LM", "T5VC", "M3ZN", "W6GD", "R1JY"].map((c) => `${c}-DEMO`)
/** Codes for the day the phone is lost, shown once. */
export const BackupCodes = ({ codes = SAMPLE_CODES, onNext }: { codes?: string[]; onNext: () => void }) => <Codes codes={codes} onDone={onNext} />
