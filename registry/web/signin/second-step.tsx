"use client"

import * as React from "react"
import { encode } from "uqr"

import { SmartphoneIcon } from "../../shared/app-icons"
import { PadlockIcon } from "../../shared/main-icons"
import { inFours, useSecondStep, WAYS, type SecondStepOptions } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Radio, RadioGroup } from "../ui/radio-group"
import { CodeInput } from "./code-input"
import { Tile } from "./parts"

type SecondStepProps = Omit<React.ComponentProps<"section">, "children" | "title"> & SecondStepOptions & { title?: string; detail?: string; onBack?: () => unknown }

/** Choosing and setting up a second step: a passkey, or a sign-in app with a code to scan. There is no text message on purpose, because a phone number can be stolen. */
function SecondStep({ title = "Add a second step", detail = "Health records need more than a password. Choose how you confirm it is you.", ways, onPasskey, onStartApp, onCode, onBack, className, ...props }: SecondStepProps) {
  const s = useSecondStep({ ways, onPasskey, onStartApp, onCode }), id = React.useId()
  return (
    <section aria-labelledby={id} aria-busy={s.busy || undefined} {...props} className={cn("w-full max-w-100 min-w-0 text-base/5.5 text-foreground", className)}>
      <form method="post" className="flex flex-col gap-4.5" onSubmit={(e) => { e.preventDefault(); s.next() }}>
        <div className="flex flex-col gap-1.5"><h1 id={id} className="text-[28px]/8.5 font-semibold tracking-[-0.7px] text-pretty">{title}</h1><p className="text-muted-foreground">{detail}</p></div>
        {s.ways.length > 1 && <RadioGroup aria-label="How to confirm it is you" value={s.way} onValueChange={(v: unknown) => s.choose(v as "passkey" | "app")} className="flex flex-col gap-2.5">{s.ways.map((w) => <label key={w} className={cn("flex min-h-19 cursor-pointer items-center gap-3 rounded-[22px] border bg-card px-3.5 py-3", s.way === w ? "border-primary bg-accent" : "border-border-strong")}><Tile tone={w === "app" ? "teal" : "blue"} size={40}><Icon icon={w === "app" ? SmartphoneIcon : PadlockIcon} size={20} /></Tile><span className="min-w-0 flex-1"><b className="block font-semibold">{WAYS[w].name}</b><span className="text-sm text-muted-foreground">{WAYS[w].detail}</span></span><Radio value={w} aria-label={WAYS[w].name} /></label>)}</RadioGroup>}
        {s.way === "passkey" ? <p className="text-sm text-muted-foreground">Your device asks for your face, fingerprint or PIN. Nothing leaves it.</p> : <><div data-agent-secret="" className="flex flex-wrap items-center gap-4 rounded-[22px] border border-border bg-card p-3.5"><Scan link={s.app?.link} /><div className="min-w-36 flex-1"><b className="font-semibold">1. Scan this with your app</b><p className="text-sm wrap-anywhere text-muted-foreground">{s.app ? <>Or type: <span className="font-mono">{inFours(s.app.key)}</span></> : "Making your code"}</p><b className="block pt-2.5 font-semibold">2. Type its six numbers</b></div></div><CodeInput value={s.code} onChange={s.setCode} invalid={!!s.wrong && !!s.app} disabled={s.busy || !s.app} /></>}
        {s.wrong && <Alert variant="destructive">{s.wrong}</Alert>}
        <div className="flex flex-col gap-2.5"><Button type="submit" size="lg" personOnly className="w-full" disabled={s.busy}>{s.way === "passkey" ? "Make a passkey" : s.app || !s.wrong ? "Continue" : "Try again"}</Button>{onBack && <Button variant="ghost" size="lg" className="w-full" disabled={s.busy} onClick={onBack}>Back</Button>}</div>
      </form>
    </section>
  )
}

/** Always dark on white, in dark mode too, because not every camera reads it the other way round. */
function Scan({ link }: { link?: string }) {
  const code = React.useMemo(() => { if (!link) return null; const q = encode(link, { border: 2 }); return { size: q.size, d: q.data.flatMap((row, y) => row.flatMap((on, x) => (on ? [`M${x} ${y}h1v1h-1z`] : []))).join("") } }, [link])
  return code ? <svg viewBox={`0 0 ${code.size} ${code.size}`} width="140" height="140" role="img" aria-label="Code to scan with your sign-in app" shapeRendering="crispEdges" className="shrink-0 rounded-[14px] bg-on-solid fill-navy-ink"><path d={code.d} /></svg> : <span aria-hidden="true" className="size-35 shrink-0 rounded-[14px] bg-muted" />
}

export { SecondStep, type SecondStepProps }
