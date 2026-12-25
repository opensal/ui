"use client"

import * as React from "react"

import type { Ink, Mark, Scene } from "../../shared/chart"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card, CardTitle } from "../ui/card"

const color = (ink?: Ink) => (ink ? `var(--${ink})` : undefined)

/** Draws the marks of a scene. The words and numbers for a screen reader come from whatever is around it. */
function Marks({ marks }: { marks: Mark[] }) {
  return marks.map((m, i) => {
    if (m.kind === "line") return <path key={i} d={m.d} strokeWidth={m.width} strokeDasharray={m.dash} style={{ stroke: color(m.stroke) }} />
    if (m.kind === "path") return <path key={i} d={m.d} fillOpacity={m.fillOpacity} strokeWidth={m.ring ? 2 : m.width} strokeOpacity={m.opacity} strokeDasharray={m.dash} strokeLinejoin="round" strokeLinecap={m.butt || m.dash ? undefined : "round"} paintOrder={m.ring ? "stroke" : undefined} style={{ fill: color(m.fill) ?? "none", stroke: m.ring ? color("card") : color(m.stroke) }} />
    if (m.kind === "rect") return <rect key={i} x={m.x} y={m.y} width={m.width} height={m.height} rx={m.r} strokeDasharray={m.dash} style={{ fill: color(m.fill), stroke: color(m.stroke) }} />
    if (m.kind === "circle") return <circle key={i} cx={m.x} cy={m.y} r={m.r} strokeWidth={2} style={{ fill: color(m.fill), stroke: color(m.stroke) }} />
    return <text key={i} x={m.x} y={m.y} textAnchor={m.anchor} fontSize={m.size ?? 12} fontWeight={m.bold ? 600 : undefined} className={m.tabular ? "tabular-nums" : undefined} style={{ fill: color(m.ink ?? "muted-foreground") }}>{m.text}{m.strong && <> <tspan fontWeight={600} className="tabular-nums">{m.strong}</tspan></>}{m.digits && <tspan className="tabular-nums">{m.digits}</tspan>}</text>
  })
}

type ChartCardProps = Omit<React.ComponentProps<typeof Card>, "title" | "children"> & {
  title: string
  /** What the chart shows, in a sentence. Say the finding, not the subject. */
  summary: string
}
type ChartProps = ChartCardProps & {
  /** Builds the chart for the width it has. Null when there is nothing to show. */
  scene: (width: number) => Scene | null
  /** The width before it is measured, for the first paint. */
  startWidth?: number
  legend?: { name: string; ink: Ink }[]
  /** Says how old the data is: "Stale, 3 h old". */
  stale?: string
  /** Read to a screen reader in place of the summary. */
  description?: string
  empty?: string
  children?: React.ReactNode
}

/** The place to point at for one reading. It stops at the edge, so it never covers what is beside the chart. */
const inside = (a: { x: number; y: number; width: number; height: number }, width: number) => { const x = Math.max(0, a.x); return { ...a, x, width: Math.max(0, Math.min(width, a.x + a.width) - x) } }

