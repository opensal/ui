"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { ArrowRightIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Field, FieldError, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Logo } from "../parts/logo"
import { authClient } from "@/lib/auth-client"
import { BackupCodes, Code, SecondStep } from "../parts/account-steps"
import { textLink } from "../parts/page"
import { bigButton, SplitScreen } from "../parts/split"
import { choosePlace } from "../prove/actions"
import { Unlock } from "../prove/idle-lock"
import { chooseClinic } from "./actions"

type Step = "password" | "code" | "backup" | "second" | "codes" | "clinic" | "forgot"
/** Where somebody is, as the server sees it. */
export type Start = { at: "none" | "half" | "off" | "new" } | { at: "place"; places: string[] } | { at: "locked"; name: string; initials: string }
const SAYS = { off: "Your access here was turned off. Ask the owner of your clinic.", new: "You are signed in, but not part of a clinic yet. Open the link in your invite again." }
const big = bigButton

/** Sign-in in three steps: password, a second step, and which location. With `real` it goes to Better Auth; without it anything works. See lib/session.ts. */
export function SignIn({ sample, real, start = { at: "none" }, brand = "Example Clinic" }: { sample: boolean; real?: boolean; start?: Start; brand?: string }) {
  const [password, setPassword] = React.useState(""), [busy, setBusy] = React.useState(false), [codes, setCodes] = React.useState<string[] | undefined>(), [app, setApp] = React.useState(true)
  const [step, setStep] = React.useState<Step>(start.at === "place" ? "clinic" : "password"), [email, setEmail] = React.useState(""), [wrong, setWrong] = React.useState(""), [said, setSaid] = React.useState(""), title = React.useRef<HTMLHeadingElement>(null), first = React.useRef(true)
  const go = (to: Step, words = "") => { setWrong(""); setSaid(words); setStep(to) }
  React.useEffect(() => { if (first.current) { first.current = false; return } title.current?.focus() }, [step])
  /** One of the checks of the real sign-in. It gives the words for when it went wrong, or null when it went on. */
  const check = async (work: () => Promise<string | null>) => { setBusy(true); setWrong(""); try { const words = await work(); if (words) setWrong(words) } catch { setWrong("That didn’t work. Check your connection and try again.") } finally { setBusy(false) } }, inside = () => { location.assign("/sign-in"); return null }
  const signIn = (typed: string) => check(async () => {
    const { data, error } = await authClient.signIn.email({ email, password: typed })
    if (error) return error.status === 429 ? "Too many tries. Wait 15 minutes, or use your passkey." : error.status === 403 ? "Open the link in our email first." : "The email or the password isn’t right."
    setPassword(typed); const next = data as { twoFactorRedirect?: boolean; twoFactorMethods?: string[] }
    if (next.twoFactorRedirect) { setApp(!!next.twoFactorMethods?.includes("totp")); go("code") } else go("second")
    return null
  })
  const passkey = () => (real ? void check(async () => { const r = await authClient.signIn.passkey(); return r?.error ? "That passkey didn’t work. Try again, or use your password." : inside() }) : go("clinic"))
  if (start.at === "locked") return <main className="flex min-h-svh flex-col items-center justify-center bg-background p-6 text-sm text-foreground"><Unlock name={start.name} initials={start.initials} /></main>
  const head = (words: string) => <h1 ref={title} tabIndex={-1} className="text-3xl/9 font-semibold tracking-[-0.7px] outline-none">{words}</h1>
  return (
    <SplitScreen brand={brand} line="Everyone you care for, in one place." faces={["rowan", "finn"]}>
        {step === "password" && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (!/^\S+@\S+\.\S+$/.test(email) || !f.get("password")) return setWrong("Enter your work email and your password."); if (real) void signIn(String(f.get("password"))); else go("code") }}>{head("Sign in")}
          <Field><FieldLabel>Work email</FieldLabel><Input type="email" name="email" autoComplete="username" placeholder="dr.test@example.com" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} /></Field>
          <div className="relative"><Field invalid={!!wrong} agentSecret><FieldLabel>Password</FieldLabel><Input type="password" name="password" autoComplete="current-password" />{wrong && <FieldError>{wrong}</FieldError>}</Field><Button variant="link" size="link" onClick={() => go("forgot")} className="absolute -top-0.75 right-0">Forgot it?</Button></div>
          <Button type="submit" disabled={busy} className={big}>Continue</Button><Button variant="secondary" personOnly={real} disabled={busy} onClick={passkey} className={big}>Use a passkey</Button><p className="text-muted-foreground">Only for staff of this clinic. Every sign-in is recorded.</p><p>New here? <a href="/sign-up" className={textLink}>Create your clinic</a></p></form>}
        {step === "code" && !app && <>{head("Use your passkey")}<p className="-mt-2 text-muted-foreground">Your account needs a passkey as well as the password.</p>{wrong && <p role="alert" className="text-destructive">{wrong}</p>}<Button personOnly disabled={busy} onClick={passkey} className={big}>Use my passkey</Button><Button variant="secondary" onClick={() => go("backup")} className={big}>Use a backup code</Button><Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></>}
        {step === "backup" && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); const code = String(new FormData(e.currentTarget).get("backup") ?? "").trim(); if (!code) return setWrong("Type one of your backup codes."); if (!real) return go("clinic"); void check(async () => { const r = await authClient.twoFactor.verifyBackupCode({ code }); return r.error ? "That code isn’t right, or it was used before." : inside() }) }}>{head("Use a backup code")}<p className="-mt-2 text-muted-foreground">One of the codes you saved when you set up your account. Each works once.</p><Field invalid={!!wrong} agentSecret><FieldLabel>Backup code</FieldLabel><Input name="backup" autoComplete="off" spellCheck={false} className="font-mono" />{wrong && <FieldError>{wrong}</FieldError>}</Field><Button type="submit" disabled={busy} className={big}>Continue</Button><Button variant="ghost" onClick={() => go("code")} className="w-full">Back</Button><p className="text-[13px]/4.5 text-muted-foreground">No codes left? Ask the owner of your clinic to reset your sign-in.</p></form>}
        {step === "second" && <SecondStep password={password} onBack={() => go("password")} onNext={(c) => { setCodes(c); go("codes") }} />}{step === "codes" && <BackupCodes codes={codes} onNext={inside} />}
        {step === "code" && app && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); const code = String(new FormData(e.currentTarget).get("code") ?? ""); if (code.length !== 6) return setWrong("Type all 6 numbers."); if (!real) return go("clinic"); void check(async () => { const r = await authClient.twoFactor.verifyTotp({ code }); return !r.error ? inside() : r.error.status === 429 ? "Too many tries. Wait 15 minutes." : "Those numbers aren’t right. Use the newest ones." }) }}>{head("Check your phone")}<p className="-mt-2 text-muted-foreground">Type the 6 numbers from your sign-in app.</p><Code wrong={!!wrong} />{wrong && <p role="alert" className="text-destructive">{wrong}</p>}<Button type="submit" disabled={busy} className={big}>Continue</Button><Button variant="secondary" onClick={() => go("backup")} className={big}>Use a backup code</Button><Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        {step === "clinic" && start.at === "place" && <form action={choosePlace} className="contents">{head("Where are you today?")}{start.places.map((p) => <button key={p} type="submit" name="place" value={p} className={PLACE}><Logo size={40} /><b className="flex-1 font-semibold">{p}</b><Icon icon={ArrowRightIcon} size={20} /></button>)}</form>}
        {step === "clinic" && start.at !== "place" && <form action={chooseClinic} className="contents">{head("Which clinic?")}{[["main", "Example Clinic, Main Street", "6 visits today"], ["riverside", "Example Clinic, Riverside", "You are not booked here today"]].map(([id, name, detail]) => <button key={id} type="submit" name="clinic" value={id} className={PLACE}><Logo size={40} /><span className="flex-1"><b className="font-semibold">{name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{detail}</span></span><Icon icon={ArrowRightIcon} size={20} /></button>)}<Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        {step === "forgot" && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); if (real) void authClient.requestPasswordReset({ email }).catch(() => {}); go("password", "If that email belongs to somebody here, a link is on its way.") }}>{head("Reset your password")}<p className="text-muted-foreground">We will send a link to your work email.</p><Field><FieldLabel>Work email</FieldLabel><Input type="email" autoComplete="username" required value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} /></Field><Button type="submit" className={big}>Send the link</Button><Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        <p role="status" className={cn(!said && "sr-only", "font-semibold text-status-normal")}>{said}</p>
        {step === "password" && (start.at === "off" || start.at === "new") && <div className="flex flex-col gap-2 rounded-[16px] bg-status-pending-surface px-4 py-3 text-status-pending"><p>{SAYS[start.at]}</p></div>}
        {!real && <p className="rounded-[16px] bg-status-pending-surface px-4 py-3 text-status-pending">{sample ? "Sample app with made-up people. Any password and any six numbers work." : "The sample sign-in is off here. Set up the real one: see the README."}</p>}
    </SplitScreen>
  )
}
const PLACE = "flex min-h-19 w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
