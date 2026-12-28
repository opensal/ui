"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import "@fontsource/caveat/400.css"
import "@fontsource/dancing-script/400.css"
import "@fontsource/great-vibes/400.css"
import "@fontsource/homemade-apple/400.css"
import "@fontsource/mrs-saint-delafield/400.css"
import "@fontsource/sacramento/400.css"

import { CheckIcon } from "../../shared/icons"
import { UndoIcon } from "../../shared/main-icons"
import { handOf, HANDS, sameName, SIGN_HEIGHT, SIGN_WIDTH, strokeOutline, toPad, type InkPoint, type Signature, type SignatureInk, type SignedMark } from "../../shared/signature"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"

const INK: Record<SignatureInk, string> = { black: "text-foreground", blue: "text-accent-foreground" }
const DOT: Record<SignatureInk, string> = { black: "bg-foreground", blue: "bg-accent-foreground" }
const RING = "outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
const person = { "data-person-only": "", "data-agent-confirm": "Only a person can do this" }
/** A press that only a person can make, whatever an agent is allowed elsewhere. */
const byPerson = (run: () => void) => (_: React.MouseEvent<HTMLElement>, details?: { source?: string }) => { if (details?.source !== "agent") run() }

/** Shows a signature. Give it a height. It takes the color it was signed in. */
function SignatureMark({ signature, signer, className }: { signature: Signature; /** Whose it is, for screen readers. */ signer: string; className?: string }) {
  const label = `Signature of ${signer}`
  if (signature.kind === "drawn") return <svg viewBox={`20 20 ${SIGN_WIDTH - 40} ${SIGN_HEIGHT - 30}`} preserveAspectRatio="xMinYMid meet" role="img" aria-label={label} className={cn("block h-16 max-w-full", INK[signature.ink], className)}>{signature.strokes.map((d, i) => <path key={i} d={d} fill="currentColor" />)}</svg>
  const hand = handOf(signature.hand)
  return <span role="img" aria-label={label} className={cn("flex h-16 max-w-full items-center overflow-hidden px-1.5 whitespace-nowrap", INK[signature.ink], className)}><span style={{ fontFamily: `${hand.family}, cursive`, fontSize: Math.round(hand.size * 1.1 * Math.min(1, 13 / signature.name.length)) }}>{signature.name}</span></span>
}

function Pad({ strokes, ink, onStroke, large }: { strokes: string[]; ink: SignatureInk; onStroke: (d: string) => void; large?: boolean }) {
  const points = React.useRef<InkPoint[] | null>(null), [now, setNow] = React.useState("")
  const at = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); return toPad(e.clientX - b.left, e.clientY - b.top, b.width, b.height) }
  const end = () => { if (!points.current) return; onStroke(strokeOutline(points.current)); points.current = null; setNow("") }
  return (
    <div className="relative overflow-hidden rounded-[22px] border border-input bg-card">
      <svg viewBox={`0 0 ${SIGN_WIDTH} ${SIGN_HEIGHT}`} role="img" aria-label={strokes.length ? "Signature pad, signed" : "Signature pad, empty"} {...person} data-size={large ? "large" : undefined} className={cn("block aspect-[600/220] w-full cursor-crosshair touch-none select-none", INK[ink])}
        onPointerDown={(e) => { if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); points.current = [at(e)]; setNow(strokeOutline(points.current)) }}
        onPointerMove={(e) => { const p = points.current; if (!p) return; const next = at(e), was = p[p.length - 1]; if (Math.hypot(next[0] - was[0], next[1] - was[1]) < 1.5) return; p.push(next); setNow(strokeOutline(p)) }}
        onPointerUp={end} onPointerCancel={end}>
        <path d="M34 172H566" className="stroke-input" strokeWidth={1.5} /><path d="M36 146l14 14M50 146l-14 14" className="stroke-muted-foreground" strokeWidth={2.5} strokeLinecap="round" />
        {strokes.map((d, i) => <path key={i} d={d} fill="currentColor" />)}{now && <path d={now} fill="currentColor" />}
      </svg>
      {!strokes.length && !now && <span aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-[34%] text-center text-muted-foreground">Sign here with a finger, a pen or the mouse</span>}
    </div>
  )
}

type Way = "draw" | "type" | "saved"
type SignaturePadProps = {
  /** The name on the paper. A typed signature has to match it. */
  signer: string
  /** A signature this person saved before. Only offer their own. */
  saved?: { signature: Signature; /** Such as "Saved by you on Dec 2, 2026". */ detail?: string }
  /** What they agree to by signing. */
  statement?: string
  /** Send it to your server, which adds the time and keeps the record. Return a promise and the button waits for it. */
  onSign: (signature: Signature) => unknown
  action?: string
  className?: string
}

