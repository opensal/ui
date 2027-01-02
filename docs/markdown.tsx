// Every page as Markdown, at its own address with .md after it, for an agent that reads the site.
// The words come from the pages themselves, so the two can't say different things. What only works in a browser says so.
import * as React from "react"
import { CodeBlock, CommandLine, CopyButton, type CodeFile } from "@/components/opensal/site/code-block"
import { Icon } from "@/components/opensal/ui/icon"
import tokens from "../tokens/tokens.json"
import { AgentDemo } from "./agent-demo"
import { LEADS } from "./app"
import { AgentLogo, LogoTile } from "./agents"
import { type Details, details, docAt, type Doc, example, FACES, GROUPS, nearOf, PHONES, RULES, sourceOf, WEB } from "./content"
import AllergiesExample from "./examples/allergies"
import { CREATE, PROMISES, SHORT } from "./home/home"
import { TEMPLATE_REASONS } from "./home/parts"
import { EXAMPLES } from "./more-examples"
import build from "./pages/build"
import data from "./pages/data"
import install from "./pages/install"
import mcp, { AgentFlow, SKILLS, TryIt } from "./pages/mcp"
import { Status } from "@/components/opensal/clinical/status"
import { STATUS, type StatusKind } from "@/components/opensal/shared/status"
import design, { ModeDemo, MotionDemo, type One, ownCard, OwnCardDemo, Palette, paletteRows, PickTheme } from "./pages/design"
import { Grids, ICON_SIZES, IconSizes, LAYOUT, Leading, PAIR_ROWS, Pairs, SHAPES, Shapes, SPACE, Spacing, TYPE, TypeScale, WAYS, YesNo } from "./pages/system"
import overview, { COLORS, SiteLookButtons, Swatches, ThemeCards } from "./pages/overview"
import { VisitsSwitch } from "./visits"
import Privacy from "./pages/privacy"
import { RELEASES } from "./pages/releases"
import { LISTS, SECTIONS as TEMPLATE } from "./pages/template"
import { SETUP_PROMPT } from "./prompts"
import { PATHS, PLACES, placeAt, SECTIONS } from "./routes"
import { seo, SITE } from "./seo"
import { TypefaceSamples, TypefaceSwitch } from "./typeface"
import { Code, Command as RunLine, Facts, H2, H3, List, Note, P, Promises, Run, Say } from "./ui"
import { Uses } from "./uses"

