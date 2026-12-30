// The color theme: which one a project uses, and the small file that puts it over the default colors.
import { Problem } from "./project.mjs"

export const COLOR_FILE = "colors.css"
const named = (p) => p.slice(0, p.lastIndexOf("@"))

export function chooseTheme(themes, lock, asked) {
  const ids = Object.keys(themes)
  if (asked !== undefined && !Object.hasOwn(themes, asked)) throw new Problem(`"${String(asked).slice(0, 40)}" is not one of the color themes: ${ids.join(", ")}.`)
  if (asked === undefined && lock.theme !== undefined && !Object.hasOwn(themes, lock.theme)) throw new Problem(`opensal.json names a color theme this version doesn't have. Choose one with \`npx @opensal/ui init --theme default\`.`)
  return asked ?? lock.theme ?? "default"
}
/** The file for the web. A project that chose its own typeface gets it for titles too. */
export function themeFile(themes, id, ownTypeface) {
  const theme = themes[id], other = id === "sand" ? "ocean" : "sand", top = `/* The color theme. Change it with \`npx @opensal/ui init --theme ${other}\`. The choices are ${Object.keys(themes).join(", ")}. */\n`
  if (id === "default") return { packages: [], text: `${top}/* The default colors need nothing here. */\n` }
  const title = !ownTypeface && theme.title, block = (i) => Object.entries(theme.color).map(([n, v]) => `  --${n}: ${v[i]};`).join("\n")
  return { packages: title?.web ? [title.web] : [], text: `${top}${title?.web ? `@import "${named(title.web)}";\n` : ""}\n:root {\n${block(0)}\n${title ? `  --font-title: ${title.stack};\n` : ""}}\n.dark {\n${block(1)}\n}\n` }
}