/** The card every chart sits in: a sentence, a readout by pointer or arrow keys, and the same numbers as a table. */
function Chart({ title, summary, scene, startWidth = 371, legend, stale, description = summary, empty = "No readings recorded", className, children, ...props }: ChartProps) {
  const [table, setTable] = React.useState(false), [active, setActive] = React.useState<number | null>(null), [width, setWidth] = React.useState(startWidth)
  const box = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (!box.current) return
    const measure = () => { const w = Math.floor(box.current?.clientWidth ?? 0); if (w > 120) setWidth(w) }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  const s = scene(width), count = s?.readings.length ?? 0, now = active === null ? null : (s?.readings[active] ?? null)
  const move = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return setActive(null)
    const step = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }[event.key]
    if (!step || !count) return
    event.preventDefault()
    setActive((i) => (i === null ? (step < 0 && event.key !== "Home" ? count - 1 : step === Infinity ? count - 1 : 0) : Math.max(0, Math.min(count - 1, i + step))))
  }
  return (
    <Card {...props} role="figure" aria-label={title} className={cn("gap-3.5", className)}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1"><CardTitle>{title}</CardTitle><p className="mt-0.5 text-pretty text-muted-foreground">{summary}</p></div>
        {stale && <Status kind="stale">{stale}</Status>}
        <Button variant="secondary" size="sm" aria-pressed={table} aria-label={`Show ${title.toLowerCase()} as a table`} onClick={() => { setActive(null); setTable(!table) }}>{table ? "Chart" : "Table"}</Button>
      </div>
      {legend && legend.length > 1 && <div className="flex flex-wrap gap-x-4.5 gap-y-1">{legend.map((l) => <span key={l.name} className="flex items-center gap-1.75"><span aria-hidden="true" className="h-0.75 w-4 rounded-[2px]" style={{ background: color(l.ink) }} />{l.name}</span>)}</div>}
      <div ref={box} className="min-w-0">
        {!s ? <p className="grid h-40 place-items-center">{empty}</p> : table ? (
          <div tabIndex={0} role="region" aria-label={`${title}, table`} className="overflow-auto rounded-chip outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring" style={{ height: s.height, scrollbarWidth: "thin" }}>
            <table className="w-full border-separate border-spacing-0 text-sm tabular-nums [&_td]:box-content [&_td]:h-8.5 [&_td]:border-t [&_td]:border-border [&_td]:px-2.5 [&_td]:text-right [&_th]:box-content [&_th]:h-8.5 [&_th]:px-2.5 [&_th]:font-normal">
              <thead className="text-[13px] text-muted-foreground"><tr className="[&>th]:sticky [&>th]:top-0 [&>th]:bg-card">{s.head.map((h, i) => <th key={h} scope="col" className={i ? "text-right" : "text-left"}>{h}</th>)}</tr></thead>
              <tbody>{s.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row" className="border-t border-border text-left">{cell}</th>))}</tr>)}</tbody>
            </table>
          </div>
        ) : (
          <div tabIndex={0} role="group" aria-label={`${title} chart. ${description} Use the arrow keys to read each value.`} onKeyDown={move} onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)} className={cn("relative rounded-sm outline-offset-6 focus-visible:outline-2 focus-visible:outline-ring", stale && "grayscale")} style={{ height: s.height }}>
            <svg width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`} aria-hidden="true" className="block overflow-visible [&_text]:pointer-events-none">
              <Marks marks={s.marks} />
              {now && (now.outline ? <path d={now.outline} fill="none" strokeWidth={1.5} className="stroke-foreground" pointerEvents="none" /> : s.cross && <path d={`M${Math.round(now.x * 10) / 10} ${s.cross[0]}V${s.cross[1]}`} className="stroke-foreground" pointerEvents="none" />)}
              {s.readings.map((r, i) => typeof r.area === "string" ? <path key={i} d={r.area} fill="transparent" onPointerEnter={() => setActive(i)} /> : <rect key={i} {...inside(r.area, s.width)} fill="transparent" onPointerEnter={() => setActive(i)} />)}
            </svg>
            {now && (
              <div role="status" className="pointer-events-none absolute top-0 z-2 flex min-w-29.5 flex-col gap-0.75 rounded-control border border-border bg-popover px-3 py-2.25 whitespace-nowrap text-popover-foreground shadow-floating" style={{ left: now.x, transform: now.x > width * 0.55 ? "translateX(calc(-100% - 14px))" : "translateX(14px)" }}>
                <span className="text-[13px]/4.5 text-muted-foreground">{now.label}</span>
                {now.rows.map((r, i) => <span key={i} className="flex items-center gap-2"><span aria-hidden="true" className="h-0.75 w-3 rounded-[2px]" style={{ background: color(r.ink) }} /><b className="font-semibold tabular-nums">{r.value}</b><span className="text-muted-foreground">{r.name}</span></span>)}
              </div>
            )}
          </div>
        )}
      </div>
      {children}
    </Card>
  )
}

export { Chart, Marks, type ChartCardProps, type ChartProps }
