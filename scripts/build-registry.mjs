// Builds the shadcn registry in two editions from one source:
//   <item>       on UI SDK, so agents can read and operate it
//   <item>-base  on Base UI, for projects that want the stable base
// and the React Native parts as <item>-native. They install into the same folders, so they are for a phone app's own project.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { basename, dirname, join, normalize } from "node:path"

const { name: NS, homepage: HOME } = JSON.parse(readFileSync("registry.config.json", "utf8"))
const pkg = JSON.parse(readFileSync("package.json", "utf8")), VERSION = { ...pkg.dependencies, ...pkg.devDependencies }
const WEB = "registry/web", OUT = "public/r"
const ITEMS = [
  { name: "button", title: "Button", description: "A button that can require a person's yes, or refuse agents entirely.", entry: "ui/button.tsx", type: "registry:ui" },
  { name: "checkbox", title: "Checkbox", description: "A checkbox with a visible focus ring.", entry: "ui/checkbox.tsx", type: "registry:ui" },
  { name: "field", title: "Field", description: "A labelled text field with help text, and redaction for agents.", entry: "ui/field.tsx", type: "registry:ui" },
  { name: "card", title: "Card", description: "A surface with a title, for one topic.", entry: "ui/card.tsx", type: "registry:ui", shared: true },
  { name: "spinner", title: "Spinner", description: "Shows that something is loading. Still when a person prefers less motion.", entry: "ui/spinner.tsx", type: "registry:ui", shared: true },
  { name: "lab-trend", title: "Lab trend", description: "Results over time against the reference range, with a readout and a table.", entry: "charts/lab-trend.tsx", type: "registry:ui" },
  { name: "status", title: "Clinical status", description: "Seven statuses that always carry a shape and a word.", entry: "clinical/status.tsx", type: "registry:ui", shared: true },
  { name: "clinical-agent", title: "Clinical agent", description: "Agent bridge that fills forms, asks before saving and never signs.", entry: "lib/clinical-agent.ts", type: "registry:lib", sdkOnly: true },
]
const IMPORT = /from "([^"]+)"/g
// Files in registry/shared serve the web and React Native. They install next to the other folders.
const locate = (path) => (path.startsWith("shared/") ? join("registry", path) : join(WEB, path))
const swap = (src, edition) => edition === "base" ? src.replace(/"@ui-sdk\/react\/([a-z-]+)"/g, (whole, part) => existsSync(join(WEB, "base-ui", `${part}.tsx`)) ? `"../base-ui/${part}"` : whole) : src

function collect(entry, edition) {
  const files = new Map(), deps = new Set(), queue = [entry]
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
write({ $schema: "https://ui.shadcn.com/schema/registry-item.json", name: "theme", type: "registry:theme", title: "Theme", description: "Colors, radius and type for light and dark.", cssVars: { theme: block("@theme inline"), light: block(":root"), dark: block(".dark") } })
for (const edition of ["sdk", "base"]) for (const it of ITEMS) {
  if (edition === "base" && (it.sdkOnly || it.shared)) continue
  const { files, deps } = collect(it.entry, edition)
  if (edition === "base" && [...deps].some((d) => d.startsWith("@ui-sdk/"))) throw new Error(`${it.name}-base would still install UI SDK`)
  write({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: edition === "base" ? `${it.name}-base` : it.name, type: it.type,
    title: edition === "base" ? `${it.title} (Base UI)` : it.title, description: it.description,
    dependencies: [...deps].sort().map((d) => `${d}@${VERSION[d]}`), ...([...deps].some((d) => VERSION[`@types/${d}`]) && { devDependencies: [...deps].sort().filter((d) => VERSION[`@types/${d}`]).map((d) => `@types/${d}@${VERSION[`@types/${d}`]}`) }), registryDependencies: [`${HOME}/r/theme.json`],
    files: [...files].sort().map(([path, content]) => ({ path: locate(path), type: /^(lib|shared)\//.test(path) ? "registry:lib" : "registry:ui", target: `components/${NS}/${path}`, content })),
    meta: { sha256: createHash("sha256").update([...files].sort().map((f) => f[1]).join("\0")).digest("hex") },
  })
}
const NATIVE = "registry/native", PHONE = [
  { name: "text", title: "Text", description: "Text in the kit's typeface that picks up its button's color.", entry: "ui/text.tsx" },
  { name: "button", title: "Button", description: "The kit's button, with a touch area of at least 44 points.", entry: "ui/button.tsx" },
  { name: "checkbox", title: "Checkbox", description: "A checkbox with a touch area of 44 points.", entry: "ui/checkbox.tsx" },
  { name: "field", title: "Field", description: "A labelled text field that a screen reader announces with its label and help text.", entry: "ui/field.tsx" },
  { name: "card", title: "Card", description: "A surface with a title, for one topic.", entry: "ui/card.tsx" },
  { name: "status", title: "Clinical status", description: "Seven statuses that always carry a shape and a word.", entry: "clinical/status.tsx" },
  { name: "lab-trend", title: "Lab trend", description: "Results over time against the reference range.", entry: "charts/lab-trend.tsx" },
]
// Comes with every app, or its version is chosen by Expo.
const PLATFORM = { "react-native": null, "react-native-svg": "react-native-svg" }
const phone = JSON.parse(readFileSync("apps/expo-example/package.json", "utf8")).dependencies
for (const it of PHONE) {
  const files = new Map(), deps = new Set(), queue = [it.entry], at = (path) => (path.startsWith("shared/") ? join("registry", path) : join(NATIVE, path))
  while (queue.length) {
    const path = queue.pop()
    if (files.has(path)) continue
    const src = readFileSync(at(path), "utf8").replaceAll('"../../shared/', '"../shared/')
    files.set(path, src)
    for (const [, id] of src.matchAll(IMPORT)) {
      if (id.startsWith(".")) { const base = normalize(join(dirname(path), id)); queue.push([".tsx", ".ts"].map((x) => base + x).find((f) => existsSync(at(f)))) }
      else if (id !== "react" && PLATFORM[id] !== null) deps.add(id in PLATFORM ? id : `${id}@${phone[id]}`)
    }
  }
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
