"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { useRoom } from "@/components/opensal/main/parts"
import { linePath } from "@/components/opensal/shared/main/trend"
import { statusShapes } from "@/components/opensal/shared/status"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import type { LabTest, RecordKind, Vitals } from "@/data/chart"
import { CheckIcon, CopyIcon, DownloadIcon, MailSendIcon, PlusIcon, PrinterIcon, ShareIcon } from "../parts/icons"
import { Warning } from "../parts/form"
import { RecordList, useNarrow } from "../parts/list"
import { Facts, Section } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { allTests, LabRows, lastAt, LinkButton, Mark, Row, Rows, say, useChange } from "./bits"
import { useChart } from "./context"

const TWO = "grid grid-cols-1 gap-4 @2xl/page:grid-cols-2"
/** Shown wherever a decision is made, until a clinician has acted on it. */
export function NotYet({ start }: { start?: boolean }) {
  const { chart, me, open, toStep } = useChart()
  return chart.alert ? <Warning action={allTests(chart).length ? <Button onClick={() => open({ name: "act" })}>{me.clinician ? "Act on it" : "See it"}</Button> : start ? <Button onClick={() => toStep(0)}>Start rooming</Button> : undefined}><b className="font-semibold">{chart.alert}</b></Warning> : null
}
const Reading = ({ label, value, unit }: { label: string; value: string; unit?: string }) => <div className="rounded-[22px] bg-background px-3.5 py-2.5"><dt className="text-[13px]/4.5 text-muted-foreground">{label}</dt><dd><b className="text-lg/6 font-semibold tabular-nums">{value || "—"}</b>{unit && <span className="text-[13px]/4.5 text-muted-foreground"> {unit}</span>}</dd></div>
const Readings = ({ v }: { v: Vitals }) => <dl className="grid grid-cols-2 gap-2.5 pb-1.5 @4xl/page:grid-cols-3"><Reading label="Blood pressure" value={v.pressure} /><Reading label="Pulse" value={v.pulse} unit="a minute" /><Reading label="Temperature" value={v.temperature} unit="°F" /><Reading label="Oxygen" value={v.oxygen} unit="%" /><Reading label="Weight" value={v.weight} unit="lb" /><Reading label="BMI" value={v.bmi} /></dl>

export function Summary() {
  const { chart: c, go } = useChart(), v = c.vitals[c.vitals.length - 1], due = c.gaps.filter((g) => g.state.level === "high")
  return (
    <>
      <NotYet start />
      <div className={TWO}>
        <Section title="Problems" action={<LinkButton onClick={() => go("problems")}>Open<span className="sr-only"> problems</span></LinkButton>}><Rows label="Problems" empty="No problems recorded.">{c.problems.slice(0, 6).map((p) => <Row key={p.name} title={p.name} detail={`${p.code}, since ${p.since}`} end={<Mark mark={p.state} />} />)}</Rows></Section>
        <Section title="Medications" action={<LinkButton onClick={() => go("medications")}>Open<span className="sr-only"> medications</span></LinkButton>}><Rows label="Medications" empty="No medications recorded.">{c.medicines.map((m) => <Row key={m.name} title={m.name} detail={m.how} end={<Mark mark={m.state} />} />)}</Rows></Section>
      </div>
      <div className={TWO}>
        <Section title="Latest results" className="self-start" action={<LinkButton onClick={() => go("results")}>All results</LinkButton>}><LabRows count={6} press /></Section>
        <div className="flex min-w-0 flex-col gap-4">
          <Section title={v ? `Vitals, ${v.when}` : "Vitals"} action={<LinkButton onClick={() => go("trends")}>Trends</LinkButton>}>{v ? <Readings v={v} /> : <p className="pb-3 text-muted-foreground">No vitals yet.</p>}</Section>
          <Section title="Due now" action={<LinkButton onClick={() => go("vaccines")}>All care gaps</LinkButton>}><Rows label="Due now" empty="Nothing is due.">{due.map((g) => <Row key={g.name} title={g.name} detail={g.detail} end={<Mark mark={g.state} />} />)}</Rows></Section>
        </div>
      </div>
      <Section title="Recent visits and results" action={<LinkButton onClick={() => go("review")}>Chart review</LinkButton>}><Rows label="Recent visits and results" empty="No visits yet.">{c.records.slice(0, 6).map((r) => <Row key={r.id} start={<span className="w-19.5 shrink-0 text-muted-foreground tabular-nums sm:w-23">{r.when}</span>} title={r.what} detail={r.about} middle={<span className="w-1/4 shrink-0 truncate text-muted-foreground max-sm:hidden">{r.by}</span>} />)}</Rows></Section>
    </>
  )
}

