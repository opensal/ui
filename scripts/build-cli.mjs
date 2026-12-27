// Puts everything the install tool needs in one file inside its package, taken from the same catalog as the docs and the MCP server.
import { createHash } from "node:crypto"
import { copyFileSync, readFileSync, writeFileSync } from "node:fs"

const catalog = JSON.parse(readFileSync("docs/generated/catalog.json", "utf8")), sha = (t) => createHash("sha256").update(t).digest("hex"), ROOT = `components/${catalog.registry.namespace}/`
// The page itself takes the theme's colors too, or it stays white in dark mode.
const css = readFileSync("registry/web/theme.css", "utf8").trimEnd() + "\n\n@layer base {\n  body {\n    @apply bg-background font-sans text-foreground;\n  }\n}\n", theme = sha(css)
const items = Object.fromEntries(catalog.items.map((i) => [i.name, { name: i.name, title: i.title, description: i.description, group: i.group, keywords: i.keywords, ...(i.phone && { phone: i.phone }), builds: Object.fromEntries(Object.entries(i.builds).map(([target, b]) => [target, { packages: b.dependencies, files: Object.fromEntries(b.files.map((f) => { if (!f.path.startsWith(ROOT)) throw new Error(f.path); return [f.path.slice(ROOT.length), f.sha256] })) }])) }]))
const rest = { items, theme, sources: { ...catalog.sources, [theme]: css } }, version = `${JSON.parse(readFileSync("cli/package.json", "utf8")).version}+${sha(JSON.stringify(rest)).slice(0, 12)}`
writeFileSync("cli/files.json", JSON.stringify({ version, ...rest })); copyFileSync("LICENSE", "cli/LICENSE")
console.log(`install tool: ${Object.keys(items).length} items, version ${version}`)
