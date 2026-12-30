import { percent, round, seriesInk, type Mark, type Scene } from "../chart"

export interface DonutData {
  /** Two to four parts of one whole. The first one is named in the middle. */
  items: { label: string; value: number }[]
  noun: string
  labelName: string
  /** A full circle instead of a ring. */
  pie?: boolean
}

export function donutScene({ items, noun, labelName, pie }: DonutData, width: number, tall = 236): Scene | null {
  const total = items.reduce((sum, i) => sum + i.value, 0)
  if (!total) return null
  // On a very small phone the names go under the ring, so they never meet their numbers.
  const under = width < 292, height = under ? 188 + items.length * 42 - 14 : tall
  const R = width < 350 ? 70 : 90, r = pie ? 0 : R - 32, cx = under ? width / 2 : R + 4, cy = under ? R + 6 : height / 2, side = under ? 0 : 2 * R + 32, marks: Mark[] = [], readings: Scene["readings"] = []
  let a = -Math.PI / 2
  items.forEach((item, i) => {
    if (!item.value) return
    const whole = item.value === total, b = a + (item.value / total) * 2 * Math.PI, gap = whole ? 0.0002 : Math.min(0.022, (b - a) / 4), p = a + gap / 2, q = b - gap / 2, big = q - p > Math.PI ? 1 : 0
    const at = (radius: number, angle: number) => `${round(cx + radius * Math.cos(angle))} ${round(cy + radius * Math.sin(angle))}`
    const d = whole
      ? `M${cx} ${cy - R}A${R} ${R} 0 1 1 ${cx} ${cy + R}A${R} ${R} 0 1 1 ${cx} ${cy - R}Z${r ? `M${cx} ${cy - r}A${r} ${r} 0 1 0 ${cx} ${cy + r}A${r} ${r} 0 1 0 ${cx} ${cy - r}Z` : ""}`
      : r ? `M${at(R, p)}A${R} ${R} 0 ${big} 1 ${at(R, q)}L${at(r, q)}A${r} ${r} 0 ${big} 0 ${at(r, p)}Z` : `M${at(R, p)}A${R} ${R} 0 ${big} 1 ${at(R, q)}L${cx} ${cy}Z`
    marks.push({ kind: "path", d, fill: seriesInk(i) })
    readings.push({ x: cx + (R - 16) * Math.cos((a + b) / 2), label: item.label, area: d, outline: d, rows: [{ value: String(item.value), name: `${noun}, ${percent(item.value, total)}`, ink: seriesInk(i) }] })
    a = b
  })
  if (!pie) marks.push({ kind: "text", x: cx, y: cy + 4, text: percent(items[0].value, total), anchor: "middle", ink: "foreground", size: R < 90 ? 24 : 30, bold: true }, { kind: "text", x: cx, y: cy + (R < 90 ? 20 : 24), text: items[0].label.toLowerCase(), anchor: "middle", size: 13 })
  const top = under ? cy + R + 36 : cy - 5 - (items.length - 1) * 21, right = width + 1
  items.forEach((item, i) => {
    const y = top + i * 42
    marks.push({ kind: "rect", x: side, y: y - 10, width: 11, height: 11, r: 3, fill: seriesInk(i) }, { kind: "text", x: side + 20, y, text: item.label, ink: "foreground", size: 14 }, { kind: "text", x: right, y, text: percent(item.value, total), anchor: "end", ink: "foreground", size: 14, bold: true, tabular: true })
    if (i < items.length - 1) marks.push({ kind: "line", d: `M${side} ${y + 15}H${right}`, stroke: "border" })
  })
  return { width, height, marks, readings, head: [labelName, noun[0].toUpperCase() + noun.slice(1), "Share"], rows: items.map((i) => [i.label, String(i.value), percent(i.value, total)]) }
}
