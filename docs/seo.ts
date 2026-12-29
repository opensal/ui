// What a search result and a shared link say about each page. Every title and description is different, and says only what is true.
import { docAt, GROUPS, PHONES, RULES, WEB, type Doc } from "./content"
import { GUIDES, PLACES } from "./routes"
import titles from "./seo-titles.json"

export const SITE = "https://opensal.dev", NAME = "OpenSal UI", GITHUB = "https://github.com/opensal/ui"
export interface Seo { title: string; description: string; /** Shared pictures are one per page. */ picture: string; type: "website" | "article"; data: object[]; /** The same page as Markdown, for an agent. */ text: string }

const PAGES: Record<string, [title: string, description: string]> = {
  "/": ["Open source EHR UI components for React", "Free React and React Native components, clinical screens and a full EHR template to build your own health app. AI agents can help. A person decides."],
  "/components": ["React components for healthcare apps", `Browse ${WEB.length} free React components for health apps: lab results, allergies, CMS-1500 claims, charts, dental and mental health screens, and more.`],
  "/react-native": ["React Native components for health apps", `Browse ${PHONES.length} free React Native components, clinical screens and health app templates for Expo, from a step counter to a CMS-1500 claim form.`],
  "/templates/full-ehr": ["Open source EHR template for Next.js", "Start an EHR from one command: patient charts, scheduling, telehealth, billing, CMS-1500 claims and reports in Next.js. MIT licensed, with sample data."],
  "/docs": ["Get started with React EHR components", "Install OpenSal UI in Next.js, Vite or Expo with one command, add your first clinical component, and connect it to your own patient records."],
  "/docs/full-ehr-app": ["Build an EHR app with Next.js", "Create a complete EHR app with one command, swap in your own records and sign-in, connect video, payments and claims, and keep it up to date."],
  "/docs/coding-agents": ["MCP server for healthcare UI components", "Connect Claude Code, Grok Build (Cursor), VS Code or Codex to the OpenSal UI MCP server, so your agent can look up clinical components and check its work."],
  "/docs/agents-in-your-app": ["Add an AI agent to a healthcare app safely", "Let an AI agent read a screen and fill in a form in your health app. It asks a person before it saves, and it can’t sign, consent or acknowledge a result."],
  "/docs/safety-rules": ["Safety rules for clinical UI components", "What every OpenSal UI component does to keep a clinical screen clear: no color-only status, no silent failures, no answers chosen for a patient."],
  "/docs/your-data": ["Connect React components to an EHR backend", "Connect clinical React components to your own API, ClinikEHR or a mock backend. Keep keys on your server and decide who may see which patient."],
  "/docs/react-native": ["React Native healthcare UI with Expo", "Build a health app in Expo with React Native components: clinical screens, thirteen app templates, motion, light and dark, and 44-point touch areas."],
  "/docs/theming": ["Theme a React healthcare design system", "Change the colors, typeface and shape of your health app in one place, for React and React Native. Light and dark, with contrast checked on every build."],
  "/docs/accessibility": ["Accessible React components for healthcare", "How OpenSal UI works toward WCAG 2.2 AA: keyboard use, screen readers, contrast, charts you can read as tables, reduced motion, and the known gaps."],
  "/releases": ["Release notes and changelog", "What changed in each version of OpenSal UI, in plain words: new clinical components, React Native screens, the Full EHR template and fixes."],
}
/** Adds true sentences until there is enough to read in a search result, and never more than fits. */
function describe(d: Doc) {
  const where = d.kind === "native" ? "React Native and Expo" : "React", same = (t: string) => d.description.toLowerCase().includes(t.toLowerCase().split(" ").slice(0, 4).join(" ")), rule = RULES[d.name]?.find((t) => !same(t))
  let out = d.description.length > 158 ? `${d.description.slice(0, 157).replace(/[,;:]?\s+\S*$/, "")}…` : d.description
  const more = d.kind === "native" ? [`Free and open source, for ${where}.`, rule, "Works in light and dark.", "Copy the code into your app."] : [rule, `Free and open source, for ${where}.`, "With a live example, code and props.", "Copy the code into your app."]
  for (const s of more) if (s && out.length + s.length + 1 <= 158) out += ` ${s}`
  return out
}
const org = { "@type": "Organization", name: "Bettar Platforms, Inc.", url: SITE }
const crumbs = (list: [string, string][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })) })
const listOf = (name: string, docs: Doc[]) => ({ "@context": "https://schema.org", "@type": "CollectionPage", name, mainEntity: { "@type": "ItemList", numberOfItems: docs.length, itemListElement: docs.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.title, url: SITE + d.path })) } })
const pictureOf = (path: string) => `/og/${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}.jpg`

/** Null for an address with no page. */
export function seo(path: string): Seo | null { const s = words(path); return s && { ...s, text: `${path === "/" ? "/index" : path}.md` } }
function words(path: string): Omit<Seo, "text"> | null {
  const doc = docAt(path)
  if (doc) {
    const title = (titles[doc.kind] as Record<string, string>)[doc.name], description = describe(doc), up: [string, string] = doc.kind === "web" ? ["Components", "/components"] : ["React Native", "/react-native"]
    return { title: `${title} | ${NAME}`, description, picture: pictureOf(path), type: "article", data: [crumbs([[NAME, "/"], up, [doc.title, path]]), { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name: title, description, url: SITE + path, codeRepository: GITHUB, programmingLanguage: "TypeScript", runtimePlatform: doc.kind === "web" ? "React" : "React Native", license: "https://opensource.org/license/mit", isAccessibleForFree: true, author: org, isPartOf: { "@type": "SoftwareSourceCode", name: NAME, url: SITE } }] }
  }
  const own = PAGES[path]
  if (!own) return null
  const [title, description] = own, full = `${title} | ${NAME}`, guide = PLACES.find((p) => p.path === path), base = { title: full, description, picture: pictureOf(path), url: SITE + path }
  const data: object[] = path === "/" ? [
    { "@context": "https://schema.org", "@type": "WebSite", name: NAME, url: SITE, description, publisher: org },
    { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name: NAME, description, url: SITE, codeRepository: GITHUB, programmingLanguage: "TypeScript", runtimePlatform: ["React", "React Native"], license: "https://opensource.org/license/mit", isAccessibleForFree: true, author: org },
  ] : path === "/components" ? [crumbs([[NAME, "/"], ["Components", path]]), listOf(title, WEB)] : path === "/react-native" ? [crumbs([[NAME, "/"], ["React Native", path]]), listOf(title, PHONES)]
  : path === "/templates/full-ehr" ? [crumbs([[NAME, "/"], ["Full EHR template", path]]), { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Full EHR template", description, url: SITE + path, applicationCategory: "DeveloperApplication", operatingSystem: "Any", softwareRequirements: "Next.js, Node.js 22 or newer", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: org }]
  : [crumbs([[NAME, "/"], ...(path.startsWith("/docs/") ? [["Docs", "/docs"] as [string, string]] : []), [guide?.title ?? title, path]]), { "@context": "https://schema.org", "@type": "TechArticle", headline: title, description, url: SITE + path, image: SITE + pictureOf(path), author: org, publisher: org, isAccessibleForFree: true }]
  return { title: full, description, picture: base.picture, type: path === "/" || !guide ? "website" : "article", data }
}
export const headline = (path: string) => { const doc = docAt(path); return doc ? (titles[doc.kind] as Record<string, string>)[doc.name] : PAGES[path]?.[0] }
export { GROUPS, GUIDES }
