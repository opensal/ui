"use client"

import * as React from "react"

import type { Figure as FigureData } from "../../shared/figure"
import { cn } from "../lib/utils"
import { Marks } from "./chart"
import { ReadingAreas, ReadingMark, useReadout } from "./chart-readout"

type FigureProps = {
  /** What it shows, in a sentence. Say the finding, not the subject. */
  label: string
  /** Draws it for a width. */
  figure: (width: number) => FigureData
  /** The width it was drawn for. In much less or much more room it is laid out again, so its words stay readable. */
  width: number
  /** In less room than this it scrolls sideways in its own box. */
  minWidth?: number
  className?: string
}

/** A drawing inside a block, with its numbers in a table for a screen reader. */
function Figure({ label, figure, width, minWidth = 0, className }: FigureProps) {
  const outer = React.useRef<HTMLDivElement>(null), [room, setRoom] = React.useState(width)
  React.useLayoutEffect(() => {
    if (!outer.current) return
    const measure = () => { const w = Math.floor(outer.current?.clientWidth ?? 0); if (w > 120) setRoom(w) }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(outer.current)
    return () => watch.disconnect()
  }, [])
  // Only a little wider or narrower is a plain zoom. Past that it is drawn again for the room it has, so its words keep their size.
  const f = figure(room < width * 0.92 ? Math.max(room, minWidth) : room > width * 1.2 ? room : width), scrolls = room < minWidth, readings = f.readings ?? [], { active, area, readout } = useReadout(readings.length), now = active === null ? null : readings[active], reads = readings.length > 0
  // In a box that scrolls, the part being read by keyboard comes into view.
  React.useEffect(() => { if (scrolls && active !== null) { const el = outer.current?.querySelector(`[data-reading="${active}"]`), box = outer.current; if (el && box) { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.left < b.left) box.scrollLeft -= b.left - a.left + 12; else if (a.right > b.right) box.scrollLeft += a.right - b.right + 12 } } }, [active, scrolls])
  return (
    <div ref={outer} {...(scrolls && !reads && { tabIndex: 0, role: "region", "aria-label": `${label} Scrolls sideways.` })} className={cn("relative min-w-0", scrolls && "overflow-x-auto rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring", className)}>
      <div {...(reads && { ...area, role: "group", "aria-label": "Use the arrow keys to read each part.", style: { ...area.style, ...(scrolls && { width: minWidth, touchAction: "auto" }) } })} className="rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
      <svg viewBox={`0 0 ${f.width} ${f.height}`} role="img" aria-label={label} style={scrolls ? { width: minWidth } : undefined} className="block h-auto w-full max-w-none [&_text]:pointer-events-none"><Marks marks={f.marks} />{now && <ReadingMark reading={now} cross={f.cross} />}{reads && <ReadingAreas readings={readings} width={f.width} />}</svg>{readout(now)}</div>
      <div className="sr-only"><table><caption>{label}</caption><thead><tr>{f.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{f.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>))}</tr>)}</tbody></table></div>
    </div>
  )
}

export { Figure, type FigureProps }
