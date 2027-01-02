// What a search result and a shared link say about each page. Every title and description is different, and says only what is true.
import { docAt, GROUPS, PHONES, RULES, WEB, type Doc } from "./content"
import { TOOLS_LIST, toolPath } from "./coding-tools"
import { placeAt, sectionOf } from "./routes"
import titles from "./seo-titles.json"

export const SITE = "https://opensal.dev", NAME = "OpenSal UI", GITHUB = "https://github.com/opensal/ui"
export interface Seo { title: string; description: string; /** Shared pictures are one per page. */ picture: string; type: "website" | "article"; data: object[]; /** The same page as Markdown, for an agent. */ text: string; /** The title of a shared link. The name of the site stands beside it, so only the home page repeats it. */ shared: string; /** What the shared picture shows. */ alt: string; /** The part of the site it belongs to. */ section: string }

const PAGES: Record<string, [title: string, description: string]> = {
  "/": ["Open-source healthcare UI components for React", "Free React and React Native components for health apps: patient charts, lab results, scheduling, claims and a full EHR template. Accessible and MIT licensed."],
  "/components": ["React components for healthcare apps", `Browse ${WEB.length} free React components for health apps: lab results, allergies, CMS-1500 claims, charts, dental and mental health screens, and more.`],
  "/react-native": ["React Native components for health apps", `Browse ${PHONES.length} free React Native components, clinical screens and health app templates for Expo, from a step counter to a CMS-1500 claim form.`],
  "/templates/full-ehr": ["Open source EHR template for Next.js", "Start an EHR from one command: patient charts, scheduling, telehealth, billing, CMS-1500 claims and reports in Next.js. MIT licensed, with sample data."],
  "/docs": ["Open source EHR UI library for React", "OpenSal UI is a free, open source EHR UI library: clinical React and React Native components, whole screens and a full EHR template, with AI agents in mind."],
  "/docs/safety-rules": ["Safety rules for clinical UI components", "What every OpenSal UI component does to keep a clinical screen clear: no color-only status, no silent failures, no answers chosen for a patient."],
  "/docs/theming": ["Theme a React healthcare design system", "Choose one of eight color themes or your own, with light, dark, typeface and shape in one place, for React and React Native. Contrast is checked."],
  "/docs/design-system": ["Healthcare design system guide", "A design system for health apps, in pixels: type sizes and leading, spacing, grid, corner shapes, icon rules, color pairs with contrast, and screen patterns."],
  "/docs/colors": ["Healthcare UI color system for React", "Every color token in OpenSal UI, light and dark, with its contrast ratio: clinical status colors, charts, and how to add your own brand in Tailwind CSS."],
  "/docs/dark-mode": ["Dark mode for React healthcare apps", "Add dark mode to a React or Next.js health app with one class: a light, dark and device switch to copy, no white flash, and next-themes if you use it."],
  "/docs/animation": ["Animation in clinical React components", "How to use motion in a health app: timings, arrivals in Tailwind CSS, reduced motion, the Motion library, and why a lab value should never count up."],
  "/docs/composition": ["Compose clinical React components", "Build your own healthcare components from small React parts: cards, statuses, dialogs, links that look like buttons, and rules an AI agent can’t skip."],
  "/docs/accessibility": ["Accessible React components for healthcare", "How OpenSal UI works toward WCAG 2.2 AA: keyboard use, screen readers, contrast, charts you can read as tables, reduced motion, and the known gaps."],
  "/releases": ["Changelog and release notes", "What changed in each version of OpenSal UI, in plain words: new clinical components, React Native screens, the Full EHR template and fixes."],
  "/privacy": ["Privacy: what opensal.dev collects", "What the OpenSal UI website collects and why: analytics start only if you accept, typed words stay hidden, and you can change your choice at any time."],
  "/docs/installation": ["Install React components for healthcare", "Install OpenSal UI with one command, add your first clinical component and keep it up to date. It works in Next.js, Vite and Expo projects."],
  "/docs/installation/nextjs": ["Next.js healthcare components: set up", "Add clinical React components to a Next.js App Router project: setup, server and client components, dark mode, and a safe route for patient records."],
  "/docs/installation/vite": ["Vite and React healthcare components", "Set up OpenSal UI in a Vite and React app: Tailwind CSS 4, the import path, your first clinical component, and why records need a server."],
  "/docs/installation/expo": ["React Native healthcare UI with Expo", "Build a health app in Expo with React Native components: clinical screens, thirteen app templates, motion, light and dark, and 44-point touch areas."],
  "/docs/installation/shadcn": ["shadcn registry for healthcare components", "Add clinical React components from the OpenSal UI registry with the shadcn CLI, on UI SDK or Base UI, and compare it with our own install tool."],
  "/docs/mcp": ["MCP server for healthcare UI components", "Connect Claude Code, Cursor, Codex, Kiro and fifteen other coding tools to the OpenSal UI MCP server, so your agent builds with real clinical components."],
  "/docs/mcp/skills": ["Agent skills for building health apps", "Fifteen free skills for coding agents: build a patient chart or a clinical form, bill an insurer, connect a backend and check the work. Plain Markdown."],
  "/docs/build/full-ehr-app": ["Build an EHR app with Next.js", "Create a complete EHR app with one command, swap in your own records and sign-in, connect video, payments and claims, and keep it up to date."],
  "/docs/build/provider-app": ["Healthcare provider app in React Native", "An Expo app for doctors and other providers, on phones and tablets: charts, critical results, dictation, inbox, refills and calendar, with two-step sign-in."],
  "/docs/build/book-a-doctor": ["Doctor booking app template in React Native", "A free Expo app template to find a doctor and book a visit: search, filters, a map, free times, prices, insurance, reminders and video visits. MIT licensed."],
  "/docs/build/patient-portal": ["Patient portal app template in React Native", "A free Expo patient portal template: visits, online check-in, lab results in plain words, medicines, messages, bills, forms and family access. MIT licensed."],
  "/docs/build/patient-chart": ["Build a patient chart in React", "Build a patient chart in React with allergies, problems and lab results on one page, connected to your own records, for the web and for phones."],
  "/docs/build/intake-forms": ["Patient intake form in React", "Build a patient intake form in React: short questions, pain scales and a body map, with nothing chosen for the patient and nothing lost when a save fails."],
  "/docs/build/video-visits": ["Build a telehealth video visit in React", "Build a telehealth video visit page in React with your notes, the chart and messages beside the call. Bring LiveKit or any other video service."],
  "/docs/build/esignature": ["eSignature component for React", "Add an eSignature to a React health app: drawn or typed, for consent and intake forms, with signing order, plain words and in-person signing."],
  "/docs/build/cms-1500-claims": ["CMS-1500 claim form in React", "Fill in a CMS-1500 claim form in React from your own records, check every box, and turn it into an 837P file, a Stedi claim or a FHIR Claim."],
  "/docs/build/staff-sign-in": ["Staff sign-in for a healthcare app", "Add sign-in to a health app in Next.js: Better Auth on your own Postgres, passkeys, two steps for all staff, rights, automatic lock, and a swap for Clerk."],
  "/docs/build/ai-agents": ["Add an AI agent to a healthcare app safely", "Let an AI agent read a screen and fill in a form in your health app. It asks a person before it saves, and it can’t sign, consent or acknowledge a result."],
  "/docs/data": ["Connect React components to an EHR backend", "Connect clinical React components to your own API or database with one small adapter. Keep keys on your server and decide who may see which patient."],
  "/docs/data/clinikapi": ["ClinikAPI, a headless EHR API for React", "Use ClinikAPI, the headless EHR API, behind your React health app: patients, allergies, problems, prescriptions and booking, with test patients."],
  "/docs/data/clinikapi-nextjs": ["Build an EHR with a headless EHR API", "Build your own EHR in Next.js on ClinikAPI, step by step: a patient chart with allergies, problems, prescriptions and booking, on made-up patients."],
  "/docs/data/fhir": ["Connect React components to a FHIR server", "Read a patient chart from any FHIR R4 server into React, and save allergies, problems, medicines, vaccines, goals and vital signs back, where it is allowed."],
  "/docs/data/smart-on-fhir": ["SMART on FHIR sign-in for React apps", "Launch a React app from inside a hospital’s record system, or sign in from your own site, with SMART on FHIR. Tokens stay on your server."],
  "/docs/data/stedi": ["Stedi eligibility and claims in React", "Check insurance coverage and send professional claims through Stedi from React screens, with ready maps for eligibility, 837P claims and enrollment."],
  ...Object.fromEntries(TOOLS_LIST.map((t) => [toolPath(t), [t.title, t.description] as [string, string]])),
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
export function seo(path: string): Seo | null {
  const s = words(path); if (!s) return null
  const name = headline(path)!, doc = docAt(path)
  return { ...s, text: `${path === "/" ? "/index" : path}.md`, shared: path === "/" ? s.title : name, alt: `The OpenSal UI logo and the words “${name}”, beside ${doc ? `a picture of ${doc.title}` : pictured(path)}.`, section: doc ? (doc.kind === "web" ? "React components" : "React Native components") : (sectionOf(path)?.title ?? NAME) }
}
/** What stands beside the words on the shared picture of a page that isn't an item. scripts/docs-pictures.mjs draws it. */
const pictured = (path: string) => { const tool = TOOLS_LIST.find((t) => toolPath(t) === path); return tool ? `the logos of MCP and ${tool.name}` : path === "/docs/mcp" ? "the MCP logo" : ["/react-native", "/docs/installation/expo"].includes(path) ? "two health apps on phones" : path === "/docs/colors" ? "color swatches" : "a sample from the library, with made-up people" }

function words(path: string): Omit<Seo, "text" | "shared" | "alt" | "section"> | null {
  const doc = docAt(path)
  if (doc) {
    const title = (titles[doc.kind] as Record<string, string>)[doc.name], description = describe(doc), up: [string, string] = doc.kind === "web" ? ["Components", "/components"] : ["React Native", "/react-native"]
    return { title: `${title} | ${NAME}`, description, picture: pictureOf(path), type: "article", data: [crumbs([[NAME, "/"], up, [doc.title, path]]), { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name: title, description, url: SITE + path, codeRepository: GITHUB, programmingLanguage: "TypeScript", runtimePlatform: doc.kind === "web" ? "React" : "React Native", license: "https://opensource.org/license/mit", isAccessibleForFree: true, author: org, isPartOf: { "@type": "SoftwareSourceCode", name: NAME, url: SITE } }] }
  }
  const own = PAGES[path]
  if (!own) return null
  const [title, description] = own, full = `${title} | ${NAME}`, guide = placeAt(path), section = sectionOf(path), up = section?.title === "Overview" || section?.title === "Build" ? undefined : section?.pages[0].path, base = { title: full, description, picture: pictureOf(path), url: SITE + path }
  const data: object[] = path === "/" ? [
    { "@context": "https://schema.org", "@type": "WebSite", name: NAME, url: SITE, description, publisher: org },
    { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name: NAME, description, url: SITE, codeRepository: GITHUB, programmingLanguage: "TypeScript", runtimePlatform: ["React", "React Native"], license: "https://opensource.org/license/mit", isAccessibleForFree: true, author: org },
  ] : path === "/components" ? [crumbs([[NAME, "/"], ["Components", path]]), listOf(title, WEB)] : path === "/react-native" ? [crumbs([[NAME, "/"], ["React Native", path]]), listOf(title, PHONES)]
  : path === "/templates/full-ehr" ? [crumbs([[NAME, "/"], ["Full EHR template", path]]), { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Full EHR template", description, url: SITE + path, applicationCategory: "DeveloperApplication", operatingSystem: "Any", softwareRequirements: "Next.js, Node.js 22 or newer", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: org }]
  : [crumbs([[NAME, "/"], ...(path === "/docs" ? [] : [["Docs", "/docs"], ...(up && up !== path ? [[section!.title, up]] : [])] as [string, string][]), [guide?.title ?? title, path]]), { "@context": "https://schema.org", "@type": "TechArticle", headline: title, description, url: SITE + path, image: SITE + pictureOf(path), author: org, publisher: org, isAccessibleForFree: true }]
  return { title: full, description, picture: base.picture, type: path === "/" || !guide ? "website" : "article", data }
}
export const headline = (path: string) => { const doc = docAt(path); return doc ? (titles[doc.kind] as Record<string, string>)[doc.name] : PAGES[path]?.[0] }
export { GROUPS }
