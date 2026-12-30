"use client"

import * as React from "react"

import { ArrowRightIcon } from "../../shared/icons"
import { usePlaying } from "../lib/playing"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

const TONES = { blue: "bg-blue-surface", violet: "bg-violet-surface", green: "bg-green-surface", amber: "bg-amber-surface", teal: "bg-teal-surface", rose: "bg-rose-surface" }
type OpeningCard = { id: string; title: string; /** A sentence that shows while it is open. */ detail: string; link?: { label: string; href: string }; tone: keyof typeof TONES; /** Drawn 606 wide and 446 tall. It shrinks to fit, and gets whether the card is open. */ picture: React.ReactNode | ((open: boolean) => React.ReactNode) }
type OpeningCardsProps = { cards: OpeningCard[]; /** How long each stays open. */ seconds?: number; /** Holds it on the open card, for a pause button. */ paused?: boolean; className?: string }
/** A row of cards where one is open and the others wait. It moves on by itself, and stops for a pointer, the keyboard or a pause. */
function OpeningCards({ cards, seconds = 6.5, paused = false, className }: OpeningCardsProps) {
  const [at, setAt] = React.useState(0), [busy, setBusy] = React.useState(false), [scale, setScale] = React.useState(1), box = React.useRef<HTMLDivElement>(null), bar = React.useRef<HTMLSpanElement>(null), time = React.useRef(0)
  const open = (i: number) => { if (i !== at) { time.current = 0; setAt(i) } }
  React.useEffect(() => { const see = new ResizeObserver(([e]) => { const w = e.contentRect.width; setScale(Math.min(1, (w < 700 ? w : ((w - 12 * (cards.length - 1)) * 3.4) / (cards.length + 2.4)) / 606)) }); see.observe(box.current!); return () => see.disconnect() }, [cards.length])
  usePlaying(box, paused || busy, (ms) => { time.current += ms; const k = time.current / (seconds * 1000); if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, k)})`; if (k >= 1) { time.current = 0; setAt((n) => (n + 1) % cards.length) } })
  return (
    <div ref={box} style={{ "--fit": scale } as React.CSSProperties} className={cn("@container text-base/6", className)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setBusy(true) }} onPointerLeave={() => setBusy(false)} onFocus={(e) => { if (e.target.matches(":focus-visible")) setBusy(true) }} onBlur={() => setBusy(false)}>
      <div className="flex flex-col gap-6 @min-[700px]:flex-row @min-[700px]:gap-3">
        {cards.map((c, i) => { const on = i === at; return (
          <div key={c.id} data-open={on || undefined} style={{ flexGrow: on ? 3.4 : 1 }} className="min-w-0 basis-0 transition-[flex-grow] duration-900 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none @max-[700px]:flex-none">
            <div aria-hidden="true" onClick={() => open(i)} className={cn("relative cursor-pointer overflow-hidden rounded-3xl transition-[height] duration-900 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none @min-[700px]:h-[max(290px,calc(470px*var(--fit)))]", on ? "h-[calc(446px*var(--fit))]" : "h-30", TONES[c.tone])}><div className="absolute top-0 left-0 h-150 w-151.5 origin-top-left scale-(--fit)">{typeof c.picture === "function" ? c.picture(on) : c.picture}</div></div>
            <div aria-hidden="true" className="mt-4 h-0.75 overflow-hidden rounded-sm bg-border">{on && <span ref={bar} className="block h-full origin-left scale-x-0 bg-primary" />}</div>
            <h3 className="mt-1 text-[17px]/6 font-semibold whitespace-nowrap"><button type="button" aria-expanded={on} onClick={() => open(i)} className="min-h-11 cursor-pointer rounded-sm text-left outline-none focus-visible:outline-2 focus-visible:outline-ring">{c.title}</button></h3>
            <div inert={!on} className={cn("grid transition-[grid-template-rows,opacity] duration-600 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}><div className="overflow-hidden"><div className="w-[min(480px,calc(100vw-40px))] max-w-[calc(606px*var(--fit))]"><p className="text-muted-foreground">{c.detail}</p>{c.link && <a href={c.link.href} className="group/go inline-flex min-h-11 items-center gap-1.5 font-semibold outline-none focus-visible:outline-2 focus-visible:outline-ring">{c.link.label}<Icon icon={ArrowRightIcon} className="transition-transform group-hover/go:translate-x-1 motion-reduce:transition-none" /></a>}</div></div></div>
          </div>
        ) })}
      </div>
    </div>
  )
}

export { OpeningCards, type OpeningCard, type OpeningCardsProps }
