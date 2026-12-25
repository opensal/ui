// How vitals entry behaves, shared by the web and React Native.
import * as React from "react"

import type { Level } from "../charts/range-plot"
import type { SaveOptions, SaveResult } from "../clinical"
import { newKey } from "./use-entry"

export type VitalId = "systolic" | "diastolic" | "pulse" | "oxygen" | "temperature" | "breathing" | "weight"
/** Normal is `low` to `high`. Below `criticalLow`, or at `criticalHigh` and above, is critical. */
export interface VitalRange { low: number; high: number; criticalLow?: number; criticalHigh?: number }
/** The clinic sets these. The kit has none of its own, because they depend on who is being measured. */
export type VitalRanges = Partial<Record<Exclude<VitalId, "weight">, VitalRange>>
export interface VitalReading { id: VitalId; value: number; unit: string; level?: Level }
export interface VitalsOptions {
  /** In the first unit of each pair: °F and lb, or °C and kg with `metric`. */
  ranges: VitalRanges
  metric?: boolean
  lastWeight?: number
  /** Only these are on the screen, so only these are said to be missing. */
  only?: VitalId[]
  defaultValues?: Partial<Record<VitalId, string>>
  /** `confirmed` lists the critical readings a person said they had measured twice. */
  onSave: (readings: VitalReading[], options: SaveOptions & { confirmed: VitalId[] }) => SaveResult | Promise<SaveResult>
}

type Row = "pressure" | "pulse" | "oxygen" | "temperature" | "breathing" | "weight"
export const ROWS: { id: Row; name: string; fields: { id: VitalId; label: string }[]; unit?: string }[] = [
  { id: "pressure", name: "Blood pressure", unit: "mmHg", fields: [{ id: "systolic", label: "Systolic" }, { id: "diastolic", label: "Diastolic" }] },
  { id: "pulse", name: "Pulse", unit: "bpm", fields: [{ id: "pulse", label: "Pulse" }] },
  { id: "oxygen", name: "Oxygen", unit: "%", fields: [{ id: "oxygen", label: "Oxygen" }] },
  { id: "temperature", name: "Temperature", fields: [{ id: "temperature", label: "Temperature" }] },
  { id: "breathing", name: "Breathing", unit: "a min", fields: [{ id: "breathing", label: "Breathing" }] },
  { id: "weight", name: "Weight", fields: [{ id: "weight", label: "Weight" }] },
]
/** Numbers nobody could have. These catch a slip of the finger, not an illness. In mmHg, bpm, %, °C and kg. */
const POSSIBLE: Record<VitalId, [number, number]> = { systolic: [50, 300], diastolic: [20, 200], pulse: [20, 250], oxygen: [50, 100], temperature: [29, 45], breathing: [4, 70], weight: [0.9, 454] }
const one = (n: number) => Math.round(n * 10) / 10
export const toC = (f: number) => (f - 32) / 1.8, toF = (c: number) => c * 1.8 + 32, toKg = (lb: number) => lb * 0.45359237, toLb = (kg: number) => kg / 0.45359237
const numberOf = (t: string) => (/^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN)
export const levelIn = (v: number, r?: VitalRange): Level | undefined => (!r ? undefined : (r.criticalLow !== undefined && v < r.criticalLow) || (r.criticalHigh !== undefined && v >= r.criticalHigh) ? "critical" : v > r.high ? "high" : v < r.low ? "low" : "normal")
const WORST: Level[] = ["critical", "high", "low", "normal"]
type State = { empty?: boolean; error?: string; note?: string; level?: Level }

