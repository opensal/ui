// Builds the shadcn registry in two editions from one source:
//   <item>       on UI SDK, so agents can read and operate it
//   <item>-base  on Base UI, for projects that want the stable base
// and the React Native parts as <item>-native. They install into the same folders, so they are for a phone app's own project.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { basename, dirname, join, normalize } from "node:path"

const { name: NS, homepage } = JSON.parse(readFileSync("registry.config.json", "utf8"))
// Items point at each other by full address, so trying them on this computer needs its own build: REGISTRY_HOME=http://localhost:4173
const HOME = process.env.REGISTRY_HOME ?? homepage
const pkg = JSON.parse(readFileSync("package.json", "utf8")), VERSION = { ...pkg.dependencies, ...pkg.devDependencies }
const WEB = "registry/web", OUT = "public/r"
const ITEMS = JSON.parse(readFileSync("registry/items.json", "utf8"))
const IMPORT = /(?:from|^import) "([^"]+)"/gm
// Files in registry/shared serve the web and React Native. They install next to the other folders.
const locate = (path) => (path.startsWith("shared/") ? join("registry", path) : join(WEB, path))
const swap = (src, edition) => edition === "base" ? src.replace(/"@ui-sdk\/react\/([a-z-]+)"/g, (whole, part) => existsSync(join(WEB, "base-ui", `${part}.tsx`)) ? `"../base-ui/${part}"` : whole) : src

