// The end of the page. A closed O slides open into the logo, its person drops in, and the name rises beside it.
// Then the person hops along the name, each letter gives way and turns bold under it, and the logo opens again to catch it.
import * as React from "react"
import { usePlaying, useStill } from "@/components/opensal/lib/playing"
import { cn } from "../registry/web/lib/utils"
import { LETTERS, type Letter } from "./wordmark-letters"

const clamp = (n: number) => Math.min(1, Math.max(0, n)), part = (t: number, from: number, length: number) => clamp((t - from) / length), near = (d: number, wide: number) => Math.exp(-((d / wide) ** 2))
const smooth = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), out = (p: number) => 1 - (1 - p) ** 4, back = (p: number) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2
/** What is left of a knock, `u` milliseconds after it. */
const fade = (u: number, length: number) => (u < 0 ? 0 : Math.exp(-u / length))

/** The two halves of the logo in a 48 by 48 box. At 0 they are a closed ring, at 1 they are the logo. */
function halves(open: number) {
  const turn = Math.PI / 4, R = 18.8, r = 9.8, slide = 5.2 * open, gap = 1.7 * open, notch = 270 - 47.23 * open
  const at = (radius: number, angle: number, side: number, dy: number) => { const a = (angle * Math.PI) / 180 + side * Math.asin(gap / radius), x = radius * Math.cos(a), y = dy + radius * Math.sin(a); return `${(24 + x * Math.cos(turn) - y * Math.sin(turn)).toFixed(2)} ${(24 + x * Math.sin(turn) + y * Math.cos(turn)).toFixed(2)}` }
  const half = (from: number, to: number, dy: number) => `M${at(R, from, 1, dy)}A${R} ${R} 0 0 1 ${at(R, to, -1, dy)}L${at(r, to, -1, dy)}A${r} ${r} 0 0 0 ${at(r, from, 1, dy)}Z`
  return half(90, notch, -slide) + half(-90, 90, slide)
}
/** A letter's outline at any weight, from 0 (thin) to 1 (heavy). */
function outline({ d, thin, heavy }: Letter, weight: number) {
  let n = 0; const next = () => (thin[n] + (heavy[n++] - thin[n - 1]) * weight).toFixed(1)
  return d.replace(/[MLQ]/g, (c) => (c === "Q" ? `Q${next()} ${next()} ${next()} ${next()}` : `${c}${next()} ${next()}`))
}

const BASE = 232, SIZE = 200 / 48, LEFT = 3, TOP = 150 - 24 * SIZE, WORD = 229, REST = 0.5
/** The person: its size, and where it lives in the logo. */
const BODY = 5.8 * SIZE, HOME = { x: LEFT + 34.61 * SIZE, y: TOP + 7.82 * SIZE }
const FIRST = 3600, LEAVES = 1500, HOP = 330, RETURN = 1050, LANDS = LEAVES + LETTERS.length * HOP, BACK = LANDS + RETURN, LOOP = BACK + 3200
const STOPS = [HOME, ...LETTERS.map((l) => ({ x: WORD + l.at + l.mid, y: BASE - l.top - BODY })), HOME]

type Scene = { mark: { x: number; open: number; size: number }; person: { x: number; y: number; wide: number; tall: number; seen: number }; letters: { rise: number; weight: number; press: number; tint: number }[] }
const atRest = (): Scene => ({ mark: { x: 0, open: 1, size: 1 }, person: { ...HOME, wide: 1, tall: 1, seen: 1 }, letters: LETTERS.map(() => ({ rise: 0, weight: REST, press: 0, tint: 0 })) })

/** The logo makes itself in the middle, then goes left and leaves the name behind it. */
function opening(t: number): Scene {
  const s = atRest(), middle = 720 - (LEFT + 24 * SIZE), fall = part(t, 1050, 420), landed = t - 1470, knock = fade(landed, 130) * Math.cos(landed / 62)
  s.mark = { x: middle * (1 - smooth(part(t, 1750, 950))), open: Math.max(0, back(part(t, 600, 620))) + 0.1 * knock, size: Math.max(0, back(part(t, 0, 560))) }
  s.person = { x: HOME.x + s.mark.x, y: HOME.y - 230 * (1 - fall ** 2), wide: 1 + 0.2 * knock, tall: 1 - 0.24 * knock, seen: clamp(fall * 5) }
  s.letters = LETTERS.map((_, i) => { const p = part(t, 1900 + (LETTERS.length - 1 - i) * 75, 900); return { rise: 260 * (1 - out(p)), weight: REST * p + 0.5 * Math.sin(Math.PI * p) * p, press: 0, tint: 0 } })
  return s
}
/** The person hops over the name and comes home. */
function hopping(t: number): Scene {
  const s = atRest(), away = t - LEAVES, home = t - BACK
  s.mark.open = (t < BACK - 420 ? 1 - smooth(part(t, LEAVES + 60, 480)) : Math.max(0, back(part(t, BACK - 420, 400)))) + 0.12 * fade(home, 150) * Math.cos(home / 62) - 0.1 * near(away, 90)
  s.letters.forEach((l, i) => { const u = away - (i + 1) * HOP; if (u < 0) return; l.press = 0.15 * fade(u, 170) * Math.cos(u / 58); l.weight = REST + 0.5 * clamp(u / 70) * fade(u - 70 < 0 ? 0 : u - 70, 520); l.tint = clamp(u / 50) * fade(Math.max(0, u - 160), 480) })
  if (away >= 0 && t < BACK) {
    const last = t >= LANDS, n = last ? LETTERS.length : Math.floor(away / HOP), p = last ? (t - LANDS) / RETURN : (away % HOP) / HOP, a = STOPS[n], b = STOPS[n + 1], high = last ? 92 : 46 + Math.abs(b.y - a.y) * 0.5
    const touch = Math.max(near(p, 0.13), near(1 - p, 0.13)), speed = 0.1 * Math.sin(2 * Math.PI * p) ** 2
    s.person = { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p - high * 4 * p * (1 - p) + BODY * 0.26 * touch, wide: 1 + 0.2 * touch - speed, tall: 1 - 0.26 * touch + speed, seen: 1 }
  } else { const k = home >= 0 ? fade(home, 130) * Math.cos(home / 62) : near(away, 90); s.person.wide = 1 + 0.2 * k; s.person.tall = 1 - 0.24 * k }
  return s
}

