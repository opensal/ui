"use client"

import * as React from "react"

import { rangePlotScene, type RangePlotData } from "../../shared/charts/range-plot"
import { cn } from "../lib/utils"
import { Marks } from "./chart"

/** The last few readings, small. `label` names it, and a screen reader hears every value after it. */
function RangePlot({ label, height = 176, startWidth = 296, className, ...data }: RangePlotData & { label: string; height?: number; startWidth?: number; className?: string }) {
  const box = React.useRef<HTMLDivElement>(null), [width, setWidth] = React.useState(startWidth)
  React.useLayoutEffect(() => {
    if (!box.current) return
    const measure = () => { const w = Math.floor(box.current?.clientWidth ?? 0); if (w > 120) setWidth(w) }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  const s = rangePlotScene(data, width, height)
  return <div ref={box} className={cn("min-w-0", className)}>{s && <svg role="img" aria-label={`${label}: ${data.points.map((p) => `${p.label} ${p.value}`).join(", ")}`} width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`} className="block"><Marks marks={s.marks} /></svg>}</div>
}

export { RangePlot }