function collect(entry, edition) {
  const files = new Map(), deps = new Set(), queue = [entry].flat()
  while (queue.length) {
    const path = queue.pop()
    if (files.has(path)) continue
    const src = swap(readFileSync(locate(path), "utf8"), edition).replaceAll('"../../shared/', '"../shared/')
    files.set(path, src)
    for (const [, id] of src.matchAll(IMPORT)) {
      if (id.startsWith(".")) { const base = normalize(join(dirname(path), id)); queue.push([".tsx", ".ts"].map((x) => base + x).find((f) => existsSync(locate(f)))) }
      else if (id !== "react") deps.add(id.split("/").slice(0, id.startsWith("@") ? 2 : 1).join("/"))
    }
  }
  if (deps.has("@ui-sdk/react")) deps.add("@ui-sdk/core")
  return { files, deps }
}
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true })
const index = [], write = (item) => { writeFileSync(join(OUT, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n"); index.push({ name: item.name, type: item.type, title: item.title, description: item.description }) }
const css = readFileSync(join(WEB, "theme.css"), "utf8"), block = (sel) => Object.fromEntries([...css.split(sel + " {")[1].split("}")[0].matchAll(/--([\w-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]))
// data-typeface="geist" on the html element changes the typeface.
const FACES = Object.fromEntries(Object.keys(JSON.parse(readFileSync("tokens/tokens.json", "utf8")).font.typefaces).map((id) => [`:root[data-typeface="${id}"], [data-typeface="${id}"]`, { "--typeface": `var(--typeface-${id})`, "--font-title": "initial" }]))
// data-theme="sand" changes the colors. The rules are the ones in theme.css.
const COLORS = Object.fromEntries([...css.matchAll(/^((?::root|\.dark)\[data-theme=[^{]+?) \{\n([\s\S]*?)\n\}/gm)].map(([, at, rules]) => [at, Object.fromEntries([...rules.matchAll(/(--[\w-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]))]))
write({ $schema: "https://ui.shadcn.com/schema/registry-item.json", name: "theme", type: "registry:theme", title: "Theme", description: "Colors, radius and type for light and dark.", cssVars: { theme: block("@theme inline"), light: block(":root"), dark: block(".dark") },
  // Without this the page around the components stays white in dark mode.
  css: { "@layer base": { ":root": { "color-scheme": "light" }, ".dark": { "color-scheme": "dark" }, body: { "@apply bg-background font-sans text-foreground": {} }, "[data-typeface]": { "font-family": "var(--typeface)" }, "h1, h2, h3": { "font-family": "var(--font-title, inherit)" } }, ...COLORS, ...FACES } })
for (const edition of ["sdk", "base"]) for (const it of ITEMS) {
  // An item that never touches UI SDK is the same in both editions, so it is listed once.
  if (edition === "base" && (it.sdkOnly || !collect(it.entry, "sdk").deps.has("@ui-sdk/react"))) continue
  const { files, deps } = collect(it.entry, edition)
  if (edition === "base" && [...deps].some((d) => d.startsWith("@ui-sdk/"))) throw new Error(`${it.name}-base would still install UI SDK`)
  write({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: edition === "base" ? `${it.name}-base` : it.name, type: it.type ?? "registry:ui",
    title: edition === "base" ? `${it.title} (Base UI)` : it.title, description: it.description,
    dependencies: [...deps].sort().map((d) => `${d}@${VERSION[d]}`), ...([...deps].some((d) => VERSION[`@types/${d}`]) && { devDependencies: [...deps].sort().filter((d) => VERSION[`@types/${d}`]).map((d) => `@types/${d}@${VERSION[`@types/${d}`]}`) }), registryDependencies: [`${HOME}/r/theme.json`],
    files: [...files].sort().map(([path, content]) => ({ path: locate(path), type: /^(lib|shared)\//.test(path) ? "registry:lib" : "registry:ui", target: `components/${NS}/${path}`, content })),
    meta: { sha256: createHash("sha256").update([...files].sort().map((f) => f[1]).join("\0")).digest("hex") },
  })
}
const NATIVE = "registry/native", PHONE = JSON.parse(readFileSync("registry/native-items.json", "utf8"))
// Comes with every app or is set up before the first item, or its version is chosen by Expo.
const PLATFORM = { "react-native": null, uniwind: null, "react-native-svg": "react-native-svg", "react-native-reanimated": "react-native-reanimated", "react-native-worklets": "react-native-worklets" }
const phone = JSON.parse(readFileSync("apps/expo-example/package.json", "utf8")).dependencies
for (const it of PHONE) {
  const files = new Map(), deps = new Set(), queue = [it.entry].flat(), at = (path) => (path.startsWith("shared/") ? join("registry", path) : join(NATIVE, path))
  while (queue.length) {
    const path = queue.pop()
    if (files.has(path)) continue
    // "use client" is for server components on the web. It means nothing on a phone.
    const src = readFileSync(at(path), "utf8").replace(/^"use client"\n+/, "").replace(/"((?:\.\.\/)+)\.\.\/shared\//g, '"$1shared/')
    files.set(path, src)
    for (const [, id] of src.matchAll(IMPORT)) {
      if (id.startsWith(".")) { const base = normalize(join(dirname(path), id)); queue.push([".tsx", ".ts"].map((x) => base + x).find((f) => existsSync(at(f)))) }
      else if (id !== "react" && PLATFORM[id] !== null) deps.add(id in PLATFORM ? id : `${id}@${phone[id]}`)
    }
  }
  if (deps.has("react-native-reanimated")) deps.add("react-native-worklets")
  files.set("theme.css", readFileSync(join(NATIVE, "theme.css"), "utf8"))
  write({
    $schema: "https://ui.shadcn.com/schema/registry-item.json", name: `${it.name}-native`, type: "registry:ui", title: `${it.title} (React Native)`, description: it.description,
    // In an Expo app the shadcn CLI can't add devDependencies, so the type packages sit with the rest.
    dependencies: [...deps, ...["d3-scale", "d3-shape"].filter((d) => deps.has(`${d}@${phone[d]}`)).map((d) => `@types/${d}@${VERSION[`@types/${d}`]}`)].sort(),
    files: [...files].sort().map(([path, content]) => ({ path: at(path), type: path === "theme.css" ? "registry:file" : /^(lib|shared)\//.test(path) || path === "theme.ts" ? "registry:lib" : "registry:ui", target: `components/${NS}/${path}`, content })),
    meta: { platform: "react-native", sha256: createHash("sha256").update([...files].sort().map((f) => f[1]).join("\0")).digest("hex") },
  })
}
writeFileSync(join(OUT, "registry.json"), JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: NS, homepage: HOME, items: index }, null, 2) + "\n")
console.log(`${index.length} registry items: ${index.map((i) => i.name).join(", ")}`)
