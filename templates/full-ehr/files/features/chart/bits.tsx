"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { Tag } from "@/components/opensal/clinical/tag"
import { cn } from "@/components/opensal/lib/utils"
import type { StatusKind } from "@/components/opensal/shared/status"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import type { Chart, ChartChange, LabTest, Level, Mark as MarkOf, Order } from "@/data/chart"
import { isUnread, readAll } from "@/lib/unread"
import { Note } from "../parts/form"
import { ChevronRightIcon, InfoIcon, TrashIcon } from "../parts/icons"
import { Section } from "../parts/page"
import { useTask } from "../parts/use-task"
import { change } from "./actions"
import { useChart } from "./context"

const KIND: Record<Level, StatusKind | null> = { ok: "normal", pending: "pending", high: "high", low: "low", critical: "critical", plain: null }
export const Mark = ({ mark }: { mark: MarkOf }) => { const kind = KIND[mark.level]; return kind ? <Status kind={kind}>{mark.text}</Status> : <Tag tone="neutral">{mark.text}</Tag> }

/** Changes this chart on the server. True when it worked. */
export function useChange() {
  const { chart, reload } = useChart(), task = useTask()
  return { busy: task.busy, change: (what: ChartChange, said?: string) => task.run(async () => { await change(chart.id, what); await reload?.() }, said), run: task.run }
}

/** Words from speech that nobody has read yet. Only a clinician can say that they read them, and nothing is signed before that. */
export function Unread() {
  const { me, note, setNote } = useChart(); if (!isUnread(note.history)) return null
  return <Note hue="amber" icon={InfoIcon} action={<Button variant="secondary" personOnly disabled={!me.clinician} onClick={() => setNote({ ...note, history: readAll(note.history) })}>I read it</Button>}><b className="font-semibold">Some of this was written from speech.</b> Read it and correct it. The note can’t be signed before that.</Note>
}

/** A card whose lines need no box of their own. */
export const Panelled = ({ className, ...props }: React.ComponentProps<typeof Section>) => <Section {...props} className={cn("min-w-0", className)} />
export const LinkButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => <Button variant="link" size="link" onClick={onClick} className="px-0">{children}</Button>

type RowProps = { title: React.ReactNode; detail?: React.ReactNode; middle?: React.ReactNode; end?: React.ReactNode; start?: React.ReactNode; onClick?: () => void; label?: string; first?: boolean; className?: string; pressed?: boolean }
/** One line in a card. It is a button when it opens something. */
export function Row({ title, detail, middle, end, start, onClick, label, className, pressed }: RowProps) {
  const look = cn("flex min-h-13.25 w-full items-center gap-3.5 border-t border-border px-2.5 py-1 text-left first:border-t-0 max-sm:gap-2.5", className)
  const body = <>{start}<span className="min-w-0 flex-1"><b className="block truncate font-semibold">{title}</b>{detail && <span className="block truncate text-[13px]/4.5 text-muted-foreground">{detail}</span>}</span>{middle}{end}</>
  return <li className="group/row border-t border-border first:border-t-0">{onClick ? <button type="button" onClick={onClick} aria-label={label} aria-pressed={pressed} className={cn(look, "cursor-pointer rounded-[16px] border-0 outline-ring hover:bg-background focus-visible:outline-2", pressed && "bg-accent hover:bg-accent")}>{body}</button> : <div className={cn(look, "border-0")}>{body}</div>}</li>
}
/** What stands above the columns of a row. Give each word the width of its column. */
export const Heads = ({ first, children }: { first: string; children?: React.ReactNode }) => <div aria-hidden="true" className="flex min-h-9 items-center gap-3.5 px-2.5 text-[13px]/4.5 text-muted-foreground max-sm:hidden"><span className="flex-1">{first}</span>{children}</div>
export const Rows = ({ label, empty, heads, children }: { label: string; empty: string; heads?: React.ReactNode; children: React.ReactNode }) => React.Children.count(children) ? <>{heads}<ul aria-label={label}>{children}</ul></> : <p className="py-3 text-muted-foreground">{empty}</p>