/** The Markdown address of a page. */
export const mdOf = (path: string) => `${path === "/" ? "/index" : path}.md`
const full = (href: string) => { if (/^[a-z]+:/.test(href)) return href; const [to, part] = href.split("#"), page = PATHS.includes(to) ? mdOf(to) : to; return `${SITE}${page}${part ? `#${part}` : ""}` }
const link = (words: string, href: string) => `[${words}](${full(href)})`
const lang = (code: string) => (/^(\$ )?(npx|npm|cd|claude|codex|git) /.test(code) ? "bash" : /^\{\s*"/.test(code) ? "json" : /^https?:\S+$/.test(code) ? "text" : /^<html/.test(code) ? "html" : "tsx")
const fence = (code: string, as = lang(code.trim())) => `\`\`\`${as}\n${code.trim()}\n\`\`\``
const bullets = (items: string[]) => items.map((t) => `- ${t}`).join("\n")
const cell = (t: string) => t.replace(/\|/g, "\\|").replace(/\n+/g, " ").trim()
const table = (head: string[], rows: string[][]) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.map(cell).join(" | ")} |`).join("\n")

// ---- A page's own elements, as Markdown ----
type Props = Record<string, unknown> & { children?: React.ReactNode }
const GUIDES: Record<string, () => React.ReactNode> = { ...overview, ...design, ...install, ...mcp, ...build, ...data, "/privacy": Privacy }, HIDDEN = new Set<unknown>([Icon, AgentLogo, LogoTile, CopyButton, AllergiesExample])
/** What needs a browser, and what to read instead. */
const INSTEAD = new Map<unknown, string>([
  [AgentFlow, "The MCP server reads the library and answers Claude Code, Grok Build, VS Code and Codex. It only reads, and changes nothing."],
  [TryIt, "On the page itself you can run each tool. An agent can call the hosted server at https://mcp.opensal.dev."],
  [AgentDemo, "On the page itself a pretend agent fills in a field freely, asks before it sends, and is refused when it tries to acknowledge a result."],
  [TypeScale, table(["Size / leading in px", "Weight", "Tailwind", "For"], TYPE.map(([s, l, w, c, , use]) => [`${s} / ${l}`, String(w), `\`${c}\``, use]))],
  [Leading, "Reading: 16 px words on 24 px lines, 1.5 times the size. A title: 28 px words on 34 px lines, 1.2 times the size."],
  [Spacing, table(["Pixels", "Tailwind", "For"], SPACE.map(([px, step, use]) => [`${px}`, `\`gap-${step}\``, use]))],
  [Grids, table(["Screen", "Width", "Columns", "Edge", "Layout"], LAYOUT)],
  [Shapes, table(["Shape", "Corner", "Class", "For"], SHAPES.map(([name, px, c, use]) => [name, px === 999 ? "Round" : `${px} px`, `\`${c}\``, use]))],
  [IconSizes, table(["Size", "Where"], ICON_SIZES.map(([px, use]) => [`${px} px`, use]))],
  [Pairs, table(["Pair", "Classes", "Light", "Dark", "For"], PAIR_ROWS)],
  [YesNo, table(["Do this", "Not this"], WAYS)],
  [PickTheme, "The numbers below are for the default theme."],
  [ModeDemo, "On the page itself, one result card switches between light and dark."],
  [MotionDemo, "On the page itself, three medicines arrive one after the other, with a switch for less motion."],
  [OwnCardDemo, fence(ownCard)],
  [SiteLookButtons, "(The page has a Customize panel for this.)"],
  [ThemeCards, "Each one has a light and a dark side."],
  [VisitsSwitch, "(The page has a switch for this, and shows your answer.)"],
  [TypefaceSwitch, "(The page has a switch for this.)"],
  [TypefaceSamples, table(["Id", "Typeface", "What it is like"], Object.entries(FACES.all).map(([id, f]) => [`\`${id}\`${id === FACES.default ? " (default)" : ""}`, f.name, `${f.about}.`]))],
  [Swatches, table(["Token", "Light", "Dark"], COLORS.map((c) => { const [light, dark] = (tokens.color as Record<string, string[]>)[c]; return [`\`${c}\``, light, dark] }))],
])
/** Words on one line. */
function inline(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(inline).join("")
  if (!React.isValidElement<Props>(node)) return ""
  const { type, props } = node, inside = () => inline(props.children)
  if (HIDDEN.has(type)) return ""
  // Words that repeat a column's name, for a screen that has no columns.
  if (/\bmd:sr-only\b/.test(String(props.className ?? ""))) return ""
  if (type === Status) return typeof props.children === "string" ? props.children : STATUS[props.kind as StatusKind].label
  if (type === Say) return props.children as string
  if (type === "code") return `\`${inside()}\``
  if (type === "b" || type === "strong") return `**${inside()}**`
  if (type === "a") return link(inside(), String(props.href))
  if (typeof type === "function") return inline((type as (p: Props) => React.ReactNode)(props))
  return inside()
}
const BLOCKS = new Set(["div", "section", "ul", "ol", "li", "p", "h2", "h3", "form"])
/** Parts of a page, one under the other. A part that needs a browser and isn't listed above stops the build. */
function blocks(node: React.ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return []
  if (Array.isArray(node)) return node.flatMap(blocks)
  if (!React.isValidElement<Props>(node)) return [String(node)]
  const { type, props } = node
  if (HIDDEN.has(type)) return []
  const instead = INSTEAD.get(type); if (instead) return [instead]
  if (type === Uses) return ["## What it is made from", bullets((props.names as string[]).map((n) => line(docAt(`/components/${n}`)!)))]
  if (type === H2) return [`## ${props.children as string}`]
  if (type === H3) return [`### ${props.children as string}`]
  if (type === P) return [props.children as string]
  if (type === List || type === Promises) return [bullets(props.items as string[])]
  if (type === Code || type === CommandLine || type === RunLine) return [fence(props.children as string, props.plain ? "text" : undefined)]
  if (type === Run) return [fence(props.children as string, "bash")]
  if (type === CodeBlock) { const code = props.code as string | CodeFile[]; return typeof code === "string" ? [fence(code)] : code.flatMap((f) => [...(f.name ? [`${/\.\w+$/.test(f.name) ? `\`${f.name}\`` : f.name}:`] : []), fence(f.code)]) }
  if (type === Note) { const words = React.isValidElement<Props>(props.action) && props.action.type === CopyButton ? String(props.action.props.text) : ""; return [`> ${inline(props.children)}`, ...(words ? [fence(words, "text")] : [])] }
  if (type === Facts) { const { head, rows } = props as unknown as React.ComponentProps<typeof Facts>; return [table(head, rows.map((r) => [typeof r.name === "string" ? `\`${r.name}\`` : inline(r.name), ...r.cells.map(inline)]))] }
  if (type === Palette) return [table(["Class", "Light", "Dark", "Goes with"], paletteRows(props.colors as One[]))]
  if (type === "ul" || type === "ol") return [bullets(React.Children.toArray(props.children).map((li) => item(li)))]
  if (type === "h2") return [`## ${inline(props.children)}`]
  if (type === "h3") return [`### ${inline(props.children)}`]
  if (type === React.Fragment || (typeof type === "string" && BLOCKS.has(type) && type !== "p")) return blocks(props.children)
  if (typeof type === "string") return [inline(node)].filter((t) => t.trim())
  if (typeof type === "function") return blocks((type as (p: Props) => React.ReactNode)(props))
  return blocks(props.children)
}
/** One line of a list. A card with a heading is its name and then what it says. */
function item(li: React.ReactNode) {
  const parts = React.isValidElement<Props>(li) ? React.Children.toArray(li.props.children) : [li], isHead = (p: React.ReactNode) => React.isValidElement(p) && p.type === "h3", head = parts.find(isHead), rest = parts.filter((p) => p !== head).map(inline).filter((t) => t.trim()).join(" ")
  return head ? `${/^\[/.test(inline(head)) ? inline(head) : `**${inline(head)}**`}: ${rest}` : rest
}

