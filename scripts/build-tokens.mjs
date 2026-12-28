// One token file, two outputs: CSS variables for the web, a theme object for React Native.
// The build fails when a listed pair is too hard to read.
import { readFileSync, writeFileSync } from "node:fs"
const t = JSON.parse(readFileSync("tokens/tokens.json", "utf8"))
// Hues and picture colors. A phone gets them all. The web gets the ones its main screens use, listed in `web`.
const all = { ...t.color, ...t.phone }
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const bad = []
for (const [fg, bg, min] of t.contrast) ["light", "dark"].forEach((mode, i) => { const r = ratio(all[fg][i], all[bg][i]); if (r < min) bad.push(`${mode}: ${fg} on ${bg} is ${r.toFixed(2)}, needs ${min}`) })
if (bad.length) { console.error("Contrast failed\n" + bad.join("\n")); process.exit(1) }
const names = [...Object.keys(t.color), ...t.web], vars = (i) => names.map((n) => `  --${n}: ${all[n][i]};`).join("\n")
const shadows = Object.keys(t.shadow), depth = (i, pad = "  ") => shadows.map((n) => `${pad}--elevation-${n}: ${t.shadow[n][i]};`).join("\n"), sizes = Object.keys(t.radius).filter((n) => n !== "control")
// Fontsource packages call their family "Figtree Variable", so both names are asked for.
const faces = Object.entries(t.font.typefaces), stack = (name, rest) => `"${name}", "${name} Variable", ${rest}`
writeFileSync("registry/web/theme.css", `/* Generated from tokens/tokens.json. Do not edit. */
:root {
  color-scheme: light;
${vars(0)}
  --radius: ${t.radius.control}px;
${sizes.map((n) => `  --radius-${n}-size: ${t.radius[n]}px;`).join("\n")}
${depth(0)}
${faces.map(([id, f]) => `  --typeface-${id}: ${stack(f.name, "system-ui, sans-serif")};`).join("\n")}
  --typeface: var(--typeface-${t.font.default});
}
.dark {
  color-scheme: dark;
${vars(1)}
${depth(1)}
}
@theme inline {
${names.map((n) => `  --color-${n}: var(--${n});`).join("\n")}
  --radius-control: var(--radius);
${sizes.map((n) => `  --radius-${n}: var(--radius-${n}-size);`).join("\n")}
${shadows.map((n) => `  --shadow-${n}: var(--elevation-${n});`).join("\n")}
  --font-sans: var(--typeface);
  --font-mono: ${stack(t.font.mono, "ui-monospace, monospace")};
}
/* One attribute changes the typeface: data-typeface="geist" on the html element, or on any part of a page. */
/* Digits of one width, so columns of numbers line up and a running clock stands still. */
@layer base {
  html { font-variant-numeric: tabular-nums; }
  [data-typeface] { font-family: var(--typeface); }
}
${faces.map(([id]) => `:root[data-typeface="${id}"], [data-typeface="${id}"] { --typeface: var(--typeface-${id}); }`).join("\n")}
`)
const phone = Object.keys(all)
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase()), obj = (i) => phone.map((n) => `    ${camel(n)}: "${all[n][i]}",`).join("\n")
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
const nativeVars = (i) => phone.map((n) => `      --color-${n}: ${all[n][i]};`).join("\n")
writeFileSync("registry/native/theme.css", `/* Generated from tokens/tokens.json. Do not edit. */
@layer theme {
  :root {
    @variant light {
${nativeVars(0)}
${depth(0, "      ")}
    }
    @variant dark {
${nativeVars(1)}
${depth(1, "      ")}
    }
  }
}
@theme inline static {
${Object.keys(t.radius).map((n) => `  --radius-${n}: ${t.radius[n]}px;`).join("\n")}
${shadows.map((n) => `  --shadow-${n}: var(--elevation-${n});`).join("\n")}
  --font-sans: "${t.font.typefaces[t.font.default].name}";
  --font-mono: "${t.font.mono}";
}
@theme static {
${phone.map((n) => `  --color-${n}: ${all[n][0]};`).join("\n")}
}
`)
console.log(`${phone.length} colors, ${t.contrast.length * 2} contrast checks passed`)
