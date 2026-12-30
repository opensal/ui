"use client"

import * as React from "react"

import { usePlaying, useStill } from "../lib/playing"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"

type FooterColumn = { title: string; links: { label: string; href: string }[] }
type SiteFooterProps = { columns: FooterColumn[]; /** The small print. */ children: React.ReactNode; /** On the right of the small print, such as light and dark. */ tools?: React.ReactNode; className?: string }
/** Columns of links, the small print, and room for a button. Put `FooterName` under it, as wide as the page. */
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

const KEPT = "motion"
/** Holds everything that moves by itself, on every page, and remembers it on this device. For people who would rather have it calm. */
function HoldStill({ className }: { className?: string }) {
  const [still, setStill] = React.useState(false)
  React.useEffect(() => { let kept = false; try { kept = localStorage.getItem(KEPT) === "still" } catch { /* Private windows have none. */ } if (kept) setStill(true) }, [])
  React.useEffect(() => { if (still) document.documentElement.dataset.motion = "still"; else delete document.documentElement.dataset.motion; try { if (still) localStorage.setItem(KEPT, "still"); else localStorage.removeItem(KEPT) } catch { /* It just won't be remembered. */ } }, [still])
  return <Button variant="secondary" className={cn("h-11", className)} aria-pressed={still} onClick={() => setStill(!still)}>{still ? "Let it move" : "Hold everything still"}</Button>
}

