"use client"

import * as React from "react"

import { rangePlotScene, type RangePlotData } from "../../shared/charts/range-plot"
import { cn } from "../lib/utils"
import { Marks } from "./chart"
import { ReadingAreas, ReadingMark, useReadout } from "./chart-readout"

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
  const s = rangePlotScene(data, width, height), { active, area, readout } = useReadout(s?.readings.length ?? 0), now = active === null ? null : s?.readings[active]
  return <div ref={box} className={cn("min-w-0", className)}>{s && <div {...area} role="group" aria-label="Use the arrow keys to read each value." className="rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"><svg role="img" aria-label={`${label}: ${data.points.map((p) => `${p.label} ${p.value}`).join(", ")}`} width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`} className="block [&_text]:pointer-events-none"><Marks marks={s.marks} />{now && <ReadingMark reading={now} cross={s.cross} />}<ReadingAreas readings={s.readings} width={s.width} /></svg>{readout(now)}</div>}</div>
}

export { RangePlot }
