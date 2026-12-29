"use client"

import * as React from "react"

import { usePlaying, useStill } from "../lib/playing"
import { cn } from "../lib/utils"

type TimedTab = { id: string; label: string; /** A few words under the label. Only for `look="card"`. */ detail?: string; panel: React.ReactNode }
type TimedTabsProps = { tabs: TimedTab[]; /** Names the row for a screen reader. */ label: string; /** How long each one shows. */ seconds?: number; /** Holds it on this tab, for a pause button. */ paused?: boolean; look?: "pill" | "card"; tone?: "blue" | "violet"; className?: string; panelClassName?: string }
const MOVE = { duration: 950, easing: "cubic-bezier(.16,1,.3,1)" }
/** Tabs that move on by themselves and show how long is left. A new panel slides in from the side you are going to. */
function TimedTabs({ tabs, label, seconds = 5.2, paused = false, look = "pill", tone = "blue", className, panelClassName }: TimedTabsProps) {
  const [at, setAt] = React.useState(0), [last, setLast] = React.useState<number | null>(null), [spot, setSpot] = React.useState<{ x: number; w: number } | null>(null), [focused, setFocused] = React.useState(false)
  const id = React.useId(), still = useStill(), time = React.useRef(0), row = React.useRef<HTMLDivElement>(null), fill = React.useRef<HTMLSpanElement>(null), panels = React.useRef<HTMLDivElement>(null), names = React.useRef<(HTMLButtonElement | null)[]>([]), pill = look === "pill"
  const go = (to: number) => { if (to !== at) { time.current = 0; setLast(at); setAt(to) } }
  usePlaying(panels, paused || focused, (ms) => { time.current += ms; const k = time.current / (seconds * 1000); if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, k)})`; if (k >= 1) go((at + 1) % tabs.length) })
  React.useLayoutEffect(() => { const place = () => { const b = names.current[at]; if (b) setSpot({ x: b.offsetLeft, w: b.offsetWidth }) }; place(); const see = new ResizeObserver(place); if (row.current) see.observe(row.current); return () => see.disconnect() }, [at])
  React.useEffect(() => {
    const r = row.current, b = names.current[at]; if (r && b && r.scrollWidth > r.clientWidth) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? "auto" : "smooth" })
    if (last === null || still || !panels.current) return
    const way = at > last ? 1 : -1, [from, to] = [last, at].map((i) => panels.current!.children[i] as HTMLElement)
    from.hidden = false; from.style.zIndex = "1"; to.style.zIndex = "2"
    const out = from.animate({ transform: ["none", `translateX(${-way * 28}%) scale(.96)`], filter: ["brightness(1)", "brightness(.82)"] }, MOVE), into = to.animate({ transform: [`translateX(${way * 100}%)`, "none"] }, MOVE)
    let over = false; const done = () => { if (!over) { over = true; from.hidden = true } }
    out.onfinish = done
    return () => { done(); out.cancel(); into.cancel() }
  }, [at, last, still])
  return (
    <div className={cn("text-[15px]/5", className)}>
      <div ref={row} role="tablist" aria-label={label} onFocus={(e) => setFocused(e.target.matches(":focus-visible"))} onBlur={() => setFocused(false)} className={cn("relative flex max-w-full overflow-x-auto [scrollbar-width:none]", pill ? "mx-auto w-fit rounded-full bg-card p-1" : "gap-2")}>
        {pill && spot && <span aria-hidden="true" style={{ width: spot.w, transform: `translateX(${spot.x}px)` }} className={cn("absolute top-1 bottom-1 left-0 overflow-hidden rounded-full transition-[transform,width] duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", tone === "violet" ? "bg-violet-solid" : "bg-blue-solid")}><span ref={fill} key={at} className="absolute inset-0 origin-left scale-x-0 bg-primary-foreground/20" /></span>}
        {tabs.map((t, i) => { const on = i === at; return (
          <button key={t.id} ref={(e) => { names.current[i] = e }} type="button" role="tab" id={`${id}-${t.id}`} aria-controls={`${id}-${t.id}-panel`} aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => go(i)} onKeyDown={(e) => { const n = tabs.length, to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); go(to); names.current[to]?.focus({ preventScroll: true }) } }}
            className={cn("relative cursor-pointer font-semibold outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", pill ? cn("h-11 shrink-0 rounded-full px-4.25 whitespace-nowrap text-muted-foreground transition-colors duration-300 aria-selected:text-primary-foreground motion-reduce:transition-none", !spot && on && (tone === "violet" ? "bg-violet-solid" : "bg-blue-solid")) : "min-w-38 flex-1 rounded-card border border-transparent px-4.5 py-4 text-left aria-selected:border-border aria-selected:bg-card")}>
            {pill ? t.label : <><span className="block text-[17px]/6">{t.label}</span>{t.detail && <span className="block font-normal text-muted-foreground">{t.detail}</span>}<span aria-hidden="true" className="mt-3 block h-0.75 overflow-hidden rounded-sm bg-border">{on && <span ref={fill} className="block h-full origin-left scale-x-0 bg-primary" />}</span></>}
          </button>
        ) })}
      </div>
      <div ref={panels} className={cn("relative mt-7 grid overflow-hidden", panelClassName)}>{tabs.map((t, i) => <div key={t.id} role="tabpanel" id={`${id}-${t.id}-panel`} aria-labelledby={`${id}-${t.id}`} hidden={i !== at} className="[grid-area:1/1]">{t.panel}</div>)}</div>
    </div>
  )
}

export { TimedTabs, type TimedTab, type TimedTabsProps }
