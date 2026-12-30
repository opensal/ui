// One token file, two outputs: CSS variables for the web, a theme object for React Native.
// The build fails when a listed pair is too hard to read.
import { readFileSync, writeFileSync } from "node:fs"
const t = JSON.parse(readFileSync("tokens/tokens.json", "utf8"))
// Hues and picture colors. A phone gets them all. The web gets the ones its main screens use, listed in `web`.
const all = { ...t.color, ...t.phone }
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const bad = []
// Every theme has to pass the same list. What a theme doesn't change comes from the default.
const looks = { default: { name: "Default", color: {} }, ...t.themes }, lab = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)), [l, m, s] = [0.4122 * r + 0.5363 * g + 0.0515 * b, 0.2119 * r + 0.6807 * g + 0.1074 * b, 0.0883 * r + 0.2817 * g + 0.63 * b].map(Math.cbrt); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s] }
/** How different two colors look. 0.02 is just enough to see. */
const far = (a, b) => { const [x, y] = [lab(a), lab(b)]; return Math.hypot(...x.map((v, i) => v - y[i])) }
for (const [id, look] of Object.entries(looks)) {
  const color = { ...all, ...look.color }; for (const n of Object.keys(look.color)) { if (!Object.hasOwn(all, n)) bad.push(`${id}: there is no color called ${n}`); if (/^(status-(normal|high|low|critical|pending)|destructive)/.test(n)) bad.push(`${id}: ${n} means something clinical, so a theme can't change it`) }
  for (const [fg, bg, min] of t.contrast) ["light", "dark"].forEach((mode, i) => { const r = ratio(color[fg][i], color[bg][i]); if (r < min) bad.push(`${id}, ${mode}: ${fg} on ${bg} is ${r.toFixed(2)}, needs ${min}`) })
  // Critical is the only solid red. A main color near it would make every button look like a warning.
  for (const i of [0, 1]) if (far(color.primary[i], color["status-critical-surface"][i]) < 0.1) bad.push(`${id}: the main color is too close to critical, ${far(color.primary[i], color["status-critical-surface"][i]).toFixed(3)}`)
}
if (bad.length) { console.error("Contrast failed\n" + bad.join("\n")); process.exit(1) }
const names = [...Object.keys(t.color), ...t.web], vars = (i) => names.map((n) => `  --${n}: ${all[n][i]};`).join("\n")
const shadows = Object.keys(t.shadow), depth = (i, pad = "  ") => shadows.map((n) => `${pad}--elevation-${n}: ${t.shadow[n][i]};`).join("\n"), sizes = Object.keys(t.radius).filter((n) => n !== "control")
// Fontsource packages call their family "Figtree Variable", so both names are asked for.
const faces = Object.entries(t.font.typefaces), stack = (name, rest) => `"${name}", "${name} Variable", ${rest}`
const TITLES = { serif: `"Source Serif 4", "Source Serif 4 Variable", Georgia, "Times New Roman", serif`, mono: stack(t.font.mono, "ui-monospace, monospace") }
const themed = (id, look) => { const of = (i) => Object.keys(look.color).filter((n) => names.includes(n)).map((n) => `  --${n}: ${look.color[n][i]};`).join("\n"), at = `[data-theme="${id}"]`
  return `:root${at}, ${at} {\n${of(0)}\n${look.title ? `  --font-title: ${TITLES[look.title]};\n` : ""}}\n.dark${at}, .dark ${at}, ${at} .dark {\n${of(1)}\n}` }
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
  /* Two of the themes give titles a typeface of their own. */
  h1, h2, h3 { font-family: var(--font-title, inherit); }
}
/* One attribute changes the colors: data-theme="sand" on the html element, or on any part of a page. Each has a light and a dark side. */
${Object.entries(t.themes).map(([id, look]) => themed(id, look)).join("\n")}
${faces.map(([id]) => `:root[data-typeface="${id}"], [data-typeface="${id}"] { --typeface: var(--typeface-${id}); --font-title: initial; }`).join("\n")}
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
/** What each color theme changes. The rest stays as it is in \`theme\`. */
export const themes = {
${Object.entries(t.themes).map(([id, look]) => `  ${id}: {\n${["light", "dark"].map((m, i) => `    ${m}: { ${Object.entries(look.color).map(([n, v]) => `${camel(n)}: "${v[i]}"`).join(", ")} },`).join("\n")}\n  },`).join("\n")}
} as const
`)
writeFileSync("registry/shared/themes.ts", `// Generated from tokens/tokens.json. Do not edit.
/** The themes to choose from. \`ground\` and \`main\` are enough to draw a small picture of one: light first, then dark. */
export const THEMES = {
${Object.entries({ default: { name: "Default", about: "Clear blue on cool grey", color: t.color }, ...t.themes }).map(([id, l]) => `  ${id}: { name: "${l.name}", about: "${l.about}", opens: "${l.opens ?? "light"}", ground: ["${l.color.background.join('", "')}"], main: ["${l.color.primary.join('", "')}"], edge: ["${l.color["border-strong"].join('", "')}"] },`).join("\n")}
} as const
export type ThemeId = keyof typeof THEMES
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
console.log(`${phone.length} colors, ${Object.keys(looks).length + 1} themes, ${t.contrast.length * 2 * Object.keys(looks).length} contrast checks passed`)
