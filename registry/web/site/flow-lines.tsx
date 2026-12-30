"use client"

import * as React from "react"

import type { IconShape } from "../../shared/icons"
import { usePlaying, useStill } from "../lib/playing"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

type FlowEnd = { label: string; icon?: IconShape; /** A logo or another picture, instead of an icon. */ mark?: React.ReactNode }
type FlowLinesProps = { /** A mark for where it starts. */ from: React.ReactNode; /** What it passes through. */ through: { label: string; detail?: string; mark?: React.ReactNode }; /** Where it goes: two to six. */ to: FlowEnd[]; /** Holds the dots still, for a pause button. */ paused?: boolean; /** Says the same thing in words, for a screen reader. */ label: string; className?: string }
const LOOP = 4600, ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), part = (t: number, from: number, long: number) => ease(Math.min(1, Math.max(0, (t - from) / long)))
/** What connects to what. A dot travels along each line. */
function FlowLines({ from, through, to, paused = false, label, className }: FlowLinesProps) {
  const box = React.useRef<HTMLDivElement>(null), time = React.useRef(0), still = useStill(), [width, setWidth] = React.useState(0), tall = width > 0 && width < 680
  React.useEffect(() => { const see = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width))); see.observe(box.current!); return () => see.disconnect() }, [])
  // The first one is the biggest, and gets smaller with the room, so it never fills a phone.
  const W = width || 1000, big = tall ? 84 : W < 900 ? 104 : 132, step = 86, end = tall ? (W - 12) / 2 : Math.min(220, W * 0.3), mid = tall ? W / 2 : Math.max(280, W * 0.47), high = to.length * step + 54, center = tall ? 0 : high / 2
  const spot = (i: number) => (tall ? { left: (i % 2) * (end + 12), top: big + 212 + Math.floor(i / 2) * 74 } : { left: W - end, top: 27 + i * step })
  const first = tall ? `M${mid} ${big}V${big + 58}` : `M${big} ${center}H${mid - 90}`
  const line = (i: number) => { const s = spot(i); if (!tall) { const a = mid + 90, g = s.left - a, y = s.top + 29; return `M${a} ${center}C${a + g * 0.55} ${center} ${a + g * 0.4} ${y} ${s.left} ${y}` } const x = s.left + end / 2; return i < 2 ? `M${mid} ${big + 136}C${mid} ${big + 184} ${x} ${big + 168} ${x} ${big + 212}` : `M${mid} ${big + 136}V${s.top + 29}H${i % 2 ? mid + 6 : mid - 6}` }
  const draw = React.useCallback((t: number | null) => {
    const root = box.current; if (!root) return
    const paths = [...root.querySelectorAll<SVGPathElement>("path[data-way]")], dots = root.querySelectorAll<SVGCircleElement>("circle"), ends = root.querySelectorAll<HTMLElement>("[data-end]")
    paths.forEach((p, i) => { const from = i ? 1120 + i * 130 : 0, k = t === null ? 0.5 : part(t, from, i ? 1200 : 1000), q = p.getPointAtLength(p.getTotalLength() * k); dots[i].setAttribute("cx", String(q.x)); dots[i].setAttribute("cy", String(q.y)); dots[i].style.opacity = t === null || (k > 0 && k < 1) ? "1" : "0"; if (i) ends[i - 1].toggleAttribute("data-hit", t !== null && t > from + 1150 && t < from + 2100) })
    root.querySelector("[data-middle]")!.toggleAttribute("data-hit", t !== null && t > 950 && t < 1700)
  }, [])
  React.useEffect(() => { draw(still ? null : time.current) }, [draw, still, width, to.length])
  usePlaying(box, paused, (ms) => { time.current = (time.current + ms) % LOOP; draw(time.current) })
  const node = "absolute border border-border bg-card transition-colors duration-300 data-hit:border-primary data-hit:bg-accent motion-reduce:transition-none"
  return (
    <div ref={box} role="img" aria-label={label} style={{ height: tall ? big + 212 + Math.ceil(to.length / 2) * 74 + 4 : high }} className={cn("relative w-full text-base/6 text-foreground", !width && "invisible overflow-hidden", className)}>
      <svg aria-hidden="true" className="absolute inset-0 size-full"><g className="stroke-border-strong" fill="none" strokeWidth="2"><path data-way="" d={first} />{to.map((e, i) => <path key={e.label} data-way="" d={line(i)} />)}</g>{[first, ...to].map((_, i) => <circle key={i} r="5" className="fill-primary" />)}</svg>
      <div className="absolute flex size-33 origin-top-left items-center justify-center rounded-[38px] bg-blue-surface" style={{ scale: String(big / 132), ...(tall ? { left: mid - big / 2, top: 0 } : { left: 0, top: center - big / 2 }) }}>{from}</div>
      <div data-middle="" className={cn(node, "flex min-h-19.5 w-45 flex-col justify-center rounded-3xl px-4 py-3.5 text-center")} style={tall ? { left: mid - 90, top: big + 58 } : { left: mid - 90, top: center - 39 }}><b className="flex items-center justify-center gap-2 text-[17px]/6 font-semibold">{through.mark}{through.label}</b>{through.detail && <span className="text-muted-foreground">{through.detail}</span>}</div>
      {to.map((e, i) => <div key={e.label} data-end="" className={cn(node, "flex h-14.5 items-center gap-3 rounded-full px-5 font-semibold whitespace-nowrap", tall && "gap-2.5 px-4 text-[15px]")} style={{ width: end, ...spot(i) }}>{e.mark ?? (e.icon && <Icon icon={e.icon} size={20} className="text-accent-foreground" />)}{e.label}</div>)}
    </div>
  )
}

export { FlowLines, type FlowEnd, type FlowLinesProps }
