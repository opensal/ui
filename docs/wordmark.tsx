// The end of the page: a heartbeat runs in along a line, writes "OpenSal UI" as it passes, and then keeps beating through the word.
import * as React from "react"
import { usePlaying, useStill } from "@/components/opensal/lib/playing"
import { cn } from "../registry/web/lib/utils"

/** One stroke for each letter, standing on the line at 200. `at` is its left edge and `wide` its width. */
const LETTERS: { d: string; at: number; wide: number }[] = [
  { at: 213, wide: 140, d: "M283 200a70 70 0 1 1 .1 0" },
  { at: 389, wide: 90, d: "M389 250V112M389 155a45 45 0 1 1 90 0a45 45 0 1 1 -90 0" },
  { at: 509, wide: 90, d: "M509 155H599a45 45 0 1 0 -13.200 31.800" },
  { at: 633, wide: 76, d: "M633 200V112M633 149a38 38 0 0 1 76 0V200" },
  { at: 743, wide: 94, d: "M831 85C821 67 805 60 790 60C762 60 748 76 748 94C748 118 770 124 791 129C817 135 837 142 837 165C837 188 817 200 791 200C767 200 751 190 743 172" },
  { at: 867, wide: 90, d: "M957 155a45 45 0 1 1 -90 0a45 45 0 1 1 90 0M957 112V200" },
  { at: 993, wide: 14, d: "M993 56V200" },
  { at: 1077, wide: 108, d: "M1077 60V146a54 54 0 0 0 108 0V60" },
  { at: 1227, wide: 14, d: "M1227 60V200" },
]
const near = (d: number, wide: number) => Math.exp(-((d / wide) ** 2)), FLAT = "M0 200H1440", FIRST = 4200, LOOP = 6200
/** The shape of one heartbeat, in pixels above the line. */
const beat = (u: number) => 11 * near(u + 58, 15) - 14 * near(u + 15, 6) + 104 * near(u, 8) - 34 * near(u - 16, 7) + 20 * near(u - 64, 19)
function wave(x: number, from = 0, to = 1440) {
  const a = Math.max(from, x - 120), b = Math.min(to, x + 120); if (a >= b) return `M${from} 200H${to}`
  let d = `M${from} 200H${a.toFixed(1)}`; for (let i = a; i <= b; i += 3) d += `L${i.toFixed(1)} ${(200 - beat(i - x)).toFixed(1)}`; return `${d}L${b.toFixed(1)} 200H${to}`
}

export function Wordmark({ className }: { className?: string }) {
  const box = React.useRef<SVGSVGElement>(null), time = React.useRef(0), hand = React.useRef<number | null>(null), lift = React.useRef(LETTERS.map(() => 0)), still = useStill(), id = React.useId()
  const draw = React.useCallback((x: number, writing: boolean) => {
    const root = box.current; if (!root) return
    const [line, glow] = root.querySelectorAll<SVGPathElement>("[data-line]"), shade = root.querySelector("linearGradient")!
    // While it writes, the line itself only reaches as far as the beat.
    line.setAttribute("d", writing ? wave(x, 0, Math.min(1440, Math.max(0, x + 120))) : wave(x)); glow.setAttribute("d", wave(x, Math.max(0, x - 260), Math.max(0, Math.min(1440, x + 90)))); shade.setAttribute("x1", String(x - 260)); shade.setAttribute("x2", String(x + 60))
    root.querySelectorAll<SVGGElement>("[data-letter]").forEach((g, i) => {
      const { at, wide } = LETTERS[i], mid = at + wide / 2, [ink, light] = g.children as unknown as SVGPathElement[], done = writing ? Math.min(1, Math.max(0, (x - at + 24) / (wide + 70))) : 1, hit = near(x - mid, 74), over = hand.current === null ? 0 : near(hand.current - mid, 90)
      // It rises at once and settles slowly, like something with weight.
      const want = 26 * hit + 16 * over, now = lift.current[i]; lift.current[i] = now + (want - now) * (want > now ? 0.45 : 0.1)
      ink.style.strokeDasharray = done < 1 ? `${done} 2` : ""; ink.style.opacity = done ? "1" : "0"; light.style.strokeDasharray = done < 1 ? `${done} 2` : ""; light.style.opacity = done ? String(Math.min(1, Math.max(writing ? near(Math.max(0, x - at - wide), 150) : 0, hit, over * 0.9))) : "0"
      g.setAttribute("transform", `translate(0 ${(-lift.current[i]).toFixed(2)})`)
    })
  }, [])
  // It is below the window when the page opens, so nobody sees it empty.
  React.useEffect(() => {
    if (!still) { draw(-200, true); return }
    const root = box.current!; root.querySelectorAll<SVGElement>("[data-letter], [data-letter] > *").forEach((e) => { e.removeAttribute("style"); e.removeAttribute("transform") }); root.querySelectorAll("[data-line]").forEach((l, i) => l.setAttribute("d", i ? "" : wave(106)))
  }, [draw, still])
  usePlaying(box, false, (ms) => { time.current += ms; const t = time.current, writing = t < FIRST; draw(writing ? -140 + (t / FIRST) * 1720 : -140 + (((t - FIRST) % LOOP) / LOOP) * 2100, writing) })
  return (
    <svg ref={box} viewBox="0 0 1440 290" role="img" aria-label="OpenSal UI" fill="none" strokeLinecap="round" strokeLinejoin="round" className={cn("block w-full overflow-visible max-sm:-ml-[12%] max-sm:w-[124%]", className)}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); hand.current = ((e.clientX - r.left) / r.width) * 1440 }} onPointerLeave={() => { hand.current = null }}>
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" x2="320" y1="0" y2="0"><stop offset="0" stopOpacity="0" style={{ stopColor: "var(--primary)" }} /><stop offset="1" style={{ stopColor: "var(--primary)" }} /></linearGradient></defs>
      <rect width="1440" height="290" fill="transparent" />
      <path data-line="" d={FLAT} className="stroke-border-strong" strokeWidth="3" />
      <path data-line="" d="" stroke={`url(#${id}g)`} strokeWidth="4" />
      {LETTERS.map((l) => <g key={l.at} data-letter="">
        <path d={l.d} pathLength={1} className="stroke-foreground" strokeWidth="15" />
        <path d={l.d} pathLength={1} className="stroke-primary opacity-0" strokeWidth="15" />
      </g>)}
    </svg>
  )
}
