"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { HUES, HueIcon, type Hue } from "@/components/opensal/main/parts"
import { AlertCircleIcon, CheckIcon, SearchIcon, type IconShape } from "@/components/opensal/shared/icons"
import { DateField, DateOfBirth } from "@/components/opensal/ui/date-picker"
import { Field, FieldDescription, FieldError, FieldLabel, Input, Textarea } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Select } from "@/components/opensal/ui/select"
import { Switch } from "@/components/opensal/ui/switch"

type Values = Record<string, string | boolean>
/** The answers of one form. `text("name")` and `on("agree")` connect a field to its answer. */
export function useAnswers<T extends Values>(start: T) {
  const [v, setV] = React.useState(start), set = (part: Partial<T>) => setV((old) => ({ ...old, ...part }))
  type Words = { [K in keyof T]: T[K] extends boolean ? never : K }[keyof T]; type Ticks = { [K in keyof T]: T[K] extends boolean ? K : never }[keyof T]
  return { v, set, text: (key: Words) => ({ value: v[key] as string, onChange: (value: string) => set({ [key]: value } as unknown as Partial<T>) }), on: (key: Ticks) => ({ checked: v[key] as boolean, onChange: (value: boolean) => set({ [key]: value } as unknown as Partial<T>) }) }
}