const place = (s: Scene) => ({
  mark: `translate(${(LEFT + s.mark.x + 24 * SIZE * (1 - s.mark.size)).toFixed(2)} ${(TOP + 24 * SIZE * (1 - s.mark.size)).toFixed(2)}) scale(${(SIZE * s.mark.size).toFixed(4)})`,
  person: `translate(${s.person.x.toFixed(2)} ${s.person.y.toFixed(2)}) scale(${s.person.wide.toFixed(3)} ${s.person.tall.toFixed(3)})`,
  letter: (i: number) => { const l = s.letters[i], { at, mid } = LETTERS[i]; return `translate(${WORD + at + mid} ${(BASE + l.rise).toFixed(2)}) scale(${(1 + l.press * 0.5).toFixed(4)} ${(1 - l.press).toFixed(4)}) translate(${-mid} 0)` },
})
const REST_SCENE = atRest(), REST_PLACE = place(REST_SCENE)

export function Wordmark({ className }: { className?: string }) {
  const box = React.useRef<SVGSVGElement>(null), time = React.useRef(0), hand = React.useRef<number | null>(null), lean = React.useRef(LETTERS.map(() => 0)), still = useStill(), id = React.useId()
  const draw = React.useCallback((s: Scene) => {
    const root = box.current; if (!root) return
    const to = place(s), mark = root.querySelector("[data-mark]")!, person = root.querySelector<SVGElement>("[data-person]")!
    mark.setAttribute("transform", to.mark); mark.setAttribute("d", halves(s.mark.open)); person.setAttribute("transform", to.person); person.style.opacity = String(s.person.seen)
    root.querySelectorAll<SVGPathElement>("[data-letter]").forEach((e, i) => {
      const { at, mid } = LETTERS[i], l = s.letters[i], want = hand.current === null ? 0 : near(hand.current - WORD - at - mid, 110); lean.current[i] += (want - lean.current[i]) * 0.14
      const over = lean.current[i], tint = Math.max(l.tint, over)
      e.setAttribute("transform", to.letter(i)); e.setAttribute("d", outline(LETTERS[i], Math.min(1, l.weight + 0.5 * over))); e.style.fill = tint > 0.004 ? `color-mix(in oklab, var(--primary) ${(tint * 100).toFixed(1)}%, var(--foreground))` : ""
    })
  }, [])
  // It is below the window when the page opens, so nobody sees it empty.
  React.useEffect(() => { if (still) lean.current.fill(0); draw(still ? atRest() : time.current < FIRST ? opening(time.current) : atRest()) }, [draw, still])
  usePlaying(box, false, (ms) => { time.current += ms; const t = time.current; draw(t < FIRST ? opening(t) : hopping((t - FIRST) % LOOP)) })
  return (
    <svg ref={box} viewBox="0 0 1440 290" role="img" aria-label="OpenSal UI" className={cn("block w-full overflow-visible", className)}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); hand.current = ((e.clientX - r.left) / r.width) * 1440 }} onPointerLeave={() => { hand.current = null }}>
      <defs><clipPath id={id}><rect x="-60" y="-60" width="1560" height="350" /></clipPath></defs>
      <rect width="1440" height="290" fill="transparent" />
      <g clipPath={`url(#${id})`}>{LETTERS.map((l, i) => <path key={i} data-letter="" className="fill-foreground" transform={REST_PLACE.letter(i)} d={outline(l, REST)} />)}</g>
      <path data-mark="" className="fill-primary" transform={REST_PLACE.mark} d={halves(1)} />
      <circle data-person="" className="fill-primary" r={BODY} transform={REST_PLACE.person} />
    </svg>
  )
}
