import { useCSSVariable } from "uniwind"

/** The typeface's name as a plain value, for text inside an SVG, which can't take a class name. It follows `--font-sans`. */
export function useFont() {
  return String(useCSSVariable("--font-sans") ?? "").split(",")[0].replace(/["']/g, "").trim() || undefined
}

/** Digits of one width for text inside an SVG, which can't take the `tabular-nums` class either. Spread it on the text. */
export const DIGITS = { fontFeatureSettings: "'tnum'", style: { fontVariant: ["tabular-nums" as const] } }
