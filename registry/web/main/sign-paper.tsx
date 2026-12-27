"use client"

import * as React from "react"

import { LanguageIcon, SignatureIcon } from "../../shared/main-icons"
import { sameName } from "../../shared/main/sign"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { BOTTOM, IconButton, Ink, InkPad, PhoneFoot, PhoneTop, PillButton, POP, Press, RING, RISE } from "./parts"

type SignPaperScreenProps = {
  title: string
  detail?: string
  /** Who is signing, as it is on the paper. */
  signer: string
  /** What the page says. */
  children: React.ReactNode
  onBack: () => void
  onLanguage?: () => void
  /** Called when a person has signed and pressed Finish. Exactly one of `ink` and `name` is set. */
  onFinish: (signature: { ink?: string; name?: string }) => unknown
}

/** A document to sign on a phone: read it, press where it says Sign here, and draw or type your name. */
function SignPaperScreen({ title, detail, signer, children, onBack, onLanguage, onFinish }: SignPaperScreenProps) {
  const [pad, setPad] = React.useState(true), [ink, setInk] = React.useState(""), [typing, setTyping] = React.useState(false), [name, setName] = React.useState(""), [wrong, setWrong] = React.useState(false), [done, setDone] = React.useState(false), id = React.useId()
  const use = () => { if (typing && !sameName(name, signer)) return setWrong(true); setDone(true); setPad(false) }
  return (
    <div className="@container/main flex min-h-svh min-w-0 flex-1 flex-col bg-background text-base/5.5 text-foreground">
      <PhoneTop title={title} detail={detail} onBack={onBack} actions={onLanguage && <IconButton icon={LanguageIcon} label="Change language" onClick={onLanguage} className="size-11" />} className="mx-auto w-full max-w-180" />
      <main className="mx-auto flex w-full max-w-180 flex-1 flex-col px-4">
        <article className="flex-1 rounded-t-[24px] border border-b-0 border-border bg-card px-5 pt-5 pb-8 @min-[640px]/main:px-10 @min-[640px]/main:pt-9">{children}
          <Press personOnly onClick={() => { setPad(true); setDone(false) }} aria-label={done ? "Signed. Press to sign again" : "Sign here"} className={cn("mt-1 flex h-20.5 w-full cursor-pointer items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-dashed border-accent-foreground bg-accent text-base font-semibold text-accent-foreground", RING)}>{!done ? <><Icon icon={SignatureIcon} size={24} />Sign here</> : typing ? <span className={cn("text-2xl font-medium italic", POP)}>{name.trim()}</span> : <span className={POP}><Ink value={ink} strokeWidth={12} label="Signature" className="h-18.75 w-60" /></span>}</Press></article>
      </main>
      {pad ? <section aria-label="Your signature" className={cn("sticky bottom-0 z-10 rounded-t-[32px] border-t border-border bg-card px-4 pt-4 pb-[max(16px,var(--bottom))]", BOTTOM, RISE)}><div className="mx-auto max-w-180"><div className="flex items-center justify-between"><h2 className="text-lg/5.5 font-semibold">{typing ? "Type your name" : "Draw your name"}</h2><PillButton onClick={() => { setInk(""); setName(""); setWrong(false) }}>Clear</PillButton></div>
        {typing ? <div className="mt-2 mb-3 flex min-h-33.5 flex-col justify-center gap-2"><label htmlFor={id} className="font-semibold">Your full name</label><input id={id} autoFocus data-person-only="" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setWrong(false) }} aria-invalid={wrong || undefined} className={cn("h-13 w-full rounded-full border border-input bg-card px-5 text-lg aria-invalid:border-destructive", RING)} />{wrong && <p role="alert" className="text-[15px]/5 text-destructive">Type your name as it is on the paper: {signer}</p>}</div>
          : <InkPad value={ink} onValueChange={setInk} label="Your signature" hint="Draw your name here" hintClassName="bottom-11 left-6" strokeWidth={8} className="mt-2 mb-3 h-33.5 rounded-[24px] bg-background"><span aria-hidden="true" className="absolute inset-x-6 bottom-8.5 h-px bg-input" /></InkPad>}
        <div className="flex gap-2.5"><Button variant="secondary" size="lg" onClick={() => { setTyping(!typing); setWrong(false) }} className="flex-1">{typing ? "Draw it" : "Type it"}</Button><Button size="lg" personOnly disabled={typing ? !name.trim() : !ink} onClick={use} className="flex-1">Use this</Button></div></div></section>
        : <PhoneFoot className={cn("justify-center", RISE)}><Button size="lg" personOnly onClick={() => onFinish(typing ? { name: name.trim() } : { ink })} className="w-full max-w-172">Finish</Button></PhoneFoot>}
    </div>
  )
}

export { SignPaperScreen, type SignPaperScreenProps }
