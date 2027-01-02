"use client"

import * as React from "react"

import { RefreshIcon } from "../../shared/app-icons"
import { type Signing } from "../../shared/patient"
import { cn } from "../lib/utils"
import { InkPad } from "../main/parts"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { Field, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"

type SignBoxProps = { /** Start with NOT_SIGNED, and ask `signingProblem` before you send it. */ value: Signing; onValueChange: (value: Signing) => void; /** What they tick before signing on a screen. */ agree?: { title: string; detail?: string }; className?: string }

/** Where a patient signs: they type their name or draw it, and agree to do it on a screen. It starts empty, and only a person can fill it. */
function SignBox({ value, onValueChange, agree = { title: "I agree to sign this on a screen", detail: "It counts the same as paper. You can ask for paper instead." }, className }: SignBoxProps) {
  const id = React.useId(), set = (to: Partial<Signing>) => onValueChange({ ...value, ...to }), pad = "h-42.5 w-full rounded-card border border-input bg-card"
  return (
    <div data-person-only="" className={cn("flex w-full min-w-0 flex-col gap-3 text-base/5.5 text-foreground", className)}>
      <Segmented personOnly size="lg" className="[&>button]:min-h-11" aria-label="How to sign" options={[{ value: "type", label: "Type" }, { value: "draw", label: "Draw" }]} value={value.how} onValueChange={(how) => set({ how })} />
      {value.how === "type" ? <><Field><FieldLabel>Type your full name</FieldLabel><Input data-person-only="" autoComplete="name" value={value.name} onChange={(e) => set({ name: e.target.value })} /></Field><div role="img" aria-label={value.name.trim() ? `Your signature: ${value.name.trim()}` : "Your signature, empty"} className={cn(pad, "flex items-center justify-center overflow-hidden px-4 text-4xl/12 italic")}><span className="truncate">{value.name}</span></div></>
        : <><InkPad value={value.ink} onValueChange={(ink) => set({ ink })} label="Your signature" hint="Sign here with your finger or your mouse" hintClassName="inset-x-0 top-1/2 -translate-y-1/2 px-4 text-center" className={pad} /><Button type="button" variant="ghost" className="self-center text-accent-foreground" onClick={() => set({ ink: "" })}><Icon icon={RefreshIcon} size={18} />Start again</Button></>}
      <div className={cn("relative flex min-h-15 items-center gap-3 rounded-inset border-2 border-border bg-card px-3.5 py-2.5", value.agreed && "border-primary bg-accent")}><Checkbox data-person-only="" id={id} checked={value.agreed} onCheckedChange={(on) => set({ agreed: on === true })} /><label htmlFor={id} className="min-w-0 flex-1 cursor-pointer after:absolute after:inset-0"><span className="block font-semibold">{agree.title}</span>{agree.detail && <span className="block text-sm/5 text-muted-foreground">{agree.detail}</span>}</label></div>
    </div>
  )
}

export { SignBox, type SignBoxProps }