// ------------------------------------------------------------ results
/** Where the last thing that was measured is, or -1. */
export const lastAt = (values: (number | null)[]) => { for (let i = values.length - 1; i >= 0; i--) if (values[i] !== null) return i; return -1 }
export const allTests = (c: Chart) => c.labs.flatMap((g) => g.tests)
export const places = (t: LabTest) => (t.high < 2 ? 2 : t.high < 20 ? 1 : 0)
/** The way this test is written: with as many decimals as it was measured. */
export const say = (t: LabTest, v: number | null) => (v === null ? "—" : String(v).includes(".") || !t.values.some((x) => x !== null && String(x).includes(".")) ? String(v) : v.toFixed(Math.max(...t.values.map((x) => (x === null ? 0 : (String(x).split(".")[1] ?? "").length)))))
export const flagOf = (f: LabTest["flags"][number]): MarkOf => (f === "critical" ? { level: "critical", text: "Critical" } : f === "high" ? { level: "high", text: "High" } : f === "low" ? { level: "low", text: "Low" } : { level: "ok", text: "Normal" })
const WEIGHT: Record<Level, number> = { critical: 0, high: 1, low: 2, pending: 3, ok: 4, plain: 5 }
/** The newest value of every test, the ones to look at first. */
export function newest(c: Chart) {
  return allTests(c).map((t) => { const i = lastAt(t.values), before = t.values[lastAt(t.values.slice(0, Math.max(0, i)))] ?? null; return { test: t, value: say(t, t.values[i] ?? null), when: c.labDays[i] ?? "", before: say(t, before), mark: flagOf(t.flags[i] ?? null) } }).sort((a, b) => WEIGHT[a.mark.level] - WEIGHT[b.mark.level])
}
export function LabRows({ count, press, tight }: { count: number; press?: boolean; tight?: boolean }) {
  const { chart, showTest } = useChart(), last = chart.labDays[chart.labDays.length - 1]
  return <Rows label="Latest results" empty="No results yet.">{newest(chart).slice(0, count).map((r) => <Row key={r.test.name} className={tight ? "min-h-11.25" : "min-h-12.25"} title={r.test.name} detail={`Last time ${r.before}${r.when && r.when !== last ? `. From ${r.when}` : ""}`} onClick={press ? () => showTest(r.test.name) : undefined} middle={<span className="shrink-0 whitespace-nowrap"><b className="font-semibold tabular-nums">{r.value}</b> <span className="text-[13px]/4.5 text-muted-foreground">{r.test.unit}</span></span>} end={<span className="flex shrink-0 justify-end sm:w-23"><Mark mark={r.mark} /></span>} />)}</Rows>
}

// ------------------------------------------------------------ orders
/** The orders that wait for a signature. */
export function Waiting({ narrow }: { narrow?: boolean }) {
  const { chart, open } = useChart(), { change, busy } = useChange(), orders = chart.visit.orders
  if (!orders.length) return <p className="pt-2 pb-3 text-muted-foreground">No orders waiting.</p>
  return <ul aria-label="Orders to sign">{orders.map((o) => <li key={o.id} className={cn("flex min-h-16 items-center gap-3 border-t border-border", narrow && "gap-1 first:border-t-0")}><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{o.name}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{o.kind}. {o.detail}</span>{o.because && <span className="block text-[13px]/4.5 text-status-high">After a warning: {o.because}</span>}</span><button type="button" onClick={() => open({ name: "code", order: o })} aria-label={`${o.code ? `For ${o.code}` : "No diagnosis yet"}. Change for ${o.name}`} className="relative inline-flex h-6.5 cursor-pointer items-center rounded-full px-1.5 tabular-nums outline-offset-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.25">{o.code || "Why?"}</button><Button variant="ghost" size="icon" disabled={busy} aria-label={`Remove ${o.name}`} agentConfirm={`Take ${o.name} off the list`} onClick={() => change({ do: "unorder", order: o.id }, `${o.name} removed`)}><Icon icon={TrashIcon} size={18} /></Button></li>)}</ul>
}
export const count = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
export const signLabel = (orders: Order[]) => `Sign ${count(orders.length, "order")}`

/** What still has to be done before the visit can close, and where to do it. */
export function useLeft() {
  const { chart, open, toStep } = useChart(), v = chart.visit, r = v.reviewed, at = (n: number) => () => toStep(n)
  const items = [
    { label: "Vitals entered", done: !!r.vitals, go: at(0) }, { label: "Allergies reviewed", done: !!r.allergies, go: at(0) }, { label: "Medications reviewed", done: !!r.medicines, go: at(0) },
    ...(chart.alert || v.critical ? [{ label: "Critical result acknowledged", done: !chart.alert, go: () => open({ name: "act" }) }] : []),
    { label: "Note signed", done: !!v.signed, go: at(1) }, { label: "Orders signed", done: !v.orders.length, go: at(2) }, { label: "Diagnosis chosen", done: !!r.diagnoses, go: at(3) }, { label: "Visit level chosen", done: !!v.level, go: at(3) },
  ]
  return { items, left: items.filter((i) => !i.done).length }
}
export const Go = ({ children }: { children: string }) => <span className="flex justify-between text-[13px]/4.5 text-muted-foreground"><span>{children}</span><Icon icon={ChevronRightIcon} size={16} /></span>