type TextProps = { label: string; value: string; onChange: (value: string) => void; hint?: string; error?: string; /** Never shown to a coding or voice agent. */ secret?: boolean; className?: string }
export function TextBox({ label, value, onChange, hint, error, secret, className, ...input }: TextProps & Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "className" | "size">) {
  return <Field invalid={!!error} agentSecret={secret} className={className}><FieldLabel>{label}</FieldLabel><Input maxLength={200} {...input} value={value} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} />{hint && <FieldDescription className="text-[13px]/4.5">{hint}</FieldDescription>}{error && <FieldError>{error}</FieldError>}</Field>
}
/** A day, typed or chosen in the calendar. An empty string while it isn't a date. */
export const DayBox = ({ value, onChange, hint, secret, ...props }: Omit<TextProps, "className"> & { min?: string; max?: string; disabled?: boolean }) => <DateField {...props} value={value || null} onValueChange={(d) => onChange(d ?? "")} description={hint} agentSecret={secret} />
export const BirthBox = ({ value, onChange, hint, secret, ...props }: Omit<TextProps, "className">) => <DateOfBirth {...props} value={value || null} onValueChange={(d) => onChange(d ?? "")} description={hint} agentSecret={secret} />
export function TextArea({ label, value, onChange, hint, error, secret, className, tall, ...input }: TextProps & { tall?: string; placeholder?: string; maxLength?: number; readOnly?: boolean }) {
  return <Field invalid={!!error} agentSecret={secret} className={className}><FieldLabel>{label}</FieldLabel><Textarea maxLength={5000} {...input} className={tall} value={value} onValueChange={(v: string) => onChange(v)} />{hint && <FieldDescription className="text-[13px]/4.5">{hint}</FieldDescription>}{error && <FieldError>{error}</FieldError>}</Field>
}
type Option = string | { value: string; label: string }
const asOption = (o: Option) => (typeof o === "string" ? { value: o, label: o } : o)
export function Picker({ label, value, onChange, options, className, placeholder }: { label: string; value: string; onChange: (value: string) => void; options: Option[]; className?: string; placeholder?: string }) {
  return <div className={cn("flex min-w-0 flex-col gap-1.5", className)}><span aria-hidden="true" className="font-semibold">{label}</span><Select aria-label={label} value={value || null} onValueChange={onChange} options={options.map(asOption)} placeholder={placeholder} /></div>
}
/** A few short choices beside each other, one of them chosen. */
export function Pills({ label, quiet, value, onChange, options }: { label: string; /** Only for a screen reader. */ quiet?: boolean; value: string; onChange: (value: string) => void; options: Option[] }) {
  return <div className="flex flex-col gap-1.5">{!quiet && <span aria-hidden="true" className="font-semibold">{label}</span>}<div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map(asOption).map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className="h-10 cursor-pointer rounded-full border border-input bg-card px-4 font-semibold outline-offset-2 hover:border-ring focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-ring aria-pressed:bg-accent aria-pressed:text-accent-foreground pointer-coarse:h-11">{o.label}</button>)}</div></div>
}
/** A switch with two lines of words. */
export function Toggle({ label, detail, checked, onChange, confirm, person, disabled }: { label: string; detail?: string; checked: boolean; onChange: (on: boolean) => void; /** What switching it does, when that counts at once. */ confirm?: string; /** For agreeing and vouching: an agent can never press it. */ person?: boolean; disabled?: boolean }) {
  return <div className="flex min-h-15.5 items-center gap-4 border-t border-border py-1.5"><span className="min-w-0 flex-1"><b className="font-semibold">{label}</b>{detail && <span className="block text-[13px]/4.5 text-muted-foreground">{detail}</span>}</span><Switch aria-label={label} checked={checked} disabled={disabled} onCheckedChange={(v: boolean) => onChange(v)} agentConfirm={person ? "Only a person can do this" : confirm} data-person-only={person ? "" : undefined} /></div>
}
export type CardOption = { value: string; icon: IconShape; hue: Hue; title: string; detail: string }
/** A few big choices, each with a picture and a line about it. */
export function Cards({ label, value, onChange, options, two }: { label: string; value: string; onChange: (value: string) => void; options: CardOption[]; two?: boolean }) {
  return <div role="group" aria-label={label} className={cn("grid gap-2.5", two && "@md/page:grid-cols-2")}>{options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className="flex min-h-18.5 w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-ring aria-pressed:bg-accent"><HueIcon icon={o.icon} hue={o.hue} size={42} iconSize={20} /><span className="min-w-0 flex-1"><b className="font-semibold">{o.title}</b><span className="block text-[13px]/4.5 text-muted-foreground">{o.detail}</span></span></button>)}</div>
}
/** One thing to know, with an icon and, if it helps, a button. */
export function Note({ hue = "blue", icon, action, children }: { hue?: Hue; icon: IconShape; action?: React.ReactNode; children: React.ReactNode }) {
  return <div className={cn("flex flex-wrap items-center gap-3 rounded-[18px] px-4 py-3", HUES[hue].surface)}><Icon icon={icon} size={20} className={HUES[hue].text} /><div className="min-w-42.5 flex-1">{children}</div>{action}</div>
}
/** Something that is wrong or dangerous. */
export function Warning({ action, children }: { action?: React.ReactNode; children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 rounded-[18px] bg-destructive-surface px-4 py-3"><Icon icon={AlertCircleIcon} size={20} className="text-destructive" /><div className="min-w-45 flex-1">{children}</div>{action}</div>
}
export const Two = ({ children }: { children: React.ReactNode }) => <div className="grid gap-3.5 @md/page:grid-cols-2 ">{children}</div>
export const Three = ({ children }: { children: React.ReactNode }) => <div className="grid grid-cols-2 gap-3.5 @md/page:grid-cols-3">{children}</div>
/** The steps of a task as a row of small buttons. */
export function Steps({ steps, at, onStep, upTo }: { steps: string[]; at: number; onStep: (step: number) => void; /** The last step that can be opened. */ upTo?: number }) {
  return <ol aria-label="Steps" className="flex flex-wrap gap-1.5">{steps.map((s, i) => <li key={s}><button type="button" aria-current={i === at ? "step" : undefined} disabled={i > (upTo ?? steps.length)} onClick={() => onStep(i)} className={cn("inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-full px-3.25 font-semibold text-muted-foreground outline-ring hover:bg-muted focus-visible:outline-2 disabled:cursor-default disabled:hover:bg-transparent pointer-coarse:h-11", i === at && "bg-accent text-accent-foreground hover:bg-accent")}>{i + 1}. {s}</button></li>)}</ol>
}
export type Moment = { title: string; detail: string; state: "done" | "now" | "later" }
/** What happened, what is happening, and what comes. */
export function Timeline({ moments, className }: { moments: Moment[]; className?: string }) {
  return <ol className={className}>{moments.map((m, i) => <li key={m.title} className={cn("relative flex gap-3 pb-4 last:pb-0", i < moments.length - 1 && "before:absolute before:top-6.5 before:bottom-0 before:left-3 before:border-l-2 before:border-border")}><span aria-hidden="true" className={cn("flex size-6.5 shrink-0 items-center justify-center rounded-full border-2 border-input", m.state === "done" && "border-transparent bg-green-surface text-green-foreground", m.state === "now" && "border-ring bg-accent")}>{m.state === "done" ? <Icon icon={CheckIcon} size={15} strokeWidth={2.2} /> : m.state === "now" && <span className="size-2 rounded-full bg-primary" />}</span><span className="min-w-0 pt-0.75"><b className={cn("font-semibold", m.state === "later" && "text-muted-foreground")}>{m.title}</b><span className="sr-only">, {m.state === "done" ? "done" : m.state === "now" ? "now" : "not yet"}</span>{m.detail && <span className="block text-[13px]/4.5 text-muted-foreground">{m.detail}</span>}</span></li>)}</ol>
}
export function SearchBox({ label, value, onChange, className }: { label: string; value: string; onChange: (value: string) => void; className?: string }) {
  return <label className={cn("relative block max-w-85 min-w-45 flex-1 max-sm:max-w-none max-sm:min-w-full", className)}><span className="sr-only">{label}</span><Icon icon={SearchIcon} size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" /><Input type="search" autoComplete="off" value={value} maxLength={100} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} placeholder={label} className="pl-10.5" /></label>
}
/** One line that is done, or not yet. */
export const Tick = ({ done = true, children }: { done?: boolean; children: React.ReactNode }) => <li className={cn("flex min-h-5.5 items-center gap-2 text-[13px]/4.5", done ? "text-green-foreground" : "text-muted-foreground")}>{done ? <Icon icon={CheckIcon} size={16} strokeWidth={2.2} /> : <span aria-hidden="true" className="mx-0.75 size-2.5 rounded-full border-[1.5px] border-input" />}<span>{children}<span className="sr-only">{done ? ", yes" : ", no"}</span></span></li>
