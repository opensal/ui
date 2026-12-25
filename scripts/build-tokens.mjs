// One token file, two outputs: CSS variables for the web, a theme object for React Native.
// The build fails when a listed pair is too hard to read.
import { readFileSync, writeFileSync } from "node:fs"
const t = JSON.parse(readFileSync("tokens/tokens.json", "utf8"))
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const bad = []
for (const [fg, bg, min] of t.contrast) ["light", "dark"].forEach((mode, i) => { const r = ratio(t.color[fg][i], t.color[bg][i]); if (r < min) bad.push(`${mode}: ${fg} on ${bg} is ${r.toFixed(2)}, needs ${min}`) })
if (bad.length) { console.error("Contrast failed\n" + bad.join("\n")); process.exit(1) }
const names = Object.keys(t.color), vars = (i) => names.map((n) => `  --${n}: ${t.color[n][i]};`).join("\n")
writeFileSync("registry/web/theme.css", `/* Generated from tokens/tokens.json. Do not edit. */
:root {
  color-scheme: light;
${vars(0)}
  --radius: ${t.radius.control}px;
  --radius-card-size: ${t.radius.card}px;
  --radius-chip-size: ${t.radius.chip}px;
}
.dark {
  color-scheme: dark;
${vars(1)}
}
@theme inline {
${names.map((n) => `  --color-${n}: var(--${n});`).join("\n")}
  --radius-control: var(--radius);
  --radius-card: var(--radius-card-size);
  --radius-chip: var(--radius-chip-size);
  --font-sans: ${t.font.sans};
  --font-mono: ${t.font.mono};
}
`)
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase()), obj = (i) => names.map((n) => `    ${camel(n)}: "${t.color[n][i]}",`).join("\n")
writeFileSync("registry/native/theme.ts", `// Generated from tokens/tokens.json. Do not edit.
export const theme = {
  light: {
${obj(0)}
  },
  dark: {
${obj(1)}
  },
  radius: ${JSON.stringify(t.radius)},
} as const
`)
console.log(`${names.length} colors, ${t.contrast.length * 2} contrast checks passed`)
