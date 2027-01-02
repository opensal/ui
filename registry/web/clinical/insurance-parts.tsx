"use client"

import * as React from "react"

import type { Address, PersonName } from "../../shared/claims/claim"
import { AlertCircleIcon, CheckIcon, FileIcon, UploadIcon, type IconShape } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import { cn } from "../lib/utils"
import { HUES, HueIcon } from "../main/parts"
import { Button } from "../ui/button"
import { DateField, DateOfBirth } from "../ui/date-picker"
import { Field, FieldDescription, FieldError, FieldLabel, Input, Textarea } from "../ui/field"
import { Icon } from "../ui/icon"
import { Select } from "../ui/select"
import { Sheet, SheetContent } from "../ui/sheet"
import { Switch } from "../ui/switch"

export const SMALL = "text-[13px]/4.5 text-muted-foreground", PRESS = "cursor-pointer outline-ring outline-offset-2 focus-visible:outline-2"
export { newId, oneLine, toCents, usd, usDate } from "../../shared/insurance/words"
/** Opens a link only when it is a web address, or one on this page. */
export const safeHref = (h?: string) => (h && /^(https:\/\/|\/(?!\/)|blob:|#)/i.test(h) ? h : undefined)

/** One part of a profile: a heading, and what is in it. */
export function Part({ title, detail, action, children, className }: { title: string; detail?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return <section aria-label={title} className={cn("min-w-0 rounded-[24px] border border-border bg-card px-4.5 pt-4 pb-3.5 @2xl/ins:px-5", className)}><div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 pb-2.5"><div className="min-w-0 flex-1 basis-40"><h3 className="text-base/6 font-semibold">{title}</h3>{detail && <p className={SMALL}>{detail}</p>}</div>{action}</div>{children}</section>
}
export type Fact = [name: string, value: React.ReactNode, wide?: boolean]
/** Names and values, two beside each other when there is room. What is missing says so. */
export function FactGrid({ facts, className }: { facts: (Fact | false | undefined | null | "")[]; className?: string }) {
  return <dl className={cn("grid grid-cols-1 @xl/ins:grid-cols-2 @xl/ins:gap-x-7", className)}>{facts.filter((f): f is Fact => !!f).map(([name, value, wide]) => <div key={name} className={cn("flex min-h-12 min-w-0 items-center justify-between gap-4 border-t border-border py-2", wide && "@xl/ins:col-span-2")}><dt className="max-w-[58%] shrink-0 text-muted-foreground">{name}</dt><dd className="min-w-0 text-right font-semibold break-words">{value || <span className="font-normal text-muted-foreground">Not filled in</span>}</dd></div>)}</dl>
}
export function Row({ icon, hue = "blue", title, detail, children, className }: { icon?: IconShape; hue?: Hue; title: React.ReactNode; detail?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return <li className={cn("flex min-h-15.5 flex-wrap items-center gap-x-3 gap-y-2 border-t border-border py-2", className)}>{icon && <HueIcon icon={icon} hue={hue} size={38} iconSize={18} />}<span className="min-w-0 flex-1 basis-36"><b className="block font-semibold break-words">{title}</b>{detail && <span className={cn("block break-words", SMALL)}>{detail}</span>}</span>{children && <span className="flex flex-wrap items-center gap-2">{children}</span>}</li>
}
export const Nothing = ({ children }: { children: React.ReactNode }) => <p className="border-t border-border py-3.5 text-muted-foreground">{children}</p>
export function Notice({ hue, icon = AlertCircleIcon, children, action, live }: { hue: Hue; icon?: IconShape; children: React.ReactNode; action?: React.ReactNode; /** Read out when it appears. */ live?: boolean }) {
  return <div role={live ? "status" : undefined} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-[18px] px-4 py-3", HUES[hue].surface)}><Icon icon={icon} size={20} className={HUES[hue].text} /><div className="min-w-0 flex-1 basis-44">{children}</div>{action}</div>
}
/** A number or code somebody reads out or copies. */
export const Code = ({ children }: { children?: React.ReactNode }) => (children ? <span className="font-mono">{children}</span> : null)
export type Checked = { id: string; text: string; ok: boolean; why?: string; soon?: boolean }
/** What was checked. Something to fix says why, in words and not only with a color. */
export function CheckRows<T extends Checked>({ checks, onOpen, columns }: { checks: T[]; onOpen?: (c: T) => void; /** Two beside each other when there is room. */ columns?: boolean }) {
  return <ul className={cn(columns && "@3xl/ins:grid @3xl/ins:grid-cols-2 @3xl/ins:gap-x-7")}>{checks.map((c) => { const inside = <><Icon icon={c.ok ? CheckIcon : AlertCircleIcon} size={18} className={c.ok ? "text-status-normal" : "text-status-high"} /><span className="min-w-0 flex-1"><span className={cn("block", !c.ok && "font-semibold")}>{c.text}<span className="sr-only">{c.ok ? ", fine" : c.soon ? ", soon" : ", to fix"}</span></span>{c.why && <span className={cn("block", SMALL)}>{c.why}</span>}</span></>, look = "flex min-h-11.5 w-full items-center gap-2.5 py-2 text-left"; return <li key={c.id} className="border-t border-border">{onOpen && !c.ok ? <button type="button" onClick={() => onOpen(c)} className={cn(look, PRESS, "hover:bg-background")}>{inside}</button> : <div className={look}>{inside}</div>}</li> })}</ul>
}
/** How much of something is used. The numbers are beside it in words. */
export const Meter = ({ part, className }: { part: number; className?: string }) => <span aria-hidden="true" className="block h-2.5 overflow-hidden rounded-full bg-muted"><span className={cn("block h-full rounded-full bg-primary", className)} style={{ width: `${Math.max(0, Math.min(1, part)) * 100}%` }} /></span>

// ------------------------------------------------------------ filling in
/** Two fields beside each other when the panel has room. */
export const Fields = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("grid grid-cols-1 gap-x-3.5 gap-y-3.5 @md/fill:grid-cols-2", className)}>{children}</div>
export const Group = ({ title, detail, children }: { title: string; detail?: string; children: React.ReactNode }) => <fieldset className="flex min-w-0 flex-col gap-3 border-t border-border pt-4 first:border-t-0 first:pt-0"><legend className="float-left w-full text-base/6 font-semibold">{title}{detail && <span className={cn("block font-normal", SMALL)}>{detail}</span>}</legend>{children}</fieldset>
type TextProps = { label: string; value?: string; onChange: (v: string) => void; hint?: string; error?: string | false; /** An agent can fill it in and never read it back. */ secret?: boolean; wide?: boolean; /** Letters and digits somebody copies: in the mono typeface, where a capital I and a small l differ. */ code?: boolean }
export function TextField({ label, value = "", onChange, hint, error, secret, wide, code, ...input }: TextProps & Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size" | "className">) {
  return <Field invalid={!!error} agentSecret={secret} className={cn("min-w-0", wide && "@md/fill:col-span-2")}><FieldLabel>{label}</FieldLabel><Input maxLength={120} autoComplete="off" {...input} className={code ? "font-mono" : undefined} value={value} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} />{hint && <FieldDescription className="text-[13px]/4.5">{hint}</FieldDescription>}{error && <FieldError>{error}</FieldError>}</Field>
}
export const DayField = ({ value, onChange, wide, hint, secret, code: _code, ...p }: TextProps & { min?: string; max?: string }) => <DateField {...p} value={value || null} onValueChange={(d) => onChange(d ?? "")} description={hint} agentSecret={secret} className={cn(wide && "@md/fill:col-span-2")} />
export const BirthField = ({ value, onChange, secret, today }: { value?: string; onChange: (v: string) => void; secret?: boolean; today?: string }) => <DateOfBirth label="Birth date" today={today} value={value || null} onValueChange={(d) => onChange(d ?? "")} agentSecret={secret} />
export function LongField({ label, value = "", onChange, hint, error, placeholder }: TextProps & { placeholder?: string }) {
  return <Field invalid={!!error} className="min-w-0 @md/fill:col-span-2"><FieldLabel>{label}</FieldLabel><Textarea maxLength={2000} placeholder={placeholder} value={value} onValueChange={(v: string) => onChange(v)} />{hint && <FieldDescription className="text-[13px]/4.5">{hint}</FieldDescription>}{error && <FieldError>{error}</FieldError>}</Field>
}
type Choice = string | { value: string; label: string }
export const PickField = ({ label, value, onChange, options, wide }: { label: string; value?: string; onChange: (v: string) => void; options: readonly Choice[]; wide?: boolean }) => <div className={cn("flex min-w-0 flex-col gap-1.5", wide && "@md/fill:col-span-2")}><span aria-hidden="true" className="text-sm font-semibold">{label}</span><Select aria-label={label} value={value || null} onValueChange={onChange} options={options.map((o) => (typeof o === "string" ? { value: o, label: o } : o))} /></div>
export const SwitchRow = ({ label, detail, checked, onChange, person, disabled }: { label: string; detail?: string; checked: boolean; onChange: (on: boolean) => void; /** For agreeing: an agent can never press it. */ person?: boolean; disabled?: boolean }) => <div className="flex min-h-13 items-center gap-4 border-t border-border py-2 @md/fill:col-span-2"><span className="min-w-0 flex-1"><b className="font-semibold">{label}</b>{detail && <span className={cn("block", SMALL)}>{detail}</span>}</span><Switch aria-label={label} checked={checked} disabled={disabled} data-person-only={person ? "" : undefined} agentConfirm={person ? "Only a person can do this" : undefined} onCheckedChange={(on: boolean, d?: object) => { if (!person || (d as { source?: string } | undefined)?.source !== "agent") onChange(on) }} /></div>
export function NameFields({ value: n, onChange }: { value: PersonName; onChange: (n: PersonName) => void }) { const { middle, ...rest } = n; return <><TextField label="First name" value={n.first} onChange={(first) => onChange({ ...n, first })} /><TextField label="Middle name or initial" value={middle} onChange={(m) => onChange(m ? { ...rest, middle: m } : rest)} /><TextField label="Last name" value={n.last} onChange={(last) => onChange({ ...n, last })} /></> }
export function AddressFields({ value: a, onChange, street = "Street" }: { value: Address; onChange: (a: Address) => void; street?: string }) {
  return <><TextField label={street} wide value={a.street} onChange={(v) => onChange({ ...a, street: v })} /><TextField label="City" value={a.city} onChange={(city) => onChange({ ...a, city })} /><div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3"><TextField label="State" value={a.state} maxLength={2} onChange={(s) => onChange({ ...a, state: s.toUpperCase().replace(/[^A-Z]/g, "") })} /><TextField label="ZIP code" value={a.zip} maxLength={10} inputMode="numeric" onChange={(zip) => onChange({ ...a, zip })} error={!!a.zip && !/^\d{5}(-?\d{4})?$/.test(a.zip) && "5 or 9 digits"} /></div></>
}
/** Runs something that may fail, and says so in plain words. */
export function useWork(bad = "It was not saved. Try again.") {
  const [busy, setBusy] = React.useState(false), [said, setSaid] = React.useState("")
  return { busy, said, run: async (task: () => Promise<unknown> | unknown, words = bad) => { setBusy(true); setSaid(""); try { await task(); return true } catch { setSaid(words); return false } finally { setBusy(false) } } }
}
/** A panel to change one thing. It closes only when it was saved, and keeps every word when it wasn't. */
export function EditPanel({ title, detail, label = "Save", agent, person, off, onSave, onClose, extra, foot, children }: { title: string; detail?: string; label?: string; /** What saving does, for an agent that has to ask first. */ agent?: string; person?: boolean; off?: boolean; onSave: () => Promise<unknown> | unknown; onClose: () => void; extra?: React.ReactNode; foot?: React.ReactNode; children: React.ReactNode }) {
  const work = useWork()
  return <Sheet open onOpenChange={(open: boolean) => { if (!open) onClose() }}><SheetContent title={title} className="text-foreground sm:w-[min(640px,calc(100vw-20px))]" footer={foot ?? <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={off || work.busy} personOnly={person} agentConfirm={agent ?? title} onClick={async () => { if (await work.run(onSave)) onClose() }}>{label}</Button></>}><div className="@container/fill flex min-w-0 flex-col gap-4 text-sm">{detail && <p className="text-muted-foreground">{detail}</p>}{children}{extra}{work.said && <p role="alert" className="font-semibold text-destructive">{work.said}</p>}</div></SheetContent></Sheet>
}
/** The biggest file people can add, in MB. Each screen takes it as `fileLimit`. */
export const FileLimit = React.createContext(20)
/** Picks a picture or a PDF. */
export function PickFile({ label, onFile, disabled, compact, accept = "image/*,application/pdf" }: { label: string; onFile: (f: File) => Promise<unknown> | unknown; disabled?: boolean; compact?: boolean; accept?: string }) {
  const most = React.useContext(FileLimit), box = React.useRef<HTMLInputElement>(null), work = useWork("It was not added. Try again."), [big, setBig] = React.useState(false)
  return <span className={cn("flex min-w-0 flex-col gap-1", !compact && "w-full")}><input ref={box} type="file" accept={accept} aria-label={label} className="sr-only" tabIndex={-1} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const over = f.size > most * 1_000_000; setBig(over); if (!over) await work.run(() => onFile(f)) }} /><Button variant="secondary" disabled={disabled || work.busy} onClick={() => box.current?.click()}><Icon icon={UploadIcon} size={18} />{label}</Button>{(work.said || big) && <span role="alert" className="text-[13px]/4.5 font-semibold text-destructive">{big ? `Files can be up to ${most} MB.` : work.said}</span>}</span>
}
export const PaperLink = ({ name, href }: { name: string; href?: string }) => { const h = safeHref(href); return h ? <a href={h} target="_blank" rel="noreferrer noopener" className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full font-semibold text-accent-foreground", PRESS)}><Icon icon={FileIcon} size={16} />{name}</a> : <span className="inline-flex items-center gap-1.5"><Icon icon={FileIcon} size={16} />{name}</span> }