// ---- Pages with words of their own ----
const INSTALL = (d: Doc) => `npx @opensal/ui@latest add ${d.name}`
const line = (d: Doc) => `${link(d.title, d.path)}: ${d.description}`
const listOf = (docs: Doc[]) => GROUPS.flatMap((g) => { const own = docs.filter((d) => d.group === g); return own.length ? [`## ${g}`, bullets(own.map(line))] : [] })
function propsOf({ parts, functions, types }: Details) {
  const shown = parts.filter((p) => p.props.length || p.about)
  return [
    ...(shown.length ? ["## Props", ...shown.flatMap((p) => [`### ${p.name}`, ...(p.about ? [p.about] : []), ...(p.props.length ? [bullets(p.props.map((x) => `\`${x.name}\`${x.required ? " (needed)" : ""}: \`${x.type.replace(/\s+/g, " ")}\`${x.about ? `. ${x.about}` : ""}`))] : [])])] : []),
    ...(functions.length ? ["## Functions", ...functions.flatMap((f) => [`### ${f.name}`, fence(f.signature, "ts"), ...(f.about ? [f.about] : [])])] : []),
    ...(types.length ? ["## Types", "These come with the item. You don't have to write them.", fence(types.map((t) => t.text).join("\n\n"), "ts")] : []),
  ]
}
async function itemPage(d: Doc) {
  const more = await details(d), web = d.kind === "web", source = web ? await example(d.name)?.source() : more.code, twin = d.twin ? docAt(d.twin) : undefined
  const others = await Promise.all((web ? EXAMPLES[d.name] ?? [] : []).map(async ([name, title, detail]) => [`### ${title}`, `${detail} This one is ${link(docAt(`/components/${name}`)!.title, `/components/${name}`)}.`, fence((await example(name)!.source()), "tsx")]))
  return [
    bullets([`Item: \`${d.name}\``, `For: ${web ? "React on the web" : "React Native, with Expo and Uniwind"}`, `Group: ${d.group}`, ...(twin ? [`${web ? "React Native" : "Web"} version: ${link(twin.title, twin.path)}, item \`${twin.name}\``] : []), `Source: ${sourceOf(d)}`]),
    "## Add it", fence(INSTALL(d), "bash"), web ? "Run it in a project where `npx @opensal/ui@latest init` has run. It brings every file and package it needs. The files are yours to change." : "In a project set up for React Native, this adds the phone version.",
    ...(RULES[d.name] ? ["## What it always does", "Each of these has a test. Don't work around them.", bullets(RULES[d.name])] : []),
    ...(source ? ["## Example", fence(source, "tsx")] : []),
    ...(others.length ? ["## More examples", ...others.flat()] : []),
    ...(d.pill ? ["## Shape", "It is a pill unless you say otherwise, and there is nothing to set. For small rounded corners everywhere, wrap the app in `<ShapeProvider shape=\"rounded\">`."] : []),
    ...propsOf(more),
    "## Goes well with", bullets(nearOf(d).map(line)),
  ]
}
const STANDS = "Early release: names and props will change, and no clinician has reviewed the screens yet. Not for live clinical use."
function homePage() {
  return [
    `Build your own health app. Free components, whole screens and a full EHR to start from, for the web and for phones. AI agents can help. A person decides.`, `> ${STANDS}`,
    "## Start", fence("npx @opensal/ui@latest init\nnpx @opensal/ui@latest add allergies lab-results", "bash"), "Or start a whole clinic app:", fence(CREATE, "bash"), "Or paste this into a coding agent:", fence(SETUP_PROMPT, "text"),
    "## What is in it", bullets([`${link("Components for the web", "/components")}: ${WEB.length}, in React with Tailwind CSS.`, `${link("Components for phones", "/react-native")}: ${PHONES.length}, in React Native, thirteen whole health apps among them.`, `${link("The Full EHR template", "/templates/full-ehr")}: a Next.js app with sign-in, patients, visits, telehealth, billing and reports.`, `${link("The Provider app template", "/docs/build/provider-app")}: an Expo app for doctors and other providers, on phones and tablets.`, `${link("An MCP server", "/docs/mcp")}: nine tools that only read, for coding agents.`, "Every record and person in the examples is made up. MIT license."]),
    "## Promises, each with a test", bullets(PROMISES.map(([name, title]) => `${link(title, `/components/${name}`)}: ${SHORT[name]}`)),
    "## Where to go next", ...SECTIONS.flatMap((x) => [`### ${x.title}`, bullets(x.pages.map((p) => `${link(p.title, p.path)}: ${p.detail}`))]),
  ]
}
function templatePage() {
  return [
    "An open source EHR template for Next.js, with sign-in, a patient chart, visits, telehealth, billing and reports. The code is yours, and so are the updates.", "> It is a preview that runs on made-up people. It is not for real patients yet.",
    "## Create it", fence(CREATE, "bash"), `Then read ${link("the guide", "/docs/build/full-ehr-app")} to connect your own records and services. For phones and tablets there are ${link("the provider app", "/docs/build/provider-app")}, ${link("Book a doctor", "/docs/build/book-a-doctor")} and ${link("the Patient portal", "/docs/build/patient-portal")}.`,
    "## Its sections", bullets(TEMPLATE.map((s) => `**${s.name}**: ${s.detail}`)), "## Why it holds up", bullets(TEMPLATE_REASONS.map((r) => `**${r.title}**: ${r.detail}`)), ...LISTS.flatMap((l) => [`## ${l.title}`, bullets(l.items)]),
  ]
}
const releasesPage = () => ["To update a project that already uses it:", fence("npx @opensal/ui@latest update", "bash"), ...RELEASES.flatMap((r) => [`## ${r.version}: ${r.title}`, `Released ${r.date}.`, ...r.intro, bullets(r.points.map((t) => t.replace(/^- /, "")))])]

