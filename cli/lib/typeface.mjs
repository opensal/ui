// The typeface: which one a project uses, the packages that hold it, and the small file that loads it.
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { Problem } from "./project.mjs"

export const FONT_FILE = "typeface.css"
/** 0.1.0 asked for this one and wrote no choice down, so a project from then keeps it. */
export const FIRST = "sn-pro"
const OWN = "none", named = (p) => p.slice(0, p.lastIndexOf("@"))

export function chooseTypeface(typefaces, lock, asked) {
  const ids = Object.keys(typefaces.all)
  if (asked !== undefined && asked !== OWN && !Object.hasOwn(typefaces.all, asked)) throw new Problem(`"${String(asked).slice(0, 40)}" is not one of ${ids.join(", ")}, or ${OWN} to load your own.`)
  if (asked === undefined && lock.typeface !== undefined && lock.typeface !== OWN && !Object.hasOwn(typefaces.all, lock.typeface)) throw new Problem(`opensal.json names a typeface this version doesn't have. Choose one with \`npx @opensal/ui init --typeface ${typefaces.default}\`.`)
  return asked ?? lock.typeface ?? (lock.version && Object.hasOwn(lock.files, "theme.css") ? FIRST : typefaces.default)
}
/** What to install and write for it. Nothing for "none": the project loads its own and sets `--typeface`, or `--font-sans` in React Native. */
export function typefaceFiles(typefaces, id, target) {
  if (id === OWN) return { packages: [], text: undefined }
  const face = typefaces.all[id], { mono } = typefaces, phone = target === "native", top = `/* The typeface. Change it with \`npx @opensal/ui init --typeface ${id === "geist" ? "figtree" : "geist"}\`. The choices are ${Object.keys(typefaces.all).join(", ")}. */\n`
  if (phone) return { packages: [face.native, mono.native], text: `${top}@theme inline static {\n  --font-sans: "${face.name}";\n}\n` }
  return { packages: [face.web, mono.web], text: `${top}@import "${named(face.web)}";\n@import "${named(mono.web)}";\n\n:root {\n  --typeface: var(--typeface-${id});\n}\n` }
}
/** The part of app.json that builds the fonts into an Expo app. */
export function expoFonts(typefaces, id) {
  const face = typefaces.all[id], { mono } = typefaces, at = (p, name, weight) => `./node_modules/${named(p)}/${weight}/${name.replaceAll(" ", "")}_${weight}.ttf`
  const sans = [["400Regular", 400], ["500Medium", 500], ["600SemiBold", 600], ["700Bold", 700]].map(([w, weight]) => ({ path: at(face.native, face.name, w), weight })), code = [{ path: at(mono.native, mono.name, "400Regular"), weight: 400 }]
  return ["expo-font", { android: { fonts: [{ fontFamily: face.name, fontDefinitions: sans }, { fontFamily: mono.name, fontDefinitions: code }] }, ios: { fonts: [...sans, ...code].map((f) => f.path) } }]
}

/** True when app.json builds this typeface in already. */
export function hasFont(root, name) { const at = join(root, "app.json"); if (!existsSync(at)) return false; try { return JSON.stringify(JSON.parse(readFileSync(at, "utf8")).expo?.plugins ?? []).includes(`"fontFamily":${JSON.stringify(name)}`) } catch { return false } }
