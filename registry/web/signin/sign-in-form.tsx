"use client"

import * as React from "react"

import { initialsOf } from "../../shared/names"
import { useSignIn, type SignInOptions } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldLabel, Input } from "../ui/field"
import { CodeInput } from "./code-input"
import type { SignInApp } from "./parts"

type SignInFormProps = Omit<React.ComponentProps<"section">, "children" | "title"> & SignInOptions & {
  title?: string
  /** Under the button: "Only for staff of this clinic. Every sign-in is recorded." Only say what is true. */
  note?: React.ReactNode
}

/** Signing in with two steps: the password, then a passkey or six numbers, with backup codes for a lost phone. It fits its column, on any page. */
function SignInForm({ title = "Sign in", note, onPassword, onCode, onPasskey, onBackupCode, onForgot, defaultEmail, className, ...props }: SignInFormProps) {
  const s = useSignIn({ onPassword, onCode, onPasskey, onBackupCode, onForgot, defaultEmail }), top = React.useRef<HTMLHeadingElement>(null), first = React.useRef(true)
  React.useEffect(() => { if (first.current) { first.current = false; return } top.current?.focus() }, [s.step])
  const submit = (work: () => void) => (e: React.FormEvent) => { e.preventDefault(); work() }, head = (words: string, more?: string) => <div className="flex flex-col gap-1.5"><h1 ref={top} tabIndex={-1} className="text-[28px]/8.5 font-semibold tracking-[-0.7px] text-pretty outline-none">{words}</h1>{more && <p className="text-muted-foreground">{more}</p>}</div>
  const oops = s.wrong && <Alert variant="destructive">{s.wrong}</Alert>, big = "w-full", back = <Button variant="ghost" size="lg" className={big} disabled={s.busy} onClick={() => s.go("password")}>Back</Button>
  const mail = <Field><FieldLabel>Work email</FieldLabel><Input type="email" name="email" autoComplete="username" autoCapitalize="none" spellCheck={false} disabled={s.busy} value={s.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => s.setEmail(e.target.value)} className="h-12 pointer-coarse:h-12" /></Field>
  return (
    <section aria-label={title} aria-busy={s.busy || undefined} {...props} className={cn("flex w-full max-w-100 min-w-0 flex-col text-base/5.5 text-foreground", className)}>
      {s.step === "password" && <form method="post" className="flex flex-col gap-4.5" onSubmit={submit(s.signIn)}>{head(title)}{s.note && <Alert variant="success">{s.note}</Alert>}{mail}
        <div className="relative"><Field agentSecret><FieldLabel>Password</FieldLabel><Input type="password" name="password" autoComplete="current-password" disabled={s.busy} value={s.password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => s.setPassword(e.target.value)} className="h-12 pointer-coarse:h-12" /></Field>{onForgot && <Button variant="link" size="link" onClick={() => s.go("forgot")} className="absolute -top-0.5 right-0">Forgot it?</Button>}</div>
        {oops}<div className="flex flex-col gap-2.5"><Button type="submit" size="lg" className={big} disabled={s.busy}>Continue</Button>{s.passkey && <Button variant="secondary" size="lg" personOnly className={big} disabled={s.busy} onClick={s.passkey}>Use a passkey</Button>}</div>{note && <div className="text-sm text-muted-foreground">{note}</div>}</form>}
      {s.step === "code" && <form method="post" className="flex flex-col gap-4.5" onSubmit={submit(s.withCode)}>{head("Check your phone", "Type the 6 numbers from your sign-in app.")}<CodeInput value={s.code} onChange={s.setCode} invalid={!!s.wrong} disabled={s.busy} />{oops}<div className="flex flex-col gap-2.5"><Button type="submit" size="lg" personOnly className={big} disabled={s.busy}>Continue</Button>{onBackupCode && <Button variant="secondary" size="lg" className={big} disabled={s.busy} onClick={() => s.go("backup")}>Use a backup code</Button>}{back}</div></form>}
      {s.step === "passkey" && <div className="flex flex-col gap-4.5">{head("Use your passkey", "Your account needs it as well as the password.")}{oops}<div className="flex flex-col gap-2.5"><Button size="lg" personOnly className={big} disabled={s.busy} onClick={s.passkey}>Use my passkey</Button>{onBackupCode && <Button variant="secondary" size="lg" className={big} disabled={s.busy} onClick={() => s.go("backup")}>Use a backup code</Button>}{back}</div></div>}
      {s.step === "backup" && <form method="post" className="flex flex-col gap-4.5" onSubmit={submit(s.withBackup)}>{head("Use a backup code", "One of the codes you saved when you set up your account. Each works once.")}<Field agentSecret><FieldLabel>Backup code</FieldLabel><Input name="backup" autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={s.busy} value={s.code} onChange={(e: React.ChangeEvent<HTMLInputElement>) => s.setCode(e.target.value)} className="h-12 font-mono pointer-coarse:h-12" /></Field>{oops}<div className="flex flex-col gap-2.5"><Button type="submit" size="lg" personOnly className={big} disabled={s.busy}>Continue</Button><Button variant="ghost" size="lg" className={big} disabled={s.busy} onClick={() => s.go(s.second)}>Back</Button></div></form>}
      {s.step === "forgot" && <form method="post" className="flex flex-col gap-4.5" onSubmit={submit(s.forgot)}>{head("Reset your password", "We send a link to your work email.")}{mail}{oops}<div className="flex flex-col gap-2.5"><Button type="submit" size="lg" className={big} disabled={s.busy}>Send the link</Button>{back}</div></form>}
    </section>
  )
}

