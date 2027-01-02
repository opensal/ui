// One file with everything a coding agent can ask about: items, props, examples, rules, sources and skills.
// The MCP server, the docs site and the plain text files all read it, so they can't say different things.
import { groupOf } from "../mcp/library.mjs"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { GROUPS, TOOLS } from "../mcp/library.mjs"
import { readProps } from "./build-props.mjs"

const json = (f) => JSON.parse(readFileSync(f, "utf8")), CONFIG = json("registry.config.json"), ITEMS = json("registry/items.json"), NATIVE = json("registry/native-items.json"), RULES = json("registry/rules.json"), PHONE = json("registry/phone-names.json"), KEYWORDS = json("registry/keywords.json"), PARTS = readProps(), FONT = json("tokens/tokens.json").font, THEMES = { default: { name: "Default", about: "Clear blue on cool grey" }, ...Object.fromEntries(Object.entries(json("tokens/tokens.json").themes).map(([id, t]) => [id, { name: t.name, about: t.about }])) }
const GROUP = groupOf
const sha = (t) => createHash("sha256").update(t).digest("hex"), sources = {}
/** What one build of an item puts in a project. Each file is kept once, under its own hash. */
function build(name) {
  const file = `public/r/${name}.json`
  if (!existsSync(file)) return undefined
  const it = json(file)
  return { item: name, dependencies: [...new Set([...it.dependencies, ...(it.devDependencies ?? [])])], files: it.files.map((f) => { const id = sha(f.content); sources[id] = f.content; return { path: f.target, sha256: id } }) }
}
const main = (it, entry) => `components/${CONFIG.name}/${[entry].flat()[0]}`
/** The example app's files, cut where a comment names an item. */
const DEMO = ["Apps", "Main", "Billing", "SignIn", "Staff", "Daily", "Patients"].map((f) => { const parts = readFileSync(`apps/expo-example/${f}.tsx`, "utf8").split(/^(?=\/\/ [a-z]+(?:-[a-z0-9]+)*\n)/m); return { parts, imports: parts[0].split("\n").filter((l) => l.startsWith("import ")) } })
/** An item's own part of the example app, with only the imports it uses. */
function appExample(name) {
  const file = DEMO.find((d) => d.parts.some((x) => x.startsWith(`// ${name}\n`))), part = file?.parts.find((d) => d.startsWith(`// ${name}\n`)).split(/\nexport const (?:APPS|MAIN|BILLING|SIGN_IN|STAFF|DAILY)/)[0].replace(/^.*\n/, "").trim()
  if (!part) return null
  const used = (w) => new RegExp(`\\b${w}\\b`).test(`${above.join("\n")}\n${part}`), at = (l) => l.replace("./src/native/", `@/components/${CONFIG.name}/`).replace("./src/shared/", `@/components/${CONFIG.name}/shared/`)
  // The made-up people and small helpers it uses from the top of the file, one line each.
  const top = file.parts[0].split("\n"), help = top.filter((l) => /^(?:const|async function|function) /.test(l)), names = (l) => /^(?:const|async function|function) (\w+)/.exec(l)[1], need = (text) => help.filter((l) => new RegExp(`\\b${names(l)}\\b`).test(text)), first = need(part), above = help.filter((l) => first.includes(l) || need(first.join("\n")).includes(l))
  const imports = file.imports.flatMap((l) => { const named = /^(import (?:type )?\{ )(.+?)( \} from .+)$/.exec(l); if (!named) return [l]; const keep = named[2].split(", ").filter((n) => used(n.replace(/^type /, ""))); return keep.length ? [at(named[1] + keep.join(", ") + named[3])] : [] })
  return `${imports.join("\n")}\n\n// What the screen gets around it: room for the status bar and the home bar, and a way to open another screen.\ntype Edges = { top: number; bottom: number; go: (screen: string) => void }\n\n${above.length ? `${above.join("\n")}\n\n` : ""}${part}\n`
}
const items = ITEMS.map((i) => {
  const twin = NATIVE.find((n) => n.name === i.name), example = `docs/examples/${i.name}.tsx`, base = build(`${i.name}-base`)
  return {
    name: i.name, title: i.title, description: i.description, group: GROUP([i.entry].flat()[0]), keywords: KEYWORDS[i.name] ?? "", rules: RULES[i.name] ?? [], main: main(i, i.entry), parts: PARTS[i.name].parts, functions: PARTS[i.name].functions, types: PARTS[i.name].types, phone: PHONE[i.name] ?? null, pill: !!PARTS[i.name].pill,
    example: existsSync(example) ? readFileSync(example, "utf8") : null, builds: { web: build(i.name), ...(base && { "web-base": base }), ...(twin && { native: { ...build(`${i.name}-native`), main: main(twin, twin.entry), ...((e) => e && { example: e })(appExample(i.name.replace(/-screen$/, ""))) } }) },
  }
})
// Some phone screens have no web item of the same name.
for (const n of NATIVE.filter((n) => !ITEMS.some((i) => i.name === n.name))) items.push({ name: n.name, title: `${n.title} (React Native only)`, description: n.description, group: GROUP([n.entry].flat()[0]), keywords: KEYWORDS[n.name] ?? "", rules: RULES[n.name] ?? [], phone: null, pill: false, main: main(n, n.entry), parts: PARTS[n.name]?.parts ?? [], functions: [], types: PARTS[n.name]?.types ?? [], example: appExample(n.name), builds: { native: { ...build(`${n.name}-native`), main: main(n, n.entry) } } })

