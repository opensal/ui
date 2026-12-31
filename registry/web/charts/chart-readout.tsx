"use client"

import * as React from "react"

import type { Ink, Reading } from "../../shared/chart"
import { statusShapes } from "../../shared/status"
import { useStill } from "../lib/playing"
import { cn } from "../lib/utils"

const color = (ink?: Ink) => (ink ? `var(--${ink})` : undefined)
/** What the readout says: where, the values, and what changed. */
type ReadoutContent = Pick<Reading, "label" | "rows" | "note">
const LEVEL: Record<NonNullable<Reading["rows"][number]["level"]>, Ink> = { high: "status-high", low: "status-low", critical: "destructive" }

const GAP = 14, EDGE = 8, NUMBER = 34
/** Beside a point, so the line stays in view. Above a bar or a slice. Under a finger it is always above. It never leaves the window. */
function spotFor(anchor: DOMRect, tip: { width: number; height: number }, beside: boolean, after = 0) {
  const wide = document.documentElement.clientWidth, tall = window.innerHeight, keep = (v: number, size: number, room: number) => Math.max(EDGE, Math.min(v, room - size - EDGE)), middle = keep(anchor.top + anchor.height / 2 - tip.height / 2, tip.height, tall)
  if (beside && anchor.right + GAP + after + tip.width <= wide - EDGE) return [anchor.right + GAP + after, middle]
  if (beside && !after && anchor.left - GAP - tip.width >= EDGE) return [anchor.left - GAP - tip.width, middle]
  const above = anchor.top - GAP - tip.height, left = keep(anchor.left + anchor.width / 2 - tip.width / 2, tip.width, wide)
  return [left, above >= EDGE ? above : keep(anchor.bottom + GAP, tip.height, tall)]
}

/**
 * Lets someone read a chart: point at it, touch it and slide a finger, or use the arrow keys. Escape closes it.
 * Spread `area` on the element around the drawing, mark each part with `data-reading={i}`, and put `readout(content)` inside.
 */
function useReadout(count: number, { keys = true }: { /** False for a small drawing beside its number, so it adds no stop for the Tab key. */ keys?: boolean } = {}) {
  const [active, setActive] = React.useState<number | null>(null), [touch, setTouch] = React.useState(false), box = React.useRef<HTMLDivElement>(null)
  const open = active !== null
  // Before the paint, so an Escape pressed the moment it opens is never missed.
  React.useLayoutEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setActive(null) }, escape = (e: KeyboardEvent) => { if (e.key === "Escape") setActive(null) }
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", escape)
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", escape) }
  }, [open])
  const look = (e: React.PointerEvent) => {
    // A finger keeps its first target while it moves, so the part is found by where it is.
    const root = box.current?.getRootNode() as Document | ShadowRoot | undefined, part = root?.elementFromPoint(e.clientX, e.clientY)?.closest("[data-reading]")
    setTouch(e.pointerType === "touch"); setActive(part && box.current?.contains(part) ? Number(part.getAttribute("data-reading")) : null)
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }[event.key]
    if (!step || !count || event.target !== event.currentTarget) return
    event.preventDefault(); setTouch(false)
    setActive((i) => (i === null ? (event.key === "ArrowLeft" || event.key === "End" ? count - 1 : 0) : Math.max(0, Math.min(count - 1, i + step))))
  }
  const area = {
    ref: box, onPointerDown: look, onPointerMove: look, onPointerCancel: () => setActive(null),
    onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType !== "touch") setActive(null) },
    ...(keys && { tabIndex: 0, onKeyDown, onBlur: () => setActive(null) }),
    // A finger still scrolls the page up and down.
    style: { touchAction: "pan-y" } as React.CSSProperties,
  }
  const at = active !== null && active < count ? active : null
  return { active: at, setActive, area, readout: (content?: ReadoutContent | null) => (at !== null && content ? <ChartReadout content={content} index={at} within={box} touch={touch} /> : null) }
}

