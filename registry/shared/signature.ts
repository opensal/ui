// A signature: drawn, or typed in a handwriting style. It is kept as shapes and words, never as a picture of the screen.
/** The size a signature is drawn at. Show it in a box of the same shape. */
export const SIGN_WIDTH = 600, SIGN_HEIGHT = 220

export type SignatureInk = "black" | "blue"
export type Signature =
  | { kind: "drawn"; /** One outline for each stroke, as an SVG path to fill. */ strokes: string[]; ink: SignatureInk }
  | { kind: "typed"; name: string; /** The id of a style in HANDS. */ hand: string; ink: SignatureInk }
/** A signature somebody put on something. Your server fills in `at`, never the browser. */
export type SignedMark = { signer: string; signature: Signature; at: string }

/** Handwriting to choose from when somebody types their name. `size` makes them look equally large. */
export const HANDS = [
  { id: "marker", family: "'Caveat'", size: 40 },
  { id: "flowing", family: "'Dancing Script'", size: 36 },
  { id: "formal", family: "'Great Vibes'", size: 40 },
  { id: "pen", family: "'Homemade Apple'", size: 25 },
  { id: "light", family: "'Sacramento'", size: 42 },
  { id: "tall", family: "'Mrs Saint Delafield'", size: 46 },
] as const
export const handOf = (id: string) => HANDS.find((h) => h.id === id) ?? HANDS[0]

export type InkPoint = readonly [x: number, y: number]
const f = (n: number) => n.toFixed(1)
/** Turns the points of one stroke into an outline that is thinner where the hand was faster, as ink is. */
export function strokeOutline(points: readonly InkPoint[]): string {
  if (!points.length) return ""
  if (points.length < 2) { const [x, y] = points[0]; return `M${f(x - 3)} ${f(y)}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z` }
  const last = points.length - 1, left: InkPoint[] = [], right: InkPoint[] = []
  let wide = 3.4
  points.forEach(([x, y], i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(last, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], far = Math.hypot(dx, dy) || 1
    wide += (Math.max(1.5, Math.min(4.2, 4.6 - (far / 2) * 0.17)) - wide) * 0.35
    const w = wide * Math.min(1, 0.45 + i * 0.14, 0.35 + (last - i) * 0.14), nx = (-dy / far) * w, ny = (dx / far) * w
    left.push([x + nx, y + ny]); right.push([x - nx, y - ny])
  })
  const curve = (p: InkPoint[]) => p.slice(1).map((q, i) => `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + q[0]) / 2)} ${f((p[i][1] + q[1]) / 2)}`).join("") + `L${f(p[p.length - 1][0])} ${f(p[p.length - 1][1])}`
  right.reverse()
  return `M${f(left[0][0])} ${f(left[0][1])}${curve(left)}L${f(right[0][0])} ${f(right[0][1])}${curve(right)}Z`
}
/** Puts a point of the page into the pad's units. */
export const toPad = (x: number, y: number, width: number, height: number): InkPoint => [Math.round((x / (width || 1)) * SIGN_WIDTH * 10) / 10, Math.round((y / (height || 1)) * SIGN_HEIGHT * 10) / 10]

/** The typed name has to be the name on the paper. Spaces and capitals don't matter. */
export const sameName = (a: string, b: string) => { const plain = (s: string) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase(); return plain(a) !== "" && plain(a) === plain(b) }
const PATH = /^M[\d\s.,MLQaZ-]{1,60000}$/
/** For your server: true only for a signature this component could have made. Anything else could draw something it shouldn't. */
export function isSignature(value: unknown): value is Signature {
  const s = value as Signature | null
  if (typeof s !== "object" || !s || (s.ink !== "black" && s.ink !== "blue")) return false
  if (s.kind === "drawn") return Array.isArray(s.strokes) && s.strokes.length > 0 && s.strokes.length <= 200 && s.strokes.every((d) => typeof d === "string" && PATH.test(d))
  return s.kind === "typed" && typeof s.name === "string" && s.name.trim() !== "" && s.name.length <= 120 && HANDS.some((h) => h.id === s.hand)
}