async function body(path: string): Promise<string[]> {
  const doc = docAt(path); if (doc) return itemPage(doc)
  if (path === "/") return homePage()
  if (path === "/templates/full-ehr") return templatePage()
  if (path === "/components" || path === "/react-native") return [`${path === "/components" ? WEB.length : PHONES.length} items. Add one with \`npx @opensal/ui@latest add <item>\`. The item's name is the end of its address.`, ...listOf(path === "/components" ? WEB : PHONES)]
  if (path === "/releases") return releasesPage()
  return blocks(React.createElement(GUIDES[path]))
}
const titleOf = (path: string) => (path === "/" ? "OpenSal UI" : path === "/templates/full-ehr" ? "Full EHR template" : path === "/react-native" ? "React Native components" : docAt(path)?.title ?? placeAt(path)!.title)

/** A page as Markdown: what it is, its words, and where to go next. */
export async function markdown(path: string) {
  const s = seo(path)!, doc = docAt(path), lead = doc?.description ?? LEADS[path], title = titleOf(path) + (doc?.kind === "native" && doc.twin ? " (React Native)" : "")
  const about = { title, description: s.description, url: SITE + path, ...(doc && { item: doc.name, platform: doc.kind === "web" ? "react" : "react-native", group: doc.group, source: sourceOf(doc) }) }
  return [
    `---\n${Object.entries(about).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n")}\n---`, `# ${title}`, ...(lead ? [lead] : []), ...(await body(path)),
    "---", `Every page of this site as Markdown: ${SITE}/llms.txt. The same library as tools for an agent: https://mcp.opensal.dev (MCP).`,
  ].join("\n\n") + "\n"
}
const HEAD = ["# OpenSal UI", `> The headless EHR UI: React and React Native components for anyone to build their own health app, safely, securely and with AI agents. ${STANDS}`]
/** The index an agent reads first. */
export function llms() {
  const kind = (title: string, docs: Doc[]) => [`## ${title}`, bullets(docs.map(line))]
  return [
    ...HEAD, bullets(["Every page has a Markdown version: put `.md` after its address.", "Add an item with `npx @opensal/ui@latest add <item>`. Its name is the end of its address.", "Only a person signs, consents, acknowledges a critical result, sends a claim or takes a payment. Keep it that way.", "Use made-up patients. Never put a patient's details in a question to a server.", "With MCP, connect https://mcp.opensal.dev, or run `npx -y @opensal/ui@latest mcp`."]),
    "## Start", bullets([["Home", "/", "What it is, and how to start."], ["Components", "/components", "Every item for the web, by group."], ["React Native components", "/react-native", "Every item for phones, by group."], ["Full EHR template", "/templates/full-ehr", "A whole clinic app from one command."], ["Privacy", "/privacy", "What this site collects, and your choice."]].map(([t, p, d]) => `${link(t, p)}: ${d}`)),
    ...SECTIONS.flatMap((x) => [`## ${x.title}`, bullets(x.pages.map((p) => `${link(p.title, p.path)}: ${p.detail}`))]),
    "## Skills", bullets(SKILLS.map((k) => `${link(k.name, `/skills/${k.name}.md`)}: ${k.when}`)),
    ...GROUPS.filter((g) => WEB.some((d) => d.group === g)).flatMap((g) => kind(g, WEB.filter((d) => d.group === g))), ...kind("React Native", PHONES),
    "## Optional", bullets([`[Everything in one file](${SITE}/llms-full.txt): every guide, skill and web item. It is long.`, `[Registry](${SITE}/r/registry.json): the files behind each item, for the shadcn CLI.`, `[Source](https://github.com/opensal/ui): the code, the tests and the license.`]),
  ].join("\n\n") + "\n"
}
/** Everything in one file: guides, skills, then items. A phone version is only here when there is no web one. */
export async function llmsFull(skills: string[]) {
  const pages = ["/docs", ...PLACES.map((p) => p.path).filter((p) => p !== "/docs" && p !== "/releases"), "/templates/full-ehr", ...WEB.map((d) => d.path), ...PHONES.filter((d) => !d.twin).map((d) => d.path)], plain = (t: string) => t.replace(/^---[\s\S]*?\n---\n+/, "").replace(/\n---\n\nEvery page of this site[^\n]*\n$/, "").trim()
  const words = await Promise.all(pages.map(async (p) => `${plain(await markdown(p))}\n\nPage: ${SITE}${mdOf(p)}`)), guidesEnd = pages.findIndex((p) => docAt(p))
  return [...HEAD, ...words.slice(0, guidesEnd), ...skills.map(plain), ...words.slice(guidesEnd)].join("\n\n") + "\n"
}