/** The card itself. It sits above everything on the page, so nothing around the chart can cut it off. */
function ChartReadout({ content, index, within, touch }: { content: ReadoutContent; index: number; within: React.RefObject<HTMLElement | null>; touch?: boolean }) {
  const tip = React.useRef<HTMLDivElement>(null), still = useStill()
  React.useLayoutEffect(() => {
    const el = tip.current, box = within.current
    if (!el || !box) return
    const fresh = !el.matches(":popover-open"); if (fresh) el.showPopover()
    const put = () => {
      const dots = [...box.querySelectorAll("[data-anchor]")], parts = dots.length ? dots : [...box.querySelectorAll(`[data-reading="${index}"]`)], all = parts.map((p) => p.getBoundingClientRect()); if (!all.length) return
      const left = Math.min(...all.map((r) => r.left)), top = Math.min(...all.map((r) => r.top)), right = Math.max(...all.map((r) => r.right)), bottom = Math.max(...all.map((r) => r.bottom))
      // The part has scrolled out of the window.
      if (bottom < 0 || top > window.innerHeight) { el.style.visibility = "hidden"; return }
      // Past the number at the end of a bar.
      const ends = dots.some((d) => d.getAttribute("data-anchor") === "after")
      const [x, y] = spotFor(new DOMRect(left, top, right - left, bottom - top), { width: el.offsetWidth, height: el.offsetHeight }, ends || (dots.some((d) => d.getAttribute("data-anchor") === "dot") && !touch), ends ? NUMBER : 0)
      el.style.visibility = ""; el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
    }
    // The first time it appears where it belongs. After that it glides to the next one.
    if (fresh) { el.style.transition = "none"; put(); void el.offsetWidth }
    el.style.transition = still ? "none" : "transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1)"; put()
    window.addEventListener("scroll", put, { capture: true, passive: true }); window.addEventListener("resize", put)
    return () => { window.removeEventListener("scroll", put, { capture: true }); window.removeEventListener("resize", put) }
  })
  return (
    <div ref={tip} popover="manual" role="status" data-slot="chart-readout" className="pointer-events-none fixed inset-auto top-0 left-0 m-0 max-w-[min(18rem,calc(100vw-1rem))] min-w-29.5 flex-col gap-0.75 overflow-visible rounded-[14px] border border-border-strong bg-popover px-3 py-2.25 text-left text-sm font-normal text-popover-foreground shadow-floating open:flex">
      <span className="text-[13px]/4.5 text-muted-foreground">{content.label}</span>
      {content.rows.map((r, i) => (
        <span key={i} className="flex items-baseline gap-2">
          {r.level ? <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 shrink-0 self-center" style={{ fill: color(LEVEL[r.level]) }}>{statusShapes(r.level).filter((s) => !s.cut).map((s) => <path key={s.d} d={s.d} />)}</svg> : r.ink && <span aria-hidden="true" className="size-2.5 shrink-0 self-center rounded-full" style={{ background: color(r.ink) }} />}
          <b className="font-semibold whitespace-nowrap tabular-nums">{r.value}</b>{r.name && <span className="min-w-0 text-muted-foreground">{r.name}</span>}
        </span>
      ))}
      {content.note && <span className="mt-0.5 border-t border-border pt-1.25 text-[13px]/4.5 text-muted-foreground tabular-nums">{content.note}</span>}
    </div>
  )
}

/** Marks the reading in the drawing: a line through it with its points larger, or an outline around it. Put it after the marks. */
function ReadingMark({ reading, cross }: { reading: Reading; cross?: [number, number] }) {
  if (reading.outline) return <path data-anchor={reading.after ? "after" : "shape"} d={reading.outline} fill="none" strokeWidth={1.5} className="stroke-foreground" pointerEvents="none" />
  return (
    <g pointerEvents="none">
      {cross && <path {...(!reading.dots?.length && { "data-anchor": "line" })} d={`M${Math.round(reading.x * 10) / 10} ${cross[0]}V${cross[1]}`} strokeWidth={1} strokeDasharray="3 3" className="stroke-foreground" />}
      {reading.dots?.map((d, i) => <React.Fragment key={i}><circle cx={d.x} cy={d.y} r={10} fillOpacity={0.18} style={{ fill: color(d.ink ?? "foreground") }} /><circle data-anchor="dot" cx={d.x} cy={d.y} r={5.5} strokeWidth={2} style={{ fill: color(d.ink ?? "foreground"), stroke: "var(--card)" }} /></React.Fragment>)}
    </g>
  )
}
/** The place to point at for one reading. It stops at the edge, so it never covers what is beside the chart. */
const inside = (a: { x: number; y: number; width: number; height: number }, width: number) => { const x = Math.max(0, a.x); return { ...a, x, width: Math.max(0, Math.min(width, a.x + a.width) - x) } }
/** The places to point at. Put them last in the drawing. */
const ReadingAreas = ({ readings, width }: { readings: Reading[]; width: number }) => readings.map((r, i) => (typeof r.area === "string" ? <path key={i} data-reading={i} d={r.area} fill="transparent" /> : <rect key={i} data-reading={i} {...inside(r.area, width)} fill="transparent" />))

type ReadableProps = Omit<React.ComponentProps<"div">, "children" | "ref"> & {
  /** What it shows, for a screen reader. */
  label: string
  /** One for each part marked with `data-reading`. */
  readings: ReadoutContent[]
  /** The part being read, counted from 0, so you can make it stand out. */
  children: (active: number | null) => React.ReactNode
}
/** Puts the same readout on bars and shapes made of plain elements. */
function Readable({ label, readings, className, style, children, ...props }: ReadableProps) {
  const { active, area, readout } = useReadout(readings.length)
  return <div role="group" aria-label={`${label} Use the arrow keys to read each value.`} {...props} {...area} style={{ ...area.style, ...style }} className={cn("rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring", className)}>{children(active)}{readout(active === null ? null : readings[active])}</div>
}

export { ChartReadout, Readable, ReadingAreas, ReadingMark, useReadout, type ReadableProps, type ReadoutContent }
export type { Reading } from "../../shared/chart"
