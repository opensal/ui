// How lab results behave, shared by the web and React Native.
import * as React from "react"

import { levelFor, levelMark, type Level, type PlotRange } from "../charts/range-plot"
import { round, type Mark } from "../chart"
import type { SaveOptions } from "../clinical"
import { formatDate, type PlainDate } from "../dates"
import { newKey } from "./use-entry"

export interface LabValue {
  id: string
  name: string
  /** As the lab wrote it: "6.2", "7.0", "None yet". */
  value: string
  unit?: string
  range?: PlotRange
  /** Only the lab or the clinic can call a result critical. High and low come from the range. */
  critical?: boolean
  /** What the lab itself said about it. It counts for more than the range, and it is all there is when no range was given. */
  flag?: "high" | "low" | "abnormal"
  /** Oldest first, without this one. */
  history?: { label: string; value: number }[]
  /** Set when the backend can't say whether there were earlier results. */
  earlier?: "unknown"
  /** What it said before, in a sentence. */
  corrected?: string
}
export interface LabPanel {
  id: string
  name: string
  /** For the button: "Acknowledge chemistry". */
  shortName?: string
  /** Empty when the lab gave no day. */
  date: PlainDate
  /** "Taken today, 7:40 AM" */
  taken: string
  results: LabValue[]
  preliminary?: boolean
  /** "Final result expected 26 Dec." */
  expected?: string
  acknowledged?: { by: string; /** "today at 9:31 AM" */ when: string; note?: string } | null
}
export type AcknowledgeResult = { ok: true } | { error: string }
export interface LabsOptions { /** In any order. It opens on the first critical one nobody has acknowledged. */ panels: LabPanel[]; today: PlainDate; /** Say what happened. `{ error }` keeps the note on screen. Leave it out for someone who may only read. */ onAcknowledge?: (panel: LabPanel, note: string | undefined, options: SaveOptions) => AcknowledgeResult | Promise<AcknowledgeResult> }

export const labLevel = (r: LabValue): Level | null => (r.critical ? "critical" : r.flag === "high" || r.flag === "low" ? r.flag : r.range && Number.isFinite(Number(r.value)) ? levelFor(Number(r.value), r.range) : null)
export const rangeWords = ({ low, high }: PlotRange) => (low === undefined ? `up to ${high}` : high === undefined ? `${low} or above` : `${low}–${high}`)
export function changeWords(r: LabValue) {
  const last = r.history?.[r.history.length - 1]?.value, now = Number(r.value)
  if (last === undefined || !Number.isFinite(now)) return r.earlier === "unknown" ? "Earlier results not known" : "No earlier result"
  const by = Math.round((now - last) * 100) / 100
  return `${by === 0 ? "Same as" : `${by > 0 ? "Up" : "Down"} ${Math.abs(by)} from`} last time, ${last}`
}
/** Where a result sits against its range, 124 wide and 20 tall. The range is always the same width, so rows compare. */
export function gauge(r: LabValue): Mark[] {
  const range = r.range, value = Number(r.value), level = labLevel(r)
  if (!range || !level || !Number.isFinite(value)) return []
  const { low, high } = range, x = high === undefined ? 42 + ((value - (low as number)) / (low as number)) * 80 : 42 + ((value - (low ?? 0)) / (high - (low ?? 0))) * 40, at = round(Math.max(9, Math.min(114, x)))
  return [
    { kind: "line", d: "M1 10h122", stroke: "border-strong" }, { kind: "path", d: `M${low === undefined ? 2 : 42} 6H${high === undefined ? 122 : 82}V14H${low === undefined ? 2 : 42}Z`, fill: "status-normal-surface" },
    { kind: "path", d: (low === undefined ? "" : "M42 5v10") + (high === undefined ? "" : "M82 5v10") + "M52 5v-3M62 5v-3M72 5v-3", stroke: "status-normal", width: 1, butt: true }, { ...levelMark(level, at, 10, 5), ring: undefined, stroke: undefined } as Mark,
  ]
}

/** Opens on the first critical result nobody has acknowledged, wherever the lab put it. */
/** For a panel with nothing outside its range. A result without a range is never called in range. */
const calm = (results: LabValue[]) => { const known = results.filter((r) => labLevel(r) !== null).length; return known === results.length && known ? "All in range" : known ? "None flagged" : "No ranges given" }
const opensOn = (panels: LabPanel[]) => panels.find((p) => !p.acknowledged && p.results.some((r) => r.critical)) ?? panels[0]

export function useLabs({ panels, today, onAcknowledge }: LabsOptions) {
  const [panelId, setPanel] = React.useState(() => opensOn(panels)?.id), [resultId, setResult] = React.useState<string | undefined>(), [outside, setOutside] = React.useState(false), [note, setNote] = React.useState(""), [asking, setAsking] = React.useState(false), [tried, setTried] = React.useState(false), [error, setError] = React.useState<string | null>(null)
  const key = React.useRef<string | null>(null), running = React.useRef(false), panel = panels.find((p) => p.id === panelId) ?? opensOn(panels), result = panel?.results.find((r) => r.id === resultId) ?? panel?.results.find((r) => r.critical) ?? panel?.results[0], off = (r: LabValue) => { const l = labLevel(r); return r.flag === "abnormal" || (l !== null && l !== "normal") }
  const needsNote = !!panel?.results.some((r) => r.critical), clear = () => { setAsking(false); setTried(false); setError(null) }
  return {
    panel, result, outside, setOutside, note, error, asking, needsNote,
    list: panels.map((p) => { const count = p.results.filter(off).length; return { panel: p, day: !p.date ? "No date" : p.date === today ? "Today" : formatDate(p.date).slice(0, -5), critical: p.results.some((r) => r.critical) && !p.acknowledged, words: count ? (p.acknowledged ? "Acknowledged" : `${count} outside range`) : calm(p.results), selected: p.id === panel?.id } }),
    rows: (panel?.results ?? []).filter((r) => !outside || labLevel(r) === null || off(r)),
    noteError: tried && !note.trim() ? "A critical result needs a note" : undefined,
    pickPanel: (id: string) => { setPanel(id); setResult(undefined); setOutside(false); setNote(""); key.current = null; clear() }, pickResult: setResult, write: (v: string) => { key.current = null; setNote(v) },
    /** Only ever from a person's own press. A critical result asks what was done about it first. */
    acknowledge: async () => {
      if (!panel || !onAcknowledge || running.current) return
      if (needsNote && !note.trim()) { if (asking) setTried(true); return setAsking(true) }
      running.current = true; setError(null); setPanel(panel.id)
      let done: AcknowledgeResult
      try { done = await onAcknowledge(panel, needsNote ? note.trim() : undefined, { idempotencyKey: (key.current ??= newKey()) }) } catch { done = { error: "Check your connection and try again." } }
      running.current = false
      if ("error" in done) return setError(done.error)
      setNote(""); key.current = null; clear()
    },
  }
}
