import { percent, round, type Scene } from "../chart"

export interface BarData {
  items: { label: string; value: number; /** Drawn in grey, for "Other". */ rest?: boolean }[]
  /** What is counted: "referrals". */
  noun: string
  labelName: string
}

/** Bars run sideways, so long names stay readable. */
export function barScene({ items, noun, labelName }: BarData, width: number): Scene | null {
  if (!items.length) return null
  const total = items.reduce((sum, i) => sum + i.value, 0), high = Math.max(1, ...items.map((i) => i.value)), height = items.length * 37 + 14, unit = (width - 150.6) / high
  const bars = items.map((item, i) => {
    const y = 6 + i * 37, w = Math.max(0, item.value * unit), r = Math.min(4, w / 2)
    return { ...item, y, w, d: w ? `M108 ${y}h${round(w - r)}a${r} ${r} 0 0 1 ${r} ${r}v${22 - r * 2}a${r} ${r} 0 0 1-${r} ${r}H108z` : "" }
  })
  return {
    width, height, head: [labelName, noun[0].toUpperCase() + noun.slice(1), "Share"], rows: items.map((i) => [i.label, String(i.value), percent(i.value, total)]),
    marks: [{ kind: "line", d: `M108 0V${height - 14}`, stroke: "border-strong" }, ...bars.flatMap((b) => [
      { kind: "text" as const, x: 98, y: b.y + 16, text: b.label, anchor: "end" as const, ink: "foreground" as const, size: 13 },
      ...(b.d ? [{ kind: "path" as const, d: b.d, fill: b.rest ? ("input" as const) : ("chart-1" as const) }] : []),
      { kind: "text" as const, x: 116 + b.w, y: b.y + 16, text: String(b.value), ink: "foreground" as const, size: 13, bold: true, tabular: true },
    ])],
    readings: bars.map((b) => ({ x: 108 + b.w / 2, label: b.label, after: true, outline: b.d, area: { x: 0, y: b.y - 7, width, height: 37 }, rows: [{ value: String(b.value), name: `${noun}, ${percent(b.value, total)}`, ink: b.rest ? "input" : "chart-1" }] })),
  }
}