const clamp = (n: number) => Math.min(1, Math.max(0, n)), part = (t: number, from: number, length: number) => clamp((t - from) / length), near = (d: number, wide: number) => Math.exp(-((d / wide) ** 2))
const smooth = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), out = (p: number) => 1 - (1 - p) ** 4, back = (p: number) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2
/** What is left of a knock, `u` milliseconds after it. */
const fade = (u: number, length: number) => (u < 0 ? 0 : Math.exp(-u / length))
/** A mark in a 48 by 48 box, and where its dot rests. `draw` gives the path: 0 is closed, 1 is as people know it. */
type FooterMark = { draw: (open: number) => string; dot: { x: number; y: number } }
/** Without a mark of your own: a ring that opens at the top right, where its dot sits. */
const RING: FooterMark = { dot: { x: 37.6, y: 10.4 }, draw: (open) => { const R = 18.8, r = 9.8, a = -Math.PI / 4, gap = 0.52 * Math.max(0, open), at = (q: number, side: number, wide: number) => `${(24 + q * Math.cos(a + side * wide)).toFixed(2)} ${(24 + q * Math.sin(a + side * wide)).toFixed(2)}`, o = Math.max(0.001, gap), i = Math.max(0.001, gap * 1.25); return `M${at(R, 1, o)}A${R} ${R} 0 1 1 ${at(R, -1, o)}L${at(r, -1, i)}A${r} ${r} 0 1 0 ${at(r, 1, i)}Z` } }
const FONT = 240, BASE = 232, SIZE = 200 / 48, LEFT = 3, TOP = 150 - 24 * SIZE, WORD = 229, REST = 0.5, BODY = 5.8 * SIZE, FIRST = 3600, LEAVES = 1500, HOP = 330, RETURN = 1050
type Glyph = { text: string; mid: number; top: number }
/** Rough widths, for the page before its script and its typeface are there. */
const guess = (name: string): Glyph[] => { let x = 0; return [...name].map((c) => { const wide = FONT * (/[ilI.,'|]/.test(c) ? 0.27 : /[mwMW]/.test(c) ? 0.85 : c === " " ? 0.25 : /[A-Z]/.test(c) ? 0.7 : 0.57), g = { text: c, mid: x + wide / 2, top: FONT * (/[a-z]/.test(c) && !/[bdfhklt]/.test(c) ? 0.52 : 0.7) }; x += wide; return g }) }
type Scene = { mark: { x: number; open: number; size: number }; dot: { x: number; y: number; wide: number; tall: number; seen: number }; letters: { rise: number; weight: number; press: number; tint: number }[] }

/**
 * Your name at the end of a page, as wide as the page. The mark makes itself and leaves the name behind it. Then its dot hops along the letters, each gives way under it, and the mark opens to catch it.
 * It follows the pointer, waits while it is out of sight, and stands still for anyone who asked for less motion.
 */
function FooterName({ name, mark = RING, className }: { name: string; mark?: FooterMark; className?: string }) {
  const box = React.useRef<SVGSVGElement>(null), time = React.useRef(0), hand = React.useRef<number | null>(null), still = useStill(), id = React.useId(), [measured, setMeasured] = React.useState<{ name: string; glyphs: Glyph[]; wide: number } | null>(null)
  const { glyphs, wide } = React.useMemo(() => { if (measured?.name === name) return measured; const g = guess(name); return { glyphs: g, wide: (g[g.length - 1]?.mid ?? 0) + FONT * 0.3 } }, [measured, name])
  const letters = glyphs.filter((g) => g.text !== " "), full = WORD + wide, scale = Math.min(1.1, 1440 / full), home = { x: LEFT + mark.dot.x * SIZE, y: TOP + mark.dot.y * SIZE }, lean = React.useRef<number[]>([])
  const rest = (): Scene => ({ mark: { x: 0, open: 1, size: 1 }, dot: { ...home, wide: 1, tall: 1, seen: 1 }, letters: letters.map(() => ({ rise: 0, weight: REST, press: 0, tint: 0 })) })
  /** The mark makes itself in the middle, then goes left and leaves the name behind it. */
  const opening = (t: number): Scene => {
    const s = rest(), middle = full / 2 - (LEFT + 24 * SIZE), fall = part(t, 1050, 420), landed = t - 1470, knock = fade(landed, 130) * Math.cos(landed / 62)
    s.mark = { x: middle * (1 - smooth(part(t, 1750, 950))), open: Math.max(0, back(part(t, 600, 620))) + 0.1 * knock, size: Math.max(0, back(part(t, 0, 560))) }
    s.dot = { x: home.x + s.mark.x, y: home.y - 230 * (1 - fall ** 2), wide: 1 + 0.2 * knock, tall: 1 - 0.24 * knock, seen: clamp(fall * 5) }
    s.letters = letters.map((_, i) => { const p = part(t, 1900 + ((letters.length - 1 - i) * 600) / Math.max(1, letters.length), 900); return { rise: 260 * (1 - out(p)), weight: REST * p + 0.5 * Math.sin(Math.PI * p) * p, press: 0, tint: 0 } })
    return s
  }
  /** The dot hops over the name and comes home. */
  const hopping = (all: number): Scene => {
    const lands = LEAVES + letters.length * HOP, caught = lands + RETURN, t = all % (caught + 3200), s = rest(), away = t - LEAVES, after = t - caught, stops = [home, ...letters.map((l) => ({ x: WORD + l.mid, y: BASE - l.top - BODY })), home]
    s.mark.open = (t < caught - 420 ? 1 - smooth(part(t, LEAVES + 60, 480)) : Math.max(0, back(part(t, caught - 420, 400)))) + 0.12 * fade(after, 150) * Math.cos(after / 62) - 0.1 * near(away, 90)
    s.letters.forEach((l, i) => { const u = away - (i + 1) * HOP; if (u < 0) return; l.press = 0.15 * fade(u, 170) * Math.cos(u / 58); l.weight = REST + 0.5 * clamp(u / 70) * fade(Math.max(0, u - 70), 520); l.tint = clamp(u / 50) * fade(Math.max(0, u - 160), 480) })
    if (away >= 0 && t < caught) {
      const last = t >= lands, n = last ? letters.length : Math.floor(away / HOP), p = last ? (t - lands) / RETURN : (away % HOP) / HOP, a = stops[n], b = stops[n + 1], high = last ? 92 : 46 + Math.abs(b.y - a.y) * 0.5, touch = Math.max(near(p, 0.13), near(1 - p, 0.13)), speed = 0.1 * Math.sin(2 * Math.PI * p) ** 2
      s.dot = { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p - high * 4 * p * (1 - p) + BODY * 0.26 * touch, wide: 1 + 0.2 * touch - speed, tall: 1 - 0.26 * touch + speed, seen: 1 }
    } else { const k = after >= 0 ? fade(after, 130) * Math.cos(after / 62) : near(away, 90); s.dot.wide = 1 + 0.2 * k; s.dot.tall = 1 - 0.24 * k }
    return s
  }
  const place = (s: Scene) => ({ mark: `translate(${(LEFT + s.mark.x + 24 * SIZE * (1 - s.mark.size)).toFixed(2)} ${(TOP + 24 * SIZE * (1 - s.mark.size)).toFixed(2)}) scale(${(SIZE * s.mark.size).toFixed(4)})`, dot: `translate(${s.dot.x.toFixed(2)} ${s.dot.y.toFixed(2)}) scale(${s.dot.wide.toFixed(3)} ${s.dot.tall.toFixed(3)})`, letter: (i: number) => { const l = s.letters[i]; return `translate(${(WORD + letters[i].mid).toFixed(2)} ${(BASE + l.rise).toFixed(2)}) scale(${(1 + l.press * 0.5).toFixed(4)} ${(1 - l.press).toFixed(4)})` } })
  const draw = (s: Scene) => {
    const root = box.current; if (!root) return
    const to = place(s), m = root.querySelector("[data-mark]")!, dot = root.querySelector<SVGElement>("[data-dot]")!
    m.setAttribute("transform", to.mark); m.setAttribute("d", mark.draw(s.mark.open)); dot.setAttribute("transform", to.dot); dot.style.opacity = String(s.dot.seen)
    root.querySelectorAll<SVGTextElement>("[data-letter]").forEach((e, i) => {
      const l = s.letters[i]; if (!l) return
      const want = hand.current === null ? 0 : near(hand.current / scale - WORD - letters[i].mid, 110), over = (lean.current[i] ?? 0) + (want - (lean.current[i] ?? 0)) * 0.14, tint = Math.max(l.tint, over); lean.current[i] = over
      e.setAttribute("transform", to.letter(i)); e.style.fontWeight = String(Math.round(300 + 600 * Math.min(1, l.weight + 0.5 * over))); e.style.fill = tint > 0.004 ? `color-mix(in oklab, var(--primary) ${(tint * 100).toFixed(1)}%, var(--foreground))` : ""
    })
  }
  // The real widths, once the typeface is there.
  React.useEffect(() => {
    let live = true
    const measure = () => { const pen = document.createElement("canvas").getContext("2d"), root = box.current; if (!live || !pen || !root) return; pen.font = `600 ${FONT}px ${getComputedStyle(root).fontFamily}`; const g = [...name].map((text, i) => { const to = pen.measureText([...name].slice(0, i + 1).join("")).width, own = pen.measureText(text); return { text, mid: to - own.width / 2, top: own.actualBoundingBoxAscent } }); setMeasured({ name, glyphs: g, wide: pen.measureText(name).width }) }
    void document.fonts.load(`600 24px ${getComputedStyle(document.body).fontFamily}`).then(measure, measure); return () => { live = false }
  }, [name])
  // It is below the window when the page opens, so nobody sees it empty.
  const now = () => (still ? rest() : time.current < FIRST ? opening(time.current) : hopping(time.current - FIRST)), latest = React.useRef(now), pen = React.useRef(draw); React.useEffect(() => { latest.current = now; pen.current = draw })
  React.useEffect(() => { if (still) lean.current = []; pen.current(latest.current()) }, [still, measured, name])
  usePlaying(box, false, (ms) => { time.current += ms; draw(now()) })
  const at = place(rest())
  return (
    <svg ref={box} viewBox={`0 0 1440 ${Math.round(290 * scale)}`} role="img" aria-label={name} className={cn("block w-full overflow-visible font-sans", className)}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); hand.current = ((e.clientX - r.left) / r.width) * 1440 }} onPointerLeave={() => { hand.current = null }}>
      <defs><clipPath id={id}><rect x="-60" y="-60" width={full + 120} height="350" /></clipPath></defs>
      <rect width="1440" height={Math.round(290 * scale)} fill="transparent" />
      <g transform={`scale(${scale.toFixed(4)})`}><g clipPath={`url(#${id})`} fontSize={FONT} textAnchor="middle" aria-hidden="true">{letters.map((l, i) => <text key={`${i}${l.text}`} data-letter="" className="fill-foreground select-none" style={{ fontWeight: 600 }} transform={at.letter(i)}>{l.text}</text>)}</g>
        <path data-mark="" className="fill-primary" transform={at.mark} d={mark.draw(1)} /><circle data-dot="" className="fill-primary" r={BODY} transform={at.dot} /></g>
    </svg>
  )
}

export { FooterName, HoldStill, PulseLine, SiteFooter, type FooterColumn, type FooterMark, type SiteFooterProps }