type SignInFrameProps = Omit<React.ComponentProps<"div">, "children"> & {
  app: SignInApp
  /** One line about your app, on a computer and a tablet. */
  line?: string
  detail?: string
  /** A picture for the bottom of the panel. It is only a decoration. */
  art?: React.ReactNode
  children: React.ReactNode
}
/** A page for it: your name and a line on your color, and the form beside it. On a phone your name comes first, and the form has the rest. */
function SignInFrame({ app, line, detail, art, className, children, ...props }: SignInFrameProps) {
  return (
    <div {...props} className={cn("@container/page min-h-svh w-full bg-background text-base/5.5 text-foreground", className)}><div className="flex min-h-svh w-full flex-col @2xl/page:flex-row">
      <header className="flex shrink-0 flex-col rounded-b-[32px] bg-primary px-6 pt-[max(24px,env(safe-area-inset-top))] pb-6 text-primary-foreground @2xl/page:w-[44%] @2xl/page:overflow-hidden @2xl/page:rounded-none @2xl/page:px-8 @2xl/page:pt-9 @2xl/page:pb-0 @5xl/page:w-[52%] @5xl/page:px-12 @5xl/page:pt-11"><span className="flex items-center gap-3 text-lg/6 font-semibold"><span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-primary-foreground/15 text-sm">{app.mark?.(24) ?? initialsOf(app.name)}</span>{app.name}</span>
        <div className="mt-auto hidden flex-col gap-3 pb-9 @2xl/page:flex">{line && <p className="text-4xl/10.5 font-semibold tracking-[-1.4px] text-pretty @5xl/page:text-[46px]/13">{line}</p>}{detail && <p className="max-w-115 text-lg/6.5">{detail}</p>}</div>{art && <div aria-hidden="true" className="hidden shrink-0 items-end overflow-hidden @2xl/page:flex">{art}</div>}</header>
      <main className="flex min-w-0 flex-1 flex-col items-center px-5 pt-7.5 pb-[max(30px,env(safe-area-inset-bottom))] @2xl/page:justify-center @2xl/page:p-10">{children}</main>
    </div></div>
  )
}

export { SignInForm, SignInFrame, type SignInFormProps, type SignInFrameProps }
