// What the pieces for patients share: times by the part of the day, places on a body, the arc of a result, and a path.
import { CloudyIcon, HeartPulseIcon } from "./app-icons"
import { CapsuleIcon, MoonIcon, SunIcon, type IconShape } from "./icons"
import type * as React from "react"
import type { Hue } from "./main/hue"
import { sameName } from "./main/sign"

/** "09:40", as your server says it, in the clinic's own time. */
export type ClockTime = string
export type PartOfDay = "morning" | "afternoon" | "evening"
export const PARTS: Record<PartOfDay, { label: string; icon: IconShape }> = { morning: { label: "Morning", icon: SunIcon }, afternoon: { label: "Afternoon", icon: CloudyIcon }, evening: { label: "Evening", icon: MoonIcon } }
export const partOf = (t: ClockTime): PartOfDay => { const h = Number(t.slice(0, 2)); return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening" }
/** Free times under morning, afternoon and evening. A part with no time is left out. */
export const byPart = (times: readonly ClockTime[]) => (Object.keys(PARTS) as PartOfDay[]).map((part) => ({ part, ...PARTS[part], times: times.filter((t) => partOf(t) === part).sort() })).filter((p) => p.times.length)

export interface PathStep { id: string; label: string; /** "5 minutes", "Wed, 9:40 AM" */ detail?: string; icon: IconShape; state: "done" | "now" | "later"; onPress?: () => unknown }
export const STEP_WORDS = { done: "done", now: "next", later: "later" } as const

/** Where something is on the drawing of a body, in its own units, and the side its label sits on. */
export const BODY_SPOTS = { heart: { x: 138, y: 128, side: "left" }, arm: { x: 196, y: 158, side: "right" }, blood: { x: 66, y: 228, side: "left" }, stomach: { x: 130, y: 250, side: "right" }, skin: { x: 104, y: 384, side: "left" }, legs: { x: 154, y: 410, side: "right" } } as const
export type BodySpot = keyof typeof BODY_SPOTS
export interface BodyPlace { id: string; at: BodySpot; label: string; /** "1 new", "129 over 82" */ detail?: string; icon?: IconShape; hue?: Hue; onPress?: () => unknown }
export const SPOT_ICONS: Partial<Record<BodySpot, IconShape>> = { heart: HeartPulseIcon, stomach: CapsuleIcon }

/** The arc of a result, 300 by 166. `low` may be left out when only too much matters, and `high` when only too little does. */
export function resultArc({ value, low, high, from = 0, to }: { value: number; low?: number; high?: number; from?: number; to: number }) {
  const R = 124, angle = (n: number) => Math.PI * (1 - Math.max(0, Math.min(1, (n - from) / (to - from)))), at = (a: number) => [150 + R * Math.cos(a), 150 - R * Math.sin(a)] as const
  const arc = (p: number, q: number) => { const [x1, y1] = at(p), [x2, y2] = at(q); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}` }
  const a = angle(low ?? from), b = angle(high ?? to), [x, y] = at(angle(Math.max(from + (to - from) * 0.02, Math.min(to - (to - from) * 0.02, value))))
  return { below: low === undefined ? null : arc(Math.PI, a), usual: arc(a, b), above: high === undefined ? null : arc(b, 0), x, y }
}
/** "Under 130 mg/dL", "20 to 50 ng/mL", "At least 60" */
export const usualWords = (low: number | undefined, high: number | undefined, unit?: string) => { const u = unit ? ` ${unit}` : ""; return low !== undefined && high !== undefined ? `${low} to ${high}${u}` : high !== undefined ? `under ${high}${u}` : low !== undefined ? `at least ${low}${u}` : "not given by the lab" }

export interface Dose { id: string; name: string; /** "1 tablet, with food" */ detail?: string; form?: "tablet" | "capsule"; taken: boolean }

export interface FeelingChoice { value: string; label: string }
export const FEELINGS: FeelingChoice[] = [{ value: "good", label: "Good" }, { value: "okay", label: "Okay" }, { value: "not-good", label: "Not good" }, { value: "bad", label: "Bad" }]

/** How far along the path of the hills somebody is, in percent of the picture, from the bottom to the flag. */
const WALK = [[39, 99], [52, 86], [59.5, 75], [66, 62], [75, 59]] as const
export function walkAt(part: number) { const n = Math.max(0, Math.min(1, part)) * (WALK.length - 1), i = Math.min(WALK.length - 2, Math.floor(n)), k = n - i; return { x: WALK[i][0] + (WALK[i + 1][0] - WALK[i][0]) * k, y: WALK[i][1] + (WALK[i + 1][1] - WALK[i][1]) * k } }

export interface Choice { value: string; label: string; detail?: string; icon?: IconShape; /** Somebody's face. It stands in a round frame. */ picture?: React.ReactNode; hue?: Hue }

export type VisitTone = "good" | "wait" | "bad" | "new" | "quiet" | "high" | "low"
/** The box and the words of a small label. The words carry the meaning. */
export const VISIT_TONES: Record<VisitTone, readonly [string, string]> = { good: ["bg-status-normal-surface", "text-status-normal"], wait: ["bg-status-pending-surface", "text-status-pending"], bad: ["bg-destructive-surface", "text-destructive"], new: ["bg-accent", "text-accent-foreground"], quiet: ["bg-muted", "text-foreground"], high: ["bg-status-high-surface", "text-status-high"], low: ["bg-status-low-surface", "text-status-low"] }
export interface BookedVisit { id: string; /** "Jan" */ month: string; /** "20" */ day: string; /** "Follow-up" */ title: string; /** "Dr. Test, by video" */ detail?: string; /** "9:00 AM" */ time: string; hue?: Hue; /** "Booked", "Cancelled" */ status?: string; tone?: VisitTone }

export interface PlainPoint { /** "2024", "Jan 5" */ label: string; value: number; /** The value as people say it: "129 over 82". */ words: string }
/** Where each value sits: x in percent of the width, and y from 12 to 92. */
export function plotLine(points: readonly PlainPoint[]) { const all = points.map((p) => p.value), low = Math.min(...all), high = Math.max(...all), n = points.length; return points.map((p, i) => ({ x: n < 2 ? 50 : 10 + (i * 80) / (n - 1), y: high === low ? 52 : 92 - ((p.value - low) / (high - low)) * 74 })) }

/** What somebody did in a signing box. `agreed` means they agree to sign on a screen. */
export interface Signing { how: "type" | "draw"; name: string; ink: string; agreed: boolean }
export const NOT_SIGNED: Signing = { how: "type", name: "", ink: "", agreed: false }
/** What is missing, in words, or null when it may be sent. With `signer`, a typed name must be theirs. */
export function signingProblem(s: Signing, signer?: string) {
  if (s.how === "draw" ? !s.ink : !s.name.trim()) return "Sign in the box first."
  if (s.how === "type" && signer && !sameName(s.name, signer)) return `Type your name as it is on the paper: ${signer}.`
  return s.agreed ? null : "Tick the box to sign on a screen."
}
