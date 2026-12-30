"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { ArrowRightIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Field, FieldError, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Logo } from "../parts/logo"
import { Code } from "../parts/account-steps"
import { textLink } from "../parts/page"
import { bigButton, SplitScreen } from "../parts/split"
import { chooseClinic } from "./actions"

type Step = "password" | "code" | "clinic" | "forgot"
const big = bigButton

/** Sign-in in three steps: password, a code from your phone, and which clinic. The checks behind it are samples: see lib/session.ts. */
export function SignIn({ sample }: { sample: boolean }) {
  const [step, setStep] = React.useState<Step>("password"), [email, setEmail] = React.useState(""), [wrong, setWrong] = React.useState(""), [said, setSaid] = React.useState(""), title = React.useRef<HTMLHeadingElement>(null), first = React.useRef(true)
  const go = (to: Step, words = "") => { setWrong(""); setSaid(words); setStep(to) }
  React.useEffect(() => { if (first.current) { first.current = false; return } title.current?.focus() }, [step])
  const head = (words: string) => <h1 ref={title} tabIndex={-1} className="text-3xl/9 font-semibold tracking-[-0.7px] outline-none">{words}</h1>
  return (
    <SplitScreen brand="Example Clinic" line="Everyone you care for, in one place." faces={["rowan", "finn"]}>
        {step === "password" && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (!/^\S+@\S+\.\S+$/.test(email) || !f.get("password")) return setWrong("Enter your work email and your password."); go("code") }}>{head("Sign in")}
          <Field><FieldLabel>Work email</FieldLabel><Input type="email" name="email" autoComplete="username" placeholder="dr.test@example.com" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} /></Field>
          <div className="relative"><Field invalid={!!wrong} agentSecret><FieldLabel>Password</FieldLabel><Input type="password" name="password" autoComplete="current-password" />{wrong && <FieldError>{wrong}</FieldError>}</Field><Button variant="link" size="link" onClick={() => go("forgot")} className="absolute -top-0.75 right-0">Forgot it?</Button></div>
          <Button type="submit" className={big}>Continue</Button><Button variant="secondary" onClick={() => go("clinic")} className={big}>Use a passkey</Button><p className="text-muted-foreground">Only for staff of this clinic. Every sign-in is recorded.</p><p>New here? <a href="/sign-up" className={textLink}>Create your clinic</a></p></form>}
        {step === "code" && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); if (String(new FormData(e.currentTarget).get("code") ?? "").length !== 6) return setWrong("Type all 6 numbers."); go("clinic") }}>{head("Check your phone")}<p className="-mt-2 text-muted-foreground">Type the 6 numbers from your sign-in app.</p><Code wrong={!!wrong} />{wrong && <p role="alert" className="text-destructive">{wrong}</p>}<Button type="submit" className={big}>Continue</Button><Button variant="secondary" onClick={() => setSaid("A new code is on its way to your phone.")} className={big}>Send a new code</Button><Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        {step === "clinic" && <form action={chooseClinic} className="contents">{head("Which clinic?")}{[["main", "Example Clinic, Main Street", "6 visits today"], ["riverside", "Example Clinic, Riverside", "You are not booked here today"]].map(([id, name, detail]) => <button key={id} type="submit" name="clinic" value={id} className="flex min-h-19 w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"><Logo size={40} /><span className="flex-1"><b className="font-semibold">{name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{detail}</span></span><Icon icon={ArrowRightIcon} size={20} /></button>)}<Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        {step === "forgot" && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); go("password", "If that email belongs to somebody here, a link is on its way.") }}>{head("Reset your password")}<p className="text-muted-foreground">We will send a link to your work email.</p><Field><FieldLabel>Work email</FieldLabel><Input type="email" autoComplete="username" required value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} /></Field><Button type="submit" className={big}>Send the link</Button><Button variant="ghost" onClick={() => go("password")} className="w-full">Back</Button></form>}
        <p role="status" className={cn(!said && "sr-only", "font-semibold text-status-normal")}>{said}</p>
        <p className="rounded-[16px] bg-status-pending-surface px-4 py-3 text-status-pending">{sample ? "Sample app with made-up people. Any password and any six numbers work." : "The sample sign-in is off here. Put your own in lib/session.ts."}</p>
    </SplitScreen>
  )
}