const KINDS: ("All" | RecordKind)[] = ["All", "Visits", "Labs", "Imaging", "Procedures", "Letters", "Outside"]
/** Everything in the chart, one kind at a time, with a reading pane. */
export function Review() {
  const { chart: c, open } = useChart(), [kind, setKind] = React.useState<(typeof KINDS)[number]>("All"), [picked, setPicked] = React.useState<string | null>(null), [reading, setReading] = React.useState(false), narrow = useNarrow(), { change, busy } = useChange()
  const rows = c.records.filter((r) => kind === "All" || r.kind === kind), record = rows.find((r) => r.id === picked) ?? rows[0]
  const pane = record && <>
    <div className="flex items-start justify-between gap-2.5"><div className="min-w-0 flex-1"><h2 className="text-[22px]/7 font-semibold tracking-[-0.4px]">{record.what}</h2><p className="text-muted-foreground">{record.when}, {record.by}</p></div><Button variant="ghost" size="icon" aria-label="Print" onClick={() => window.print()}><Icon icon={PrinterIcon} size={20} /></Button><Button variant="ghost" size="icon" aria-label="Send a copy" onClick={() => open({ name: "copy", about: record.what })}><Icon icon={ShareIcon} size={20} /></Button></div>
    <Facts items={[{ label: "Reason or finding", value: record.about }, { label: "Patient", value: `${c.name}, ${c.age}` }, { label: "Status", value: record.open ? "Open, not signed yet" : "Final, signed" }]} />
    <p className="text-base/6.25 whitespace-pre-line">{record.text}</p>
    {record.added?.map((a, i) => <div key={i} className="rounded-[18px] bg-background px-4 py-3"><b className="font-semibold">Addendum, {a.by}, {a.when}</b><p className="whitespace-pre-line">{a.text}</p></div>)}
    <div className="flex flex-wrap gap-2"><Quote record={record.what} when={record.when} text={record.text} /><Button variant="secondary" aria-pressed={!!record.bookmarked} disabled={busy} onClick={() => change({ do: "bookmark", record: record.id, on: !record.bookmarked }, record.bookmarked ? undefined : "Bookmarked for this patient")}>{record.bookmarked ? <><Icon icon={CheckIcon} size={18} />Bookmarked</> : "Bookmark"}</Button><Button variant="secondary" onClick={() => open({ name: "addendum", record })} disabled={record.open}>Add an addendum</Button></div>
  </>
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5"><Slide><Segmented aria-label="Kind of record" size="lg" value={kind} onValueChange={(k) => { setKind(k); setPicked(null) }} options={KINDS.map((k) => ({ value: k, label: k }))} className="sm:*:px-3.75" /></Slide><Button variant="secondary" onClick={() => open({ name: "records" })}><Icon icon={DownloadIcon} size={18} />Ask for records</Button></div>
      <div className="grid items-start gap-4 min-[68.75rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <RecordList label="Records" rows={rows} id={(r) => r.id} name={(r) => `${r.what}, ${r.when}`} selected={narrow ? null : record?.id} onSelect={(r) => { setPicked(r.id); setReading(true) }} grid="grid-cols-[84px_minmax(0,1fr)] sm:grid-cols-[88px_minmax(0,1fr)]" tall="min-h-15" empty="No records of this kind." columns={[{ head: "Date", cell: (r) => <span className="text-muted-foreground tabular-nums">{r.when}</span> }, { head: "What", cell: (r) => <><b className="block truncate font-semibold">{r.what}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{r.by}, {r.about}</span></> }]} />
        {pane && (narrow ? <SidePanel open={reading} onClose={() => setReading(false)} title="Record" detail={c.name}>{pane}</SidePanel> : <article aria-live="polite" className="flex min-w-0 flex-col gap-3.5 rounded-[24px] border border-border bg-card p-5.5">{pane}</article>)}
      </div>
    </>
  )
}
/** Puts a few words of a record in today's note, and says where they came from. */
function Quote({ record, when, text }: { record: string; when: string; text: string }) {
  const { chart, note, setNote, toStep } = useChart()
  return <Button variant="secondary" disabled={!!chart.visit.signed} onClick={() => { setNote({ ...note, history: `${note.history}\n\nFrom ${record}, ${when}: “${text}”`.trim() }); toStep(1) }}><Icon icon={CopyIcon} size={18} />Copy into today’s note</Button>
}
const showChosen = (box: HTMLDivElement | null) => { const on = box?.querySelector<HTMLElement>("[aria-pressed=true]"); if (box && on && on.offsetLeft + on.offsetWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - 24 }
/** A row of choices that slides on a phone. The chosen one is in view when the page opens on it. */
export const Slide = ({ children }: { children: React.ReactNode }) => <div ref={showChosen} className="max-w-full min-w-0 overflow-x-auto rounded-full [scrollbar-width:none] max-sm:flex-1 *:min-w-max">{children}</div>

// ------------------------------------------------------------ results
const FLAG = { critical: "font-bold text-destructive", high: "font-semibold text-status-high", low: "font-semibold text-status-low" }
const Shape = ({ kind }: { kind: "critical" | "high" | "low" }) => <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 shrink-0" fill="none">{statusShapes(kind).map(({ d, solid, line, cut }) => <path key={d} d={d} fill={solid ? "currentColor" : "none"} stroke={cut ? "var(--card)" : line ? "currentColor" : "none"} strokeWidth={line} />)}</svg>
const Cell = ({ test, at, className }: { test: LabTest; at: number; className?: string }) => { const f = test.flags[at]; return <span className={cn("flex items-center justify-end gap-1.25 whitespace-nowrap tabular-nums", f && FLAG[f], className)}>{f && <><Shape kind={f} /><span className="sr-only">{f} </span></>}{say(test, test.values[at])}</span> }

export function Results() {
  const { chart: c, test: name, showTest, open } = useChart(), tests = allTests(c), test = tests.find((t) => t.name === name) ?? tests[0], last = c.labDays.length - 1
  if (!test) return <Section title="Results"><p className="pb-4 text-muted-foreground">No results in this chart yet.</p><div className="pb-2"><Button onClick={() => open({ name: "order" })}><Icon icon={PlusIcon} size={18} />Order a test</Button></div></Section>
  const grid = "grid w-full items-center gap-2 px-2.5 text-left grid-cols-[minmax(0,1fr)_84px_96px] sm:gap-0 sm:grid-cols-[minmax(150px,1.6fr)_112px_repeat(var(--days),minmax(62px,1fr))]", days = { "--days": c.labDays.length } as React.CSSProperties, at = lastAt(test.values)
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5"><p className="text-muted-foreground">Newest on the right. Press a test to see it over time.</p><div className="flex gap-2"><Button variant="secondary" onClick={() => open({ name: "share" })}><Icon icon={MailSendIcon} size={18} />Share with patient</Button><Button variant="secondary" onClick={() => open({ name: "order" })}><Icon icon={PlusIcon} size={18} />Order again</Button></div></div>
      <section aria-label={`${test.name} over time`} className="rounded-[24px] border border-border bg-card px-5 py-4.5"><div className="flex flex-wrap items-start justify-between gap-2.5"><div><h2 className="text-lg/6 font-semibold">{test.name}</h2><p className="text-[13px]/4.5 text-muted-foreground">Usual range {test.low} to {test.high} {test.unit}</p></div><span><b className="text-[34px]/9.5 font-bold tracking-[-1px] tabular-nums">{say(test, test.values[at] ?? null)}</b> <span className="text-muted-foreground">{test.unit}</span></span></div><Plot test={test} days={c.labDays} /><p className="flex items-center gap-1.5 text-[13px]/4.5 text-muted-foreground"><span aria-hidden="true" className="size-3 rounded-[4px] border border-green-soft bg-green-surface" />Usual range</p></section>
      <section aria-label="Every result" className="rounded-[24px] border border-border bg-card px-3 pt-2 pb-3">
        <div className="overflow-x-auto [scrollbar-width:none]"><div className="sm:min-w-140" style={days}>
          <div aria-hidden="true" className={cn(grid, "min-h-10.5 text-[13px]/4.5 text-muted-foreground")}><span>Test</span><span className="max-sm:order-3 max-sm:text-right">Usual range</span>{c.labDays.map((d, i) => <span key={d} className={cn("text-right", i !== last && "max-sm:hidden")}>{d}</span>)}</div>
          {c.labs.map((g) => <div key={g.group}><h3 className="px-2.5 pt-3.5 pb-2 font-semibold">{g.group}</h3>{g.tests.map((t) => <button key={t.name} type="button" aria-pressed={t === test} onClick={() => showTest(t.name)} className={cn(grid, "min-h-10.5 cursor-pointer border-t border-border outline-ring hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:bg-accent pointer-coarse:min-h-11")}><span className="truncate font-medium">{t.name}</span><span className="text-[13px]/4.5 text-muted-foreground tabular-nums max-sm:order-3 max-sm:text-right">{t.low} to {t.high}</span>{t.values.map((_, i) => <Cell key={i} test={t} at={i} className={i !== last ? "max-sm:hidden" : undefined} />)}</button>)}</div>)}
        </div></div>
        <p className="flex flex-wrap gap-3 px-2.5 pt-3 text-[13px]/4.5">{(["critical", "high", "low"] as const).map((k) => <span key={k} className={cn("flex items-center gap-1.25", FLAG[k])}><Shape kind={k} />{k === "critical" ? "Critical" : k === "high" ? "High" : "Low"}</span>)}</p>
      </section>
    </>
  )
}
/** One test over time, with its usual range behind it. It is drawn at the size of the page, so the words stay readable. */
function Plot({ test, days }: { test: LabTest; days: string[] }) {
  const [ref, width] = useRoom(900), W = Math.max(260, width), k = Math.min(1.8, Math.max(1, W / 560)), H = W < 560 ? 200 : Math.round(182 * k), top = 30 * k, foot = 42 * k, side = 26 * k, seen = test.values.flatMap((v, i) => (v === null ? [] : [{ v, i }])), low = Math.min(test.low, ...seen.map((p) => p.v)), high = Math.max(test.high, ...seen.map((p) => p.v)), pad = (high - low) * 0.06 || 1
  const y = (v: number) => H - foot - ((v - low + pad) / (high - low + pad * 2)) * (H - top - foot), x = (i: number) => (days.length < 2 ? W / 2 : side + (i * (W - side * 2)) / (days.length - 1)), at = seen.map((p) => [x(p.i), y(p.v)] as const)
  return <div ref={ref} className="mt-2"><svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${test.name}: ${seen.map((p) => `${say(test, p.v)} on ${days[p.i]}`).join(", ")}`} className="block"><rect x="0" y={y(test.high)} width={W} height={y(test.low) - y(test.high)} className="fill-green-surface" />{at.length > 1 && <path d={linePath(at)} fill="none" strokeWidth={2.5 * k} strokeLinejoin="round" className="stroke-primary" />}{seen.map((p, n) => <g key={p.i}><circle cx={at[n][0]} cy={at[n][1]} r={5 * k} className="fill-primary" /><text x={at[n][0]} y={at[n][1] - 11 * k} textAnchor="middle" fontSize={13 * k} fontWeight="600" className="fill-foreground">{say(test, p.v)}</text></g>)}{days.map((d, i) => <text key={d} x={x(i)} y={H - 6} textAnchor="middle" fontSize={13 * k} className="fill-muted-foreground">{d}</text>)}</svg></div>
}

// ------------------------------------------------------------ trends
type Small = { name: string; unit: string; values: (number | null)[]; days: string[]; low?: number; high?: number; last: string }
const WATCH = /Potas|eGFR|A1c|LDL|Hemoglobin|Ferritin|Creat|Glucose/
export function Trends() {
  const { chart: c, go, toStep } = useChart(), old = c.vitals.length > 1, when = c.vitals.map((v) => v.when), last = c.vitals[c.vitals.length - 1]
  const small: Small[] = [...(old ? [{ name: "Blood pressure, upper", unit: "mmHg", values: c.vitals.map((v) => Number(v.pressure.split("/")[0]) || null), days: when, low: 90, high: 130, last: last.pressure.split("/")[0] }, { name: "Weight", unit: "lb", values: c.vitals.map((v) => Number(v.weight) || null), days: when, last: last.weight }] : []), ...allTests(c).filter((t) => t.values.filter((v) => v !== null).length > 1 && WATCH.test(t.name)).slice(0, 7).map((t) => ({ name: t.name, unit: t.unit, values: t.values, days: c.labDays, low: t.low, high: t.high, last: say(t, t.values[lastAt(t.values)] ?? null) }))]
  return (
    <>
      <p className="text-muted-foreground">{small.length ? "Vitals, labs and medications on one timeline. The green band is the usual range." : "There is only one set of readings so far. A trend needs two."}</p>
      {!!small.length && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 @4xl/page:grid-cols-3">{small.map((s) => <Spark key={s.name} of={s} />)}</div>}
      <Section title="Medications over the same time" action={<LinkButton onClick={() => go("medications")}>Medications</LinkButton>}><Rows label="Medications over the same time" empty="No medications recorded.">{c.medicines.map((m) => <Row key={m.name} title={m.name} middle={<Taken span={m.span ?? [0, 1]} risky={m.state.level === "critical"} />} />)}</Rows></Section>
      <Section title="Every set of vitals" action={<Button variant="secondary" onClick={() => toStep(0)}><Icon icon={PlusIcon} size={18} />Add vitals</Button>}>
        {c.vitals.length ? <table className="w-full"><thead className="text-left text-[13px]/4.5 text-muted-foreground"><tr className="*:h-9 *:font-normal *:first:pl-1">{["Date", "Pressure", "Pulse", "Temp", "Oxygen", "Weight", "BMI"].map((h, i) => <th key={h} scope="col" className={WIDE.includes(i) ? "max-sm:hidden" : undefined}>{h}</th>)}</tr></thead><tbody>{[...c.vitals].reverse().map((v, n) => <tr key={n} className="*:h-11 *:border-t *:border-border *:tabular-nums *:first:pl-1">{[v.when, v.pressure, v.pulse, v.temperature, v.oxygen, v.weight, v.bmi].map((x, i) => <td key={i} className={WIDE.includes(i) ? "max-sm:hidden" : undefined}>{x || "—"}</td>)}</tr>)}</tbody></table> : <p className="pb-3 text-muted-foreground">No vitals yet.</p>}
      </Section>
    </>
  )
}
const Taken = ({ span: [from, to], risky }: { span: [number, number]; risky: boolean }) => <span role="img" aria-label={from > 0 ? "Started in this time" : to < 1 ? "Stopped in this time" : "The whole time"} className="relative h-3 w-3/5 shrink-0 rounded-full bg-muted"><span className={cn("absolute inset-y-0 rounded-full", risky ? "bg-status-critical-surface" : "bg-primary")} style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }} /></span>
const WIDE = [3, 4, 6]
function Spark({ of: s }: { of: Small }) {
  const seen = s.values.flatMap((v, i) => (v === null ? [] : [{ v, i }])), all = [...seen.map((p) => p.v), ...(s.low === undefined ? [] : [s.low]), ...(s.high === undefined ? [] : [s.high])], low = Math.min(...all), high = Math.max(...all), y = (v: number) => 66 - ((v - low) / (high - low || 1)) * 58, x = (i: number) => 6 + (i * 246) / Math.max(1, s.values.length - 1), at = seen.map((p) => [x(p.i), y(p.v)] as const), end = at[at.length - 1]
  return <section aria-label={s.name} className="min-w-0 rounded-[22px] border border-border bg-card px-4 py-3.5"><div className="flex justify-between gap-2"><b className="truncate font-semibold">{s.name}</b><span className="whitespace-nowrap"><b className="font-semibold tabular-nums">{s.last}</b> <span className="text-[13px]/4.5 text-muted-foreground">{s.unit}</span></span></div><svg viewBox="0 0 260 74" role="img" aria-label={seen.map((p) => `${p.v} on ${s.days[p.i]}`).join(", ")} className="my-1.5 block w-full">{s.low !== undefined && s.high !== undefined && <rect x="0" y={y(s.high)} width="260" height={Math.max(2, y(s.low) - y(s.high))} className="fill-green-surface" />}<path d={linePath(at)} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" /><circle cx={end[0]} cy={end[1]} r="4.5" className="fill-primary" /></svg><div className="flex justify-between text-[13px]/4.5 text-muted-foreground"><span>{s.days[seen[0].i]}</span><span>{s.days[seen[seen.length - 1].i]}</span></div></section>
}