/** The size for a tile 156 pixels wide or more, and smaller with a smaller tile, so no name is cut off. */
const fitted = (px: number) => `min(${Math.round(px)}px, ${(px / 1.56).toFixed(1)}cqi)`
/** Where a person signs: they draw it, type their name in a handwriting style, or use the one they saved. An agent can do none of it. */
function SignaturePad({ signer, saved, statement = `I am ${signer}. I want to sign this way, and it counts the same as signing on paper.`, onSign, action = "Use this signature", className }: SignaturePadProps) {
  const [way, setWay] = React.useState<Way>("draw"), [ink, setInk] = React.useState<SignatureInk>("black"), [strokes, setStrokes] = React.useState<string[]>([]), [name, setName] = React.useState(""), [hand, setHand] = React.useState<string>(HANDS[0].id), [agreed, setAgreed] = React.useState(false), [large, setLarge] = React.useState(false), [failed, setFailed] = React.useState(false)
  const right = sameName(name, signer), wrong = !right && name.trim().length >= signer.length
  const signature: Signature | null = way === "saved" ? saved ? { ...saved.signature, ink } : null : way === "draw" ? strokes.length ? { kind: "drawn", strokes, ink } : null : right ? { kind: "typed", name: name.trim(), hand, ink } : null
  const shown = name.trim() || signer, tools = <><Button variant="secondary" personOnly disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}><Icon icon={UndoIcon} size={18} />Undo</Button><Button variant="secondary" personOnly disabled={!strokes.length} onClick={() => setStrokes([])}>Clear</Button></>
  const pad = (big?: boolean) => <Pad large={big} strokes={strokes} ink={ink} onStroke={(d) => setStrokes((s) => [...s, d])} />
  return (
    <section aria-label={`Signature of ${signer}`} data-slot="signature-pad" className={cn("flex flex-col gap-3.5 text-sm", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Segmented<Way> personOnly aria-label="How to sign" value={way} onValueChange={setWay} options={[{ value: "draw", label: "Draw" }, { value: "type", label: "Type" }, ...(saved ? [{ value: "saved" as const, label: "Saved" }] : [])]} />
        <div role="group" aria-label="Ink" className="flex gap-1">{(["black", "blue"] as const).map((c) => <ButtonPrimitive key={c} type="button" {...person} aria-label={c === "black" ? "Black ink" : "Blue ink"} aria-pressed={ink === c} onClick={byPerson(() => setInk(c))} className={cn("flex size-11 cursor-pointer items-center justify-center rounded-full", RING)}><span className={cn("size-5 rounded-full", DOT[c], ink === c && "outline-2 outline-offset-3 outline-ring")} /></ButtonPrimitive>)}</div>
      </div>
      {way === "draw" && <>{pad()}<div className="flex gap-2">{tools}<span className="flex-1" /><Button variant="secondary" personOnly onClick={() => setLarge(true)}>Bigger</Button></div></>}
      {way === "type" && <>
        <Field invalid={wrong} agentSecret><FieldLabel>Your full name</FieldLabel><Input {...person} autoComplete="off" placeholder={signer} value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} />{wrong && <FieldError>Type it as it is on the paper: {signer}</FieldError>}</Field>
        <div role="group" aria-label="Style" className="grid grid-cols-2 gap-2">{HANDS.map((h, i) => <ButtonPrimitive key={h.id} type="button" {...person} aria-label={`Style ${i + 1}`} aria-pressed={hand === h.id} onClick={byPerson(() => setHand(h.id))} className={cn("@container flex h-18 cursor-pointer items-center justify-center overflow-hidden rounded-[18px] border border-border bg-card px-2.5 hover:bg-background", INK[ink], RING, hand === h.id && "border-2 border-ring bg-accent hover:bg-accent")}><span aria-hidden="true" className="leading-16 whitespace-nowrap" style={{ fontFamily: `${h.family}, cursive`, fontSize: fitted(h.size * Math.max(0.3, Math.min(0.9, 8 / shown.length))) }}>{shown}</span></ButtonPrimitive>)}</div>
      </>}
      {way === "saved" && saved && <div className="flex flex-col items-center gap-2 rounded-[22px] border border-border px-4.5 py-4">{saved.detail && <span className="text-[13px]/4.5 text-muted-foreground">{saved.detail}</span>}<SignatureMark signature={{ ...saved.signature, ink }} signer={signer} className="h-24" /><span className="text-center text-[13px]/4.5 text-muted-foreground">Only you can use it, and only while you are signed in.</span></div>}
      <ButtonPrimitive type="button" role="checkbox" aria-checked={agreed} {...person} onClick={byPerson(() => setAgreed(!agreed))} className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-lg text-left", RING)}><span aria-hidden="true" className={cn("mt-px flex size-5.5 shrink-0 items-center justify-center rounded-check border-2 border-input text-transparent", agreed && "border-primary bg-primary text-primary-foreground")}><Icon icon={CheckIcon} size={16} /></span><span className="flex-1">{statement}</span></ButtonPrimitive>
      <Button personOnly disabled={!signature || !agreed} className="h-11.5" onClick={async () => { if (!signature) return; setFailed(false); try { await onSign(signature) } catch { setFailed(true) } }}>{action}</Button>
      {failed && <p role="alert" className="text-destructive">It was not saved. Nothing was signed. Try again.</p>}
      <Dialog open={large} onOpenChange={setLarge}><DialogContent className="h-fit max-h-dvh w-[min(1100px,calc(100vw-24px))] max-w-none gap-3.5"><DialogTitle className="text-xl/6.5">Sign as {signer}</DialogTitle><p className="text-muted-foreground sm:hidden">Turn your phone sideways for more room.</p>{pad(true)}<div className="flex gap-2">{tools}<span className="flex-1" /><Button onClick={() => setLarge(false)}>Done</Button></div></DialogContent></Dialog>
    </section>
  )
}

/** What stands in its place once it is signed: the signature over a line, who, and when. */
function SignedBlock({ mark, when, actions, className }: { mark: SignedMark; /** The time in words, with its time zone. */ when: string; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3.5 text-sm", className)}>
      <div className="flex min-w-0 flex-col gap-2 rounded-[22px] border border-border px-4.5 py-4"><span className="flex items-center gap-1.5 font-semibold text-status-normal"><Icon icon={CheckIcon} size={18} />Signed</span><SignatureMark signature={mark.signature} signer={mark.signer} className="h-21" /><div className="border-t border-foreground pt-2"><b className="font-semibold">{mark.signer}</b><p className="text-[13px]/4.5 text-muted-foreground tabular-nums">{when}</p></div></div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export { SignatureMark, SignaturePad, SignedBlock, type SignaturePadProps }
export { isSignature, type Signature, type SignedMark } from "../../shared/signature"
