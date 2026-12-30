// A video visit. The screens draw it; your app connects the video and keeps the data.
import type { StatusKind } from "../status"
import type { Picture } from "../art/picture"
import type { Hue } from "./hue"

export type CallMedia = { microphone: boolean; camera: boolean; captions: boolean }
/** "12:34". */
export const callTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`

export type CallPerson<V = unknown> = {
  id: string
  /** What to call them on the screen, such as "Maya". */
  name: string
  fullName?: string
  role?: string
  initials?: string
  hue?: Hue
  /** Their picture from your video service. Without it, `drawing` stands in. */
  video?: V
  drawing?: Picture
  muted?: boolean
}
/** Something the software heard. It only joins the note when a person adds it. */
export type HeardLine = { id: string; text: string; added?: boolean }
export type NotePart = { id: string; label: string; text: string }
export type CallMessage = { id: string; mine?: boolean; text?: string; file?: string }
export type CallFact = { id: string; label: string; value: string; unit?: string; status?: { kind: StatusKind; label?: string }; trend?: number[]; /** When each value was taken: "Mon". With them, each one can be read. */ trendLabels?: string[] }

/** What the people in a visit look at together. */
export type BoardReadings = {
  points: { label: string; value: number; /** Drawn stronger, for today. */ now?: boolean }[]
  /** The ends of the scale and where to put a number on it. */
  from: number
  to: number
  ticks: number[]
  /** Where you want the readings to be. */
  goal?: { label: string; from: number; to: number }
}
export type InkColor = "rose" | "blue" | "green"
/** A line on the board. Its points are thousandths of the chart, so a circle lands on the same reading on every screen. */
export type BoardStroke = { id: string; by: string; color: InkColor; path: string; wide?: boolean }
export type BoardWords = { id: string; by: string; color: InkColor; at: readonly [number, number]; text: string }
export type BoardPointer = { name: string; color: InkColor; /** Thousandths of the chart, like the ink. */ at: readonly [number, number] }
export const INK_NAMES: Record<InkColor, string> = { rose: "Pink pen", blue: "Blue pen", green: "Green pen" }

const LEFT = 90, RIGHT = 80, ABOVE = 80, BELOW = 70
/** Where the chart sits on a board of this size, and how to move ink on and off it. */
export function boardFigure({ points, from, to, ticks, goal }: BoardReadings, width: number, height: number) {
  const wide = width - LEFT - RIGHT, tall = height - ABOVE - BELOW, y = (v: number) => height - BELOW - ((v - from) / (to - from || 1)) * tall
  return {
    points: points.map((p, i) => ({ ...p, x: LEFT + (points.length > 1 ? (i * wide) / (points.length - 1) : wide / 2), y: y(p.value) })), ticks: ticks.map((v) => ({ value: v, y: y(v) + 5 })), labelsAt: height - 34,
    goal: goal && { label: goal.label, x: 60, width: width - 90, y: y(goal.to), height: y(goal.from) - y(goal.to), labelAt: y(goal.from) - 13.5 },
    /** Turns a point of the page into thousandths of the chart. The board is drawn as large as it fits. */
    toBoard: (px: number, py: number, w: number, h: number) => { const k = Math.min(w / width, h / height) || 1; return `${Math.round((((px - (w - width * k) / 2) / k - LEFT) / wide) * 1000)} ${Math.round((((py - (h - height * k) / 2) / k - ABOVE) / tall) * 1000)}` },
    /** The other way: where a point of the chart is, in pixels from the corner. */
    fromBoard: ([u, v]: readonly [number, number], w: number, h: number) => { const k = Math.min(w / width, h / height) || 1; return { left: (w - width * k) / 2 + (LEFT + (u * wide) / 1000) * k, top: (h - height * k) / 2 + (ABOVE + (v * tall) / 1000) * k } },
    place: (path: string) => path.replace(/(-?[\d.]+)[ ,](-?[\d.]+)/g, (_, u: string, v: string) => `${Math.round((LEFT + (Number(u) * wide) / 1000) * 10) / 10} ${Math.round((ABOVE + (Number(v) * tall) / 1000) * 10) / 10}`),
  }
}
/** Something both sides agreed. It is sent only if a person ticks it. */
export type Agreement = { id: string; text: string; detail?: string; on: boolean }
export const toSend = (all: Agreement[]) => { const n = all.filter((a) => a.on).length; return `${n} ${n === 1 ? "thing" : "things"} to send` }
