"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE, person } from "@/components/opensal/shared/art/people"
import { ArrowRightIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Field, FieldError, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Logo } from "../parts/logo"
import { chooseClinic } from "./actions"

type Step = "password" | "code" | "clinic" | "forgot"
const big = "h-12 w-full"

const DOCTOR = person({ skin: "skin1", hair: "hairBrown", clothes: "primaryForeground", shirt: "primary" })

/** Sign-in in three steps: password, a code from your phone, and which clinic. The checks behind it are samples: see lib/session.ts. */
export function SignIn({ sample }: { sample: boolean }) {
  const [step, setStep] = React.useState<Step>("password"), [email, setEmail] = React.useState(""), [wrong, setWrong] = React.useState(""), [said, setSaid] = React.useState(""), title = React.useRef<HTMLHeadingElement>(null), first = React.useRef(true)
  const go = (to: Step, words = "") => { setWrong(""); setSaid(words); setStep(to) }
  React.useEffect(() => { if (first.current) { first.current = false; return } title.current?.focus() }, [step])
  const head = (words: string) => <h1 ref={title} tabIndex={-1} className="text-3xl/9 font-semibold tracking-[-0.7px] outline-none">{words}</h1>
  return (
    <div className="flex min-h-svh flex-col items-stretch bg-background text-sm text-foreground sm:flex-row">
      <div className="flex flex-col rounded-b-[32px] bg-primary px-6 pt-[max(24px,env(safe-area-inset-top))] pb-6 text-primary-foreground sm:w-[44%] sm:shrink-0 sm:overflow-hidden sm:rounded-none sm:px-8 sm:pt-9 sm:pb-0 lg:w-[52%] lg:px-12 lg:pt-11">
        <span className="flex items-center gap-3 text-lg font-semibold"><Logo size={40} onColor />Example Clinic</span>
        <p className="mt-auto hidden text-4xl/10.5 font-semibold tracking-[-1.6px] sm:block lg:text-[46px]/13">Everyone you care for, in one place.</p>
        <div aria-hidden="true" className="mt-6.5 hidden items-end sm:flex"><Picture picture={DOCTOR} width={230} height={249} /><Picture picture={PEOPLE.rowan} width={230} height={249} className="-ml-5.5 hidden lg:block" /><Picture picture={PEOPLE.finn} width={230} height={249} className="-ml-5.5 hidden min-[1360px]:block" /></div>
      </div>
      <main className="flex flex-1 flex-col items-center justify-start px-6 py-7.5 sm:justify-center sm:p-10"><div className="flex w-full max-w-100 flex-col gap-4.5">
        {step === "password" && <form className="contents" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (!/^\S+@\S+\.\S+$/.test(email) || !f.get("password")) return setWrong("Enter your work email and your password."); go("code") }}>{head("Sign in")}
          <Field><FieldLabel>Work email</FieldLabel><Input type="email" name="email" autoComplete="username" placeholder="dr.test@example.com" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} /></Field>
          <div className="relative"><Field invalid={!!wrong} agentSecret><FieldLabel>Password</FieldLabel><Input type="password" name="password" autoComplete="current-password" />{wrong && <FieldError>{wrong}</FieldError>}</Field><Button variant="link" size="link" onClick={() => go("forgot")} className="absolute -top-0.75 right-0">Forgot it?</Button></div>
          <Button type="submit" className={big}>Continue</Button><Button variant="secondary" onClick={() => go("clinic")} className={big}>Use a passkey</Button><p className="text-muted-foreground">Only for staff of this clinic. Every sign-in is recorded.</p></form>}
        {step === "code" && <form className="contents" onSubmit={(e) => { e.preventDefault(); if (String(new FormData(e.currentTarget).get("code") ?? "").length !== 6) return setWrong("Type all 6 numbers."); go("clinic") }}>{head("Check your phone")}<p className="-mt-2 text-muted-foreground">Type the 6 numbers from your sign-in app.</p><Code wrong={!!wrong} />{wrong && <p role="alert" className="text-destructive">{wrong}</p>}<Button type="submit" className={big}>Continue</Button><Button variant="secondary" onClick={() => setSaid("A new code is on its way to your phone.")} className={big}>Send a new code</Button><Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        {step === "clinic" && <form action={chooseClinic} className="contents">{head("Which clinic?")}{[["main", "Example Clinic, Main Street", "6 visits today"], ["riverside", "Example Clinic, Riverside", "You are not booked here today"]].map(([id, name, detail]) => <button key={id} type="submit" name="clinic" value={id} className="flex min-h-19 w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"><Logo size={40} /><span className="flex-1"><b className="font-semibold">{name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{detail}</span></span><Icon icon={ArrowRightIcon} size={20} /></button>)}<Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        {step === "forgot" && <form className="contents" onSubmit={(e) => { e.preventDefault(); go("password", "If that email belongs to somebody here, a link is on its way.") }}>{head("Reset your password")}<p className="text-muted-foreground">We will send a link to your work email.</p><Field><FieldLabel>Work email</FieldLabel><Input type="email" autoComplete="username" required value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} /></Field><Button type="submit" className={big}>Send the link</Button><Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        <p role="status" className={cn(!said && "sr-only", "font-semibold text-status-normal")}>{said}</p>
        <p className="rounded-[16px] bg-status-pending-surface px-4 py-3 text-status-pending">{sample ? "Sample app with made-up people. Any password and any six numbers work." : "The sample sign-in is off here. Put your own in lib/session.ts."}</p>
      </div></main>
    </div>
  )
}

/** Six boxes that work as one: typing moves on, Backspace moves back, and a pasted or suggested code fills them all. */
function Code({ wrong }: { wrong: boolean }) {
  const [code, setCode] = React.useState<string[]>(Array(6).fill("")), boxes = React.useRef<(HTMLInputElement | null)[]>([])
  const put = (at: number, text: string) => { const digits = text.replace(/\D/g, "").slice(0, 6 - at); if (!digits) return; const next = [...code]; [...digits].forEach((d, i) => { next[at + i] = d }); setCode(next); boxes.current[Math.min(5, at + digits.length)]?.focus() }
  return <div role="group" aria-label="Six-number code" data-agent-secret="" className="flex gap-2"><input type="hidden" name="code" value={code.join("")} />{code.map((d, i) => <input key={i} ref={(el) => { boxes.current[i] = el }} inputMode="numeric" autoComplete={i ? "off" : "one-time-code"} aria-label={`Number ${i + 1}`} aria-invalid={wrong || undefined} value={d} onChange={(e) => { const v = e.target.value; if (!v) { const next = [...code]; next[i] = ""; setCode(next) } else put(i, d && v.length === 2 ? v.replace(d, "") || d : v) }} onKeyDown={(e) => { if (e.key === "Backspace" && !d) boxes.current[i - 1]?.focus() }} className="h-15 w-10 min-w-0 flex-1 rounded-[18px] border border-input bg-card text-center text-2xl font-semibold text-foreground tabular-nums outline-none focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-accent aria-invalid:border-destructive" />)}</div>
}
