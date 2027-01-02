"use client"

import * as React from "react"

import { AlertCircleIcon, ChevronLeftIcon, CloseIcon, EyeIcon, PlusIcon } from "../../shared/icons"
import { MinusIcon } from "../../shared/app-icons"
import { CheckCircleIcon, MailSendIcon, UndoIcon, UserAddIcon } from "../../shared/main-icons"
import type { Hue } from "../../shared/main/hue"
import { FIELD_GROUPS, fieldWidth, moveField, PAGE, placeField, readyToSend, type FieldKind, type SignField, type Signer } from "../../shared/main/sign"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { HUES, IconButton, PillButton, POP, Press, RING, useRoom, useWide } from "./parts"

type SignFieldsScreenProps = {
  title: string
  /** The page itself. It is 660 by 730, with 56 at the sides and 44 above. */
  document: React.ReactNode
  pages: number
  page: number
  onPageChange: (page: number) => void
  signers: Signer[]
  fields: SignField[]
  onFieldsChange: (fields: SignField[]) => void
  /** How it goes out, such as { label: "Rowan", value: "Text message" }. */
  delivery: { label: string; value: string }[]
  onAddSigner: () => void
  onPreview: (signer: Signer) => void
  onSend: () => unknown
  onUndo?: () => void
  onBack: () => void
}
const EDGE: Record<Hue, string> = { blue: "border-primary", violet: "border-violet", green: "border-green", amber: "border-amber", teal: "border-teal", rose: "border-rose", coral: "border-coral" }, FILL: Record<Hue, string> = { blue: "bg-primary", violet: "bg-violet", green: "bg-green", amber: "bg-amber-foreground", teal: "bg-teal-solid", rose: "bg-rose-solid", coral: "bg-coral-solid" }
const ZOOMS = [0.75, 1, 1.25, 1.5]

