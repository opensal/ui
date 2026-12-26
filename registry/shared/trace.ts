// Follows an SVG path: how long it is, where you are part of the way along, and the path up to there.
// Phones can't measure a path, and a line that draws itself or a dot that walks along one needs to.
type Point = readonly [number, number]

const NUMBERS = /-?\d*\.?\d+(?:e-?\d+)?/gi
const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Absolute M, L, H, V, C, S, Q, A and Z, which is all the kit draws with. */
function points(d: string, step = 120): Point[] {
  const out: Point[] = []
  let at: Point = [0, 0], start: Point = [0, 0], handle: Point | null = null
  for (const [, command, rest] of d.matchAll(/([MLHVCSQAZ])([^MLHVCSQAZ]*)/g)) {
    const n = (rest.match(NUMBERS) ?? []).map(Number)
    const curve = (draw: (t: number) => Point) => { for (let i = 1; i <= step; i++) out.push(draw(i / step)) }
    if (command === "Z") { out.push(start); at = start; continue }
    if (command === "H" || command === "V") { for (const v of n) { at = command === "H" ? [v, at[1]] : [at[0], v]; out.push(at) } handle = null; continue }
    const size = { M: 2, L: 2, C: 6, S: 4, Q: 4, A: 7 }[command as "M"]
    for (let i = 0; i + size <= n.length; i += size) {
      const p = n.slice(i, i + size), end: Point = [p[size - 2], p[size - 1]], from = at
      if (command === "M" && i === 0) { start = end; out.push(end) }
      else if (command === "M" || command === "L") out.push(end)
      else if (command === "Q") curve((t) => mix(mix(from, [p[0], p[1]], t), mix([p[0], p[1]], end, t), t))
      else if (command === "A") arc(from, p, curve)
      else {
        const a: Point = command === "C" ? [p[0], p[1]] : handle ? [2 * from[0] - handle[0], 2 * from[1] - handle[1]] : from, b: Point = command === "C" ? [p[2], p[3]] : [p[0], p[1]]
        curve((t) => { const x = mix(from, a, t), y = mix(a, b, t), z = mix(b, end, t); return mix(mix(x, y, t), mix(y, z, t), t) })
        handle = b
      }
      if (command !== "C" && command !== "S") handle = null
      at = end
    }
  }
  return out
}

function arc(from: Point, [rx, ry, turn, large, sweep, x, y]: number[], curve: (draw: (t: number) => Point) => void) {
  const phi = (turn * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi), dx = (from[0] - x) / 2, dy = (from[1] - y) / 2
  const x1 = cos * dx + sin * dy, y1 = -sin * dx + cos * dy, grow = Math.max(1, Math.hypot(x1 / rx, y1 / ry)), a = rx * grow, b = ry * grow
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (a * a * b * b - a * a * y1 * y1 - b * b * x1 * x1) / (a * a * y1 * y1 + b * b * x1 * x1)))
  const cx = (k * a * y1) / b, cy = (-k * b * x1) / a, mx = cos * cx - sin * cy + (from[0] + x) / 2, my = sin * cx + cos * cy + (from[1] + y) / 2
  const first = Math.atan2((y1 - cy) / b, (x1 - cx) / a), last = Math.atan2((-y1 - cy) / b, (-x1 - cx) / a)
  let by = last - first
  if (sweep && by < 0) by += 2 * Math.PI
  if (!sweep && by > 0) by -= 2 * Math.PI
  curve((t) => { const w = first + by * t, px = a * Math.cos(w), py = b * Math.sin(w); return [mx + cos * px - sin * py, my + sin * px + cos * py] })
}

export type Trace = {
  length: number
  /** Where you are, from 0 at the start to 1 at the end. */
  at: (part: number) => { x: number; y: number }
  /** The path from the start to there. */
  upTo: (part: number) => string
  /** The whole path as points at even distances, for something that travels along it. */
  even: (count: number) => { x: number[]; y: number[]; turn: number[] }
}

const kept = new Map<string, Trace>()

export function trace(d: string): Trace {
  const old = kept.get(d)
  if (old) return old
  const p = points(d), far = [0]
  for (let i = 1; i < p.length; i++) far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  const length = far[far.length - 1]
  const find = (part: number) => { const want = Math.min(1, Math.max(0, part)) * length; let i = 1; while (i < p.length - 1 && far[i] < want) i++; return { i, point: mix(p[i - 1], p[i], far[i] === far[i - 1] ? 0 : (want - far[i - 1]) / (far[i] - far[i - 1])) } }
  const at = (part: number) => { const [x, y] = find(part).point; return { x, y } }
  const made: Trace = {
    length, at,
    upTo: (part) => { if (part >= 1) return d; const { i, point } = find(part), n = (v: number) => Math.round(v * 100) / 100; return `M${[...p.slice(0, i), point].map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}` },
    even: (count) => {
      const all = Array.from({ length: count }, (_, i) => at(i / (count - 1)))
      // Keep turning the same way round, so a loop doesn't spin back at the end.
      const turn = all.map((_, i) => { const t = i / (count - 1), a = at(t - 0.0004), b = at(t + 0.0004); return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI })
      for (let i = 1; i < count; i++) while (Math.abs(turn[i] - turn[i - 1]) > 180) turn[i] += turn[i] < turn[i - 1] ? 360 : -360
      return { x: all.map((q) => q.x), y: all.map((q) => q.y), turn }
    },
  }
  kept.set(d, made)
  return made
}