for (const i of items) if (i.phone && !items.find((x) => x.name === i.phone)?.builds.native) throw new Error(`${i.name} points to ${i.phone}, which has no phone version`)
const SKILLS = "plugin/skills", skills = existsSync(SKILLS) ? readdirSync(SKILLS).sort().map((name) => { const text = readFileSync(join(SKILLS, name, "SKILL.md"), "utf8"); return { name, description: /^description: (.+)$/m.exec(text)[1], text } }) : []
// The docs pages, the templates and the versions, from where the site and the tool read them too.
const ROUTES = readFileSync("docs/routes.ts", "utf8"), guides = ROUTES.split(/(?=\{ title: "[^"]+", file: ")/).slice(1).flatMap((part) => { const section = /title: "([^"]+)"/.exec(part)[1]; return [...part.matchAll(/\{ path: "(\/docs[^"]*)", title: "([^"]+)", icon: \w+, detail: "([^"]+)" \}/g)].map(([, path, title, detail]) => ({ path, title, detail, section })) })
if (guides.length < 25) throw new Error(`Only ${guides.length} guides were found in docs/routes.ts`)
const templates = readdirSync("templates").filter((t) => existsSync(`templates/${t}/template.json`)).map((t) => { const { name, title, version, description, ui, after, notes, folder = "my-clinic" } = json(`templates/${t}/template.json`); return { name, title, version, description, ui, after, notes, folder } })
const releases = readFileSync("CHANGELOG.md", "utf8").split(/^## /m).slice(1).flatMap((r) => { const head = /^(\d+\.\d+\.\d+) \((\d{4}-\d\d-\d\d)\)\n/.exec(r); return head ? [{ version: head[1], date: head[2], text: r.slice(head[0].length).trim() }] : [] })
const catalog = { name: "OpenSal UI", registry: { namespace: CONFIG.name, homepage: CONFIG.homepage, released: CONFIG.released }, themes: THEMES, typefaces: { default: FONT.default, mono: FONT.mono, all: FONT.typefaces }, library: json("cli/package.json").version, guides, templates, releases, items, skills, sources }
const full = { version: sha(JSON.stringify(catalog)).slice(0, 12), ...catalog }, write = (file, text) => { mkdirSync(join(file, ".."), { recursive: true }); writeFileSync(file, text) }
write("dist/mcp/catalog.json", JSON.stringify(full))
write("docs/generated/catalog.json", JSON.stringify(full))
// The newest three, for the front page. A release without a name stops the build.
const NAMES = json("docs/release-titles.json"), month = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[m - 1]} ${d}, ${y}` }
for (const r of releases) if (!NAMES[r.version]) throw new Error(`Give ${r.version} a name in docs/release-titles.json`)
write("docs/generated/news.json", JSON.stringify(releases.slice(0, 3).map(({ version, date }) => ({ version, date: month(date), title: NAMES[version] }))))

// The skills as plain files. The site build writes the rest: every page as Markdown, and llms.txt.
const PUBLIC = "docs/public"
for (const d of ["items", "skills"]) rmSync(join(PUBLIC, d), { recursive: true, force: true })
for (const f of ["llms.txt", "llms-full.txt"]) rmSync(join(PUBLIC, f), { force: true })
for (const s of skills) write(`${PUBLIC}/skills/${s.name}.md`, s.text)
console.log(`catalog: ${items.length} items, ${skills.length} skills, ${Object.keys(TOOLS).length} tools, ${Object.keys(sources).length} source files`)