export function useVitals({ ranges, metric = false, lastWeight, only, defaultValues = {}, onSave }: VitalsOptions) {
  const blank: Record<VitalId, string> = { systolic: "", diastolic: "", pulse: "", oxygen: "", temperature: "", breathing: "", weight: "" }
  const [text, setText] = React.useState({ ...blank, ...defaultValues }), [celsius, setCelsius] = React.useState(metric), [kilos, setKilos] = React.useState(metric), [asked, setAsked] = React.useState<"no" | "critical" | null>(null), [confirmed, setConfirmed] = React.useState(""), [done, setDone] = React.useState<string | null>(null), [failed, setFailed] = React.useState<string | null>(null)
  const key = React.useRef<string | null>(null), running = React.useRef(false), touch = () => { setAsked(null); setConfirmed(""); setDone(null); setFailed(null); key.current = null }
  /** The number in the clinic's own unit, which is what the ranges use. */
  const home = (id: VitalId) => { const n = numberOf(text[id]); return id === "temperature" && celsius !== metric ? one(celsius ? toF(n) : toC(n)) : id === "weight" && kilos !== metric ? one(kilos ? toLb(n) : toKg(n)) : n }
  const check = (id: VitalId): State => {
    if (!text[id]) return { empty: true }
    const n = numberOf(text[id]), v = home(id), possible = id === "temperature" ? (celsius ? n : toC(n)) : id === "weight" ? (kilos ? n : toKg(n)) : n
    if (Number.isNaN(n)) return { error: "Numbers only" }
    if (possible < POSSIBLE[id][0] || possible > POSSIBLE[id][1]) return { error: "Check this number" }
    if (id !== "weight") return { level: levelIn(v, ranges[id]) }
    const change = lastWeight ? one(v - lastWeight) : 0, shown = Math.abs(kilos === metric ? change : one(kilos ? toKg(change) : toLb(change)))
    return lastWeight && Math.abs(change) > lastWeight * 0.05 ? { note: `${shown} ${kilos ? "kg" : "lb"} ${change > 0 ? "more" : "less"} than last time` } : {}
  }
  const pressure = (): State => {
    const a = check("systolic"), b = check("diastolic")
    if (a.empty && b.empty) return { empty: true }
    if (a.error || b.error) return a.error ? a : b
    if (a.empty || b.empty) return { error: "Add both numbers" }
    if (home("diastolic") >= home("systolic")) return { error: "The first number must be higher" }
    return { level: WORST.find((l) => l === a.level || l === b.level) }
  }
  const states = Object.fromEntries(ROWS.map((r) => [r.id, r.id === "pressure" ? pressure() : check(r.fields[0].id)])) as Record<Row, State>
  const lower = (rows: typeof ROWS) => rows.map((r) => r.name.toLowerCase()), wrong = ROWS.filter((r) => states[r.id].error), taken = ROWS.filter((r) => !states[r.id].empty && !states[r.id].error), critical = ROWS.filter((r) => states[r.id].level === "critical")
  const written = (r: (typeof ROWS)[number]) => r.fields.map((f) => text[f.id]).join("/"), signature = critical.map((r) => `${r.id} ${written(r)}`).join()
  const unitOf = (id: VitalId) => (id === "temperature" ? (celsius ? "°C" : "°F") : id === "weight" ? (kilos ? "kg" : "lb") : (ROWS.find((r) => r.fields.some((f) => f.id === id))?.unit ?? ""))
  const save = async () => {
    if (running.current) return
    if (wrong.length || !taken.length) { setDone(null); return setAsked("no") }
    if (critical.length && confirmed !== signature) { setDone(null); return setAsked("critical") }
    running.current = true; setFailed(null); setAsked(null)
    const readings = taken.flatMap((r) => r.fields.map((f): VitalReading => ({ id: f.id, value: Number(text[f.id]), unit: unitOf(f.id), level: check(f.id).level })))
    let result: SaveResult
    try { result = await onSave(readings, { idempotencyKey: (key.current ??= newKey()), confirmed: critical.flatMap((r) => r.fields.map((f) => f.id)) }) } catch { result = { error: "Check your connection and try again. Your numbers are still here." } }
    running.current = false
    if ("error" in result) return setFailed(result.error)
    const not = ROWS.filter((r) => states[r.id].empty && (!only || r.fields.some((f) => only.includes(f.id))))
    setText(blank); touch(); setDone(`${result.outcome === "queued" ? "On this device only, until you are online:" : "Saved"} ${taken.length} ${taken.length === 1 ? "reading" : "readings"}.${not.length ? ` Not measured: ${lower(not).join(", ")}.` : ""}`)
  }
  const swap = (id: "temperature" | "weight", second: boolean) => {
    const now = id === "temperature" ? celsius : kilos
    if (now === second) return
    const n = numberOf(text[id]), to = id === "temperature" ? (second ? toC : toF) : second ? toKg : toLb
    if (!Number.isNaN(n)) setText((t) => ({ ...t, [id]: String(one(to(n))) }))
    key.current = null
    ;(id === "temperature" ? setCelsius : setKilos)(second)
  }
  return {
    text, states, save, done, failed, celsius, kilos, swap,
    set: (id: VitalId, value: string) => { setText((t) => ({ ...t, [id]: value.trim() })); touch() },
    problem: asked === "no" ? (wrong.length ? `Not saved. Fix ${lower(wrong).join(" and ")} first.` : "Nothing to save yet. Add at least one reading.") : null,
    critical: asked === "critical" && critical.length > 0 && confirmed !== signature ? `${critical.map((r) => `${r.name} ${written(r)}`).join(" and ")} ${critical.length > 1 ? "are" : "is"} critical.` : null,
    /** Only ever from a person's own press. Changing a number afterwards asks again. */
    confirm: () => { setConfirmed(signature); setAsked(null) },
  }
}
