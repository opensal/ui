"use client"

import * as React from "react"

import { ChevronLeftIcon, ChevronRightIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"

/** A few cards, one at a time. It never moves on its own. */
function Carousel({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  const slides = React.Children.toArray(children), [at, setAt] = React.useState(0), start = React.useRef<number | null>(null)
  const go = (to: number) => setAt(Math.max(0, Math.min(slides.length - 1, to)))
  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className={cn("text-sm", className)}>
      <div className="touch-pan-y overflow-hidden rounded-[10px]" onPointerDown={(e) => { start.current = e.clientX }} onPointerUp={(e) => { const by = start.current === null ? 0 : e.clientX - start.current; start.current = null; if (Math.abs(by) > 40) go(at + (by < 0 ? 1 : -1)) }}>
        <div className="flex transition-transform duration-280 ease-out motion-reduce:transition-none" style={{ transform: `translateX(${-at * 100}%)` }}>
          {slides.map((slide, i) => <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} inert={i !== at} className="w-full shrink-0">{slide}</div>)}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span aria-live="polite" className="text-muted-foreground"><span className="text-foreground tabular-nums">{at + 1}</span> of <span className="tabular-nums">{slides.length}</span></span>
        <span className="flex gap-2">
          <Button variant="secondary" size="icon" aria-label="Previous card" disabled={at === 0} onClick={() => go(at - 1)}><Icon icon={ChevronLeftIcon} /></Button>
          <Button variant="secondary" size="icon" aria-label="Next card" disabled={at === slides.length - 1} onClick={() => go(at + 1)}><Icon icon={ChevronRightIcon} /></Button>
        </span>
      </div>
    </div>
  )
}

export { Carousel }