/** Prepare a document: pick a person, put their fields on the page, and see what is still missing. */
function SignFieldsScreen({ title, document: paper, pages, page, onPageChange, signers, fields, onFieldsChange, delivery, onAddSigner, onPreview, onSend, onUndo, onBack }: SignFieldsScreenProps) {
  const [ref, wide] = useWide(1180), [who, setWho] = React.useState(signers[0].id), signer = signers.find((s) => s.id === who) ?? signers[0], { list, ready } = readyToSend(signers, fields)
  const [room, width] = useRoom(PAGE.width), [zoom, setZoom] = React.useState(1), fit = Math.max(0.2, Math.min(1, (width - 2) / PAGE.width)), scale = fit * zoom
  return (
    <div ref={ref} className="@container/main flex min-h-svh min-w-0 flex-1 flex-col bg-background text-sm text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-card px-3 py-3 @min-[900px]/main:px-5"><div className="flex min-w-0 items-center gap-3"><IconButton icon={ChevronLeftIcon} label="Back to documents" onClick={onBack} /><h1 className="text-xl/6.5 font-semibold tracking-[-0.3px]">{title}</h1><Status kind="draft" className="@max-[440px]/main:hidden" /></div>
        <div className="flex items-center gap-1"><IconButton icon={UndoIcon} label="Undo" disabled={!onUndo} onClick={onUndo} /><IconButton icon={MinusIcon} label="Smaller" disabled={zoom === ZOOMS[0]} onClick={() => setZoom(ZOOMS[ZOOMS.indexOf(zoom) - 1])} /><b aria-live="polite" className="font-semibold tabular-nums">{Math.round(zoom * 100)} %</b><IconButton icon={PlusIcon} label="Bigger" disabled={zoom === ZOOMS[ZOOMS.length - 1]} onClick={() => setZoom(ZOOMS[ZOOMS.indexOf(zoom) + 1])} /></div>
        <div className="flex flex-wrap items-center gap-2"><Button variant="secondary" onClick={() => onPreview(signer)}><Icon icon={EyeIcon} size={20} />See it as {signer.short}</Button><Button disabled={!ready} agentConfirm={`Sends ${title} to ${signers.length} people to sign`} onClick={onSend}><Icon icon={MailSendIcon} size={20} />Send to sign</Button></div></header>
      <main className={cn("flex min-h-0 flex-1 gap-5", wide ? "px-6 py-5" : "flex-col px-4 py-4")}>
        <Card aria-label="People and fields" className={cn("gap-0 px-2.5 pt-4 pb-3", wide && "w-67 shrink-0")}><h2 className="px-2.5 pb-2 text-lg/6 font-semibold">Who signs, in order</h2><div className={cn(!wide && "grid gap-1 @min-[640px]/main:grid-cols-3")}>{signers.map((s) => { const on = s.id === signer.id; return <Press key={s.id} aria-pressed={on} onClick={() => setWho(s.id)} className={cn("flex min-h-15 w-full cursor-pointer items-center gap-3 rounded-[30px] pr-3.5 pl-2.5 text-left transition-colors duration-500 motion-reduce:transition-none", RING, on ? HUES[s.hue].surface : "hover:bg-muted")}><span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold", s.hue === "blue" ? "text-primary-foreground" : "text-on-solid", FILL[s.hue])}>{s.initials}</span><span className="min-w-0 flex-1"><b className="font-semibold">{s.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{s.role}</span></span><span aria-label={`${fields.filter((f) => f.signer === s.id).length} fields`} className="text-muted-foreground tabular-nums">{fields.filter((f) => f.signer === s.id).length}</span></Press> })}</div>
          <PillButton onClick={onAddSigner} className="self-start text-accent-foreground"><Icon icon={UserAddIcon} />Add a person</PillButton><h2 className="px-2.5 pt-3 text-lg/6 font-semibold">Place for {signer.short}</h2>
          {FIELD_GROUPS.map((g) => <React.Fragment key={g.group}><h3 className="px-2.5 pt-3.5 pb-1.5 text-[13px]/4.5 text-muted-foreground">{g.group}</h3><div className={cn(!wide && "flex flex-wrap")}>{g.items.map((t) => <Press key={t.kind} aria-label={`Place: ${t.kind}`} onClick={() => onFieldsChange(placeField(fields, signers, signer.id, t.kind))} className={cn("flex min-h-10.5 cursor-pointer items-center gap-2.5 rounded-full px-3 text-left font-semibold hover:bg-muted", RING, wide && "w-full")}><Icon icon={t.icon} size={19} className={HUES[signer.hue].text} />{t.kind}</Press>)}</div></React.Fragment>)}</Card>
        <section ref={room} aria-label={`Page ${page}`} className="flex min-w-0 flex-1 flex-col items-center">
          <div className={cn("max-w-full", zoom > 1 && "overflow-auto")}><div style={{ width: PAGE.width * scale, height: PAGE.height * scale }}><div className="relative box-border origin-top-left rounded-[20px] border border-border bg-card px-14 pt-11 text-[15px]/6" style={{ width: PAGE.width, height: PAGE.height, transform: scale === 1 ? undefined : `scale(${scale})` }}>{paper}{fields.map((f) => { const s = signers.find((x) => x.id === f.signer); return s && <Field key={f.id} field={f} signer={s} scale={scale} onMove={(dx, dy) => onFieldsChange(moveField(fields, f.id, dx, dy))} onRemove={() => onFieldsChange(fields.filter((x) => x.id !== f.id))} /> })}</div></div></div>
        </section>
        <aside className={cn("flex flex-col gap-4", wide ? "w-73 shrink-0" : "@min-[760px]/main:grid @min-[760px]/main:grid-cols-3")}>
          <Card aria-label="Ready to send?" className="gap-0 px-5 pt-4.5 pb-2"><h2 className="mb-2 text-lg/6 font-semibold">Ready to send?</h2><ul aria-live="polite">{list.map((c) => <li key={c.id} className="flex min-h-12.75 items-center gap-3 border-t border-border"><Icon icon={c.ok ? CheckCircleIcon : AlertCircleIcon} size={20} label={c.ok ? "Done" : "Missing"} className={c.ok ? "text-status-normal" : "text-status-high"} /><span className="min-w-0 flex-1">{c.text}</span></li>)}</ul></Card>
          <Card aria-label="Pages" className="gap-3 px-5 py-4.5"><h2 className="text-lg/6 font-semibold">Pages</h2><div className="flex flex-wrap items-center gap-4">{Array.from({ length: pages }, (_, i) => <Press key={i} aria-label={`Page ${i + 1}`} aria-pressed={page === i + 1} onClick={() => onPageChange(i + 1)} className={cn("flex cursor-pointer flex-col items-center gap-1.5 rounded-[14px]", RING)}><span aria-hidden="true" className={cn("flex h-33.5 w-26 flex-col gap-1.5 rounded-[14px] bg-card px-3 py-3.5", page === i + 1 ? "border-2 border-primary" : "border border-border")}>{[70, 100, 92, 100, 60, 100, 84, 40].map((w, n) => <span key={n} className={cn("h-1 shrink-0 rounded-full", n ? "bg-border" : "bg-input")} style={{ width: `${w}%` }} />)}</span><span className="text-[13px]/4.5 tabular-nums">{i + 1}</span></Press>)}</div></Card>
          <Card aria-label="How it goes out" className="flex-1 gap-0 px-5 pt-4.5 pb-1.5"><h2 className="mb-2 text-lg/6 font-semibold">How it goes out</h2>{delivery.map((d) => <div key={d.label} className="flex min-h-13 items-center justify-between gap-3 border-t border-border"><span className="text-muted-foreground">{d.label}</span><b className="text-right font-semibold">{d.value}</b></div>)}</Card>
        </aside>
      </main>
    </div>
  )
}

/** A field on the page. Drag it, or move it with the arrow keys. */
function Field({ field: f, signer: s, scale, onMove, onRemove }: { field: SignField; signer: Signer; scale: number; onMove: (dx: number, dy: number) => void; onRemove: () => void }) {
  const from = React.useRef<{ x: number; y: number } | null>(null), hue = HUES[s.hue]
  // On a small window the page is small, so the button is drawn larger to stay big enough for a finger.
  const size = Math.max(32, Math.round(32 / scale)), grow = (32 - size) / 2
  return (
    <div className={cn("absolute text-sm/5", POP)} style={{ left: f.x, top: f.y, width: fieldWidth(f) }}>
      <div className={cn("flex h-12 items-center gap-2 rounded-[16px] border-[1.5px] border-dashed pr-1.5 pl-3 font-semibold", hue.surface, hue.text, EDGE[s.hue])}>
        <span role="button" tabIndex={0} aria-label={`${f.kind} for ${s.name}. Move it with the arrow keys`} className={cn("-ml-3 min-w-0 flex-1 cursor-grab touch-none truncate rounded-[14px] py-3 pl-3 text-sm select-none active:cursor-grabbing", RING)}
          onKeyDown={(e) => { const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (e.key === "Delete" || e.key === "Backspace") onRemove(); if (d) { e.preventDefault(); onMove(d[0], d[1]) } }}
          onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); from.current = { x: e.clientX, y: e.clientY } }}
          onPointerMove={(e) => { const at = from.current; if (!at) return; const dx = (e.clientX - at.x) / scale, dy = (e.clientY - at.y) / scale; if (Math.abs(dx) + Math.abs(dy) < 3) return; from.current = { x: e.clientX, y: e.clientY }; onMove(dx, dy) }}
          onPointerUp={() => { from.current = null }} onPointerCancel={() => { from.current = null }}>{f.kind}</span>
        <IconButton icon={CloseIcon} size={Math.min(26, Math.round(15 / scale))} label={`Take away ${f.kind} for ${s.name}`} onClick={onRemove} style={{ width: size, height: size, margin: grow }} className={cn("size-8 hover:bg-card", hue.text)} />
      </div>
      <span className={cn("pl-3 text-[13px]/4.5", hue.text)}>{s.name}</span>
    </div>
  )
}

export { SignFieldsScreen, type SignFieldsScreenProps }
export type { FieldKind, SignField, Signer }
