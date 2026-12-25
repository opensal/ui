"use client"

import * as React from "react"

import { decimalsOf, trendGeometry, trendSummary, WEB_LAYOUT, type PointStatus, type TrendPoint, type TrendRange } from "../../shared/lab-trend"
import { STATUS } from "../../shared/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card, CardTitle } from "../ui/card"

type LabTrendProps = Omit<React.ComponentProps<typeof Card>, "title" | "children"> & {
  title: string
  /** What the chart shows, in a sentence. */
  summary: string
  /** The test's name, as it reads in the table and to a screen reader. */
  name: string
  unit: string
  points: TrendPoint[]
  range?: TrendRange
  spacing?: "time" | "even"
  height?: number
  formatDate?: (date: Date) => string
  formatFullDate?: (date: Date) => string
}

const month = (d: Date, year: "2-digit" | "numeric") => `${d.toLocaleDateString(undefined, { month: "short" })} ${d.toLocaleDateString(undefined, { year })}`
const FILL: Record<PointStatus, string> = { normal: "fill-foreground", high: "fill-status-high", low: "fill-status-low", critical: "fill-destructive" }

function LabTrend({ title, summary, name, unit, points, range, spacing, height = 282, formatDate = (d) => month(d, "2-digit"), formatFullDate = (d) => month(d, "numeric"), className, ...props }: LabTrendProps) {
  const [table, setTable] = React.useState(false), [active, setActive] = React.useState<number | null>(null), [width, setWidth] = React.useState(371)
  const box = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (!box.current) return
    const measure = () => { const w = Math.floor(box.current?.clientWidth ?? 0); if (w > 120) setWidth(w) }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  const g = trendGeometry(points, { width, height, layout: WEB_LAYOUT, range, spacing })
  const digits = decimalsOf(points, range), show = (v: number) => v.toFixed(digits)
  const dots = g?.dots ?? [], last = dots[dots.length - 1], now = active === null ? null : dots[active]
  const label = { fontSize: 12, className: "fill-muted-foreground tabular-nums" }
  const move = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return setActive(null)
    const step = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }[event.key]
    if (!step || !dots.length) return
    event.preventDefault()
    setActive((i) => (i === null ? (step < 0 ? dots.length - 1 : 0) : Math.max(0, Math.min(dots.length - 1, i + step))))
  }
  return (
    <Card {...props} role="figure" aria-label={title} className={cn("gap-3.5", className)}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1"><CardTitle>{title}</CardTitle><p className="mt-0.5 text-pretty text-muted-foreground">{summary}</p></div>
        <Button variant="outline" size="sm" aria-pressed={table} aria-label={`Show ${title.toLowerCase()} as a table`} onClick={() => { setActive(null); setTable(!table) }}>{table ? "Chart" : "Table"}</Button>
      </div>
      <div ref={box} className="min-w-0">
        {!g ? <p className="grid place-items-center" style={{ height }}>No readings recorded</p> : table ? (
          <div tabIndex={0} role="region" aria-label={`${title}, table`} className="overflow-auto rounded-chip outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring" style={{ height, scrollbarWidth: "thin" }}>
            <table className="w-full tabular-nums border-separate border-spacing-0 text-sm [&_td]:box-content [&_td]:h-8.5 [&_td]:border-t [&_td]:border-border [&_td]:px-2.5 [&_td]:text-right [&_th]:box-content [&_th]:h-8.5 [&_th]:px-2.5 [&_th]:font-normal">
              <thead className="text-[13px] text-muted-foreground"><tr className="[&>th]:sticky [&>th]:top-0 [&>th]:bg-card"><th scope="col" className="text-left">Date</th><th scope="col" className="text-right">{`${name} ${unit}`}</th><th scope="col" className="text-right">Status</th></tr></thead>
              <tbody>{dots.map((d) => <tr key={d.at.getTime()}><th scope="row" className="border-t border-border text-left">{formatFullDate(d.at)}</th><td>{show(d.value)}</td><td>{STATUS[d.status].label}</td></tr>)}</tbody>
            </table>
          </div>
        ) : (
          <div tabIndex={0} role="group" aria-label={`${title} chart. ${trendSummary(points, { name, unit, range })} Use the arrow keys to read each value.`} onKeyDown={move} onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)} className="relative rounded-sm outline-offset-6 focus-visible:outline-2 focus-visible:outline-ring" style={{ height }}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="block overflow-visible">
              {g.band && <><rect {...g.band} className="fill-status-normal-surface" /><path d={g.ruler} className="stroke-status-normal" /></>}
              {g.scale.map((s) => <text key={s.value} {...label} x={g.left - 8} y={s.y + 4} textAnchor="end">{show(s.value)}</text>)}
              {g.band && <text x={g.left + 8} y={g.band.y + g.band.height - 8} fontSize={13} className="fill-status-normal">Reference range</text>}
              {g.gaps.map((d) => <path key={d} d={d} fill="none" strokeWidth={1.5} strokeDasharray="3 4" className="stroke-input" />)}
              <path d={g.path} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-foreground" />
              {dots.map((d) => d.shape
                ? <path key={d.x} d={d.shape} strokeWidth={2} paintOrder="stroke" className={cn("stroke-card", FILL[d.status])} />
                : <circle key={d.x} cx={d.x} cy={d.y} r={WEB_LAYOUT.mark.dot} strokeWidth={2} paintOrder="stroke" className={cn("stroke-card", FILL[d.status])} />)}
              <text x={last.x + 6} y={last.y - 16} textAnchor="end" fontSize={16} fontWeight={600} className={cn("tabular-nums", FILL[last.status])}>{show(last.value)}</text>
              {g.dates.map((d) => <text key={d.x} {...label} x={d.x} y={height - 8} textAnchor="middle">{d.label ?? formatDate(d.at)}</text>)}
              {now && <path d={`M${now.x} 0V${height - 28}`} className="stroke-foreground" pointerEvents="none" />}
              {dots.map((d, i) => {
                const a = i ? (dots[i - 1].x + d.x) / 2 : 0, b = i < dots.length - 1 ? (dots[i + 1].x + d.x) / 2 : width
                return <rect key={d.x} x={a} y={0} width={b - a} height={height} fill="transparent" onPointerEnter={() => setActive(i)} />
              })}
            </svg>
            {now && (
              <div role="status" className="pointer-events-none absolute top-0 z-2 flex min-w-23 flex-col gap-0.75 rounded-control border border-border bg-popover px-3 py-2.25 whitespace-nowrap text-popover-foreground shadow-popover" style={{ left: now.x, transform: now.x > width * 0.55 ? "translateX(calc(-100% - 14px))" : "translateX(14px)" }}>
                <span className="text-[13px]/4.5 text-muted-foreground">{formatFullDate(now.at)}</span>
                <span className="flex items-center gap-2 pl-5"><b className="font-semibold tabular-nums">{show(now.value)}</b><span className="text-muted-foreground">{`${unit}, ${STATUS[now.status].label.toLowerCase()}`}</span></span>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}

export { LabTrend, type LabTrendProps }
