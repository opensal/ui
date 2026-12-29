"use client"

import * as React from "react"

import { usePlaying, useStill } from "../lib/playing"
import { cn } from "../lib/utils"

type FooterColumn = { title: string; links: { label: string; href: string }[] }
type SiteFooterProps = { columns: FooterColumn[]; /** The small print. */ children: React.ReactNode; /** On the right of the small print, such as light and dark. */ tools?: React.ReactNode; className?: string }
/** Columns of links, and the small print. */
function SiteFooter({ columns, children, tools, className }: SiteFooterProps) {
  return (
    <footer className={cn("border-t border-border pt-14 text-base/6", className)}>
      <nav aria-label="Everything on this site" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {columns.map((c) => <div key={c.title}><h2 className="pb-1.5 font-semibold">{c.title}</h2><ul>{c.links.map((l) => <li key={l.label}><a href={l.href} className="flex min-h-9 w-fit items-center text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11">{l.label}</a></li>)}</ul></div>)}
      </nav>
      <div className="mt-11 flex flex-wrap items-center justify-between gap-4"><div className="max-w-2xl text-pretty text-muted-foreground">{children}</div>{tools}</div>
    </footer>
  )
}

const PULSE = "M0 150H360l40-22 40 22h70l34-124 52 176 40-92 28 40h110l36-20 36 20H1440"
/** A pulse that draws itself across the page once, then a dot that keeps traveling along it. */
function PulseLine({ className }: { className?: string }) {
  const box = React.useRef<SVGSVGElement>(null), line = React.useRef<SVGPathElement>(null), dot = React.useRef<SVGCircleElement>(null), time = React.useRef(0), still = useStill()
  const put = (k: number) => { const p = line.current!, q = p.getPointAtLength(p.getTotalLength() * k); dot.current!.setAttribute("cx", String(q.x)); dot.current!.setAttribute("cy", String(q.y)) }
  usePlaying(box, false, (ms) => {
    time.current += ms; const t = time.current, first = Math.min(t / 2600, 1), k = first < 0.5 ? 2 * first * first : 1 - Math.pow(-2 * first + 2, 2) / 2
    line.current!.style.strokeDasharray = first < 1 ? "1 1" : ""; line.current!.style.strokeDashoffset = first < 1 ? String(1 - k) : ""; dot.current!.style.opacity = "1"
    put(first < 1 ? k : ((t - 2600) / 5200) % 1)
  })
  return <svg ref={box} viewBox="0 0 1440 220" aria-hidden="true" className={cn("block w-full", className)}><path ref={line} d={PULSE} pathLength={1} fill="none" strokeWidth="2.500" strokeLinejoin="round" className="stroke-border-strong" /><circle ref={dot} r="6" className={cn("fill-primary opacity-0", still && "hidden")} /></svg>
}

export { PulseLine, SiteFooter, type FooterColumn, type SiteFooterProps }
