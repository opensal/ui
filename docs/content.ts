// What the site knows about each item: the registry's own words, where its page is, and its rules.
import items from "../registry/items.json"
import native from "../registry/native-items.json"
import phoneNames from "../registry/phone-names.json"
import rules from "../registry/rules.json"
import tokens from "../tokens/tokens.json"
import known from "./generated/index.json"

export interface Prop { name: string; type: string; required: boolean; about: string }
/** The part of a page that is only fetched for that page. */
export interface Details { parts: { name: string; about: string; props: Prop[] }[]; functions: { name: string; signature: string; about: string }[]; types: { name: string; text: string }[]; code: string | null }
export interface Doc {
  name: string; title: string; description: string; group: string; file: string
  /** Its page on this site. */
  path: string; kind: "web" | "native"
  /** The page of the same thing on the other side: the web, or a phone. */
  twin?: string
  /** A picture of it on a phone. */
  phone?: string
  /** Pictures of a phone app's screens. It has no web version. */
  screens?: { picture: string; name: string }[]
  wide: boolean
  /** Has a pill shape. */
  pill: boolean
  isNew: boolean
}

/** The typefaces a project can choose from. */
export const FACES = { default: tokens.font.default, all: tokens.font.typefaces }
/** Set in registry.config.json once there is something to install. */
export { default as CONFIG } from "../registry.config.json"
/** What each one will never do, in a sentence. Each has a test. */
export const RULES: Record<string, string[]> = rules

/** Blocks whose phone version has another name, or shows more than one. */
const NATIVE: Record<string, string> = phoneNames, HAS_NATIVE = new Set(native.map((n) => n.name)), WEB_NAMES = new Set(items.map((i) => i.name))
const PHONE: Record<string, string> = { "chart-visit-screen": "chartvisit", "chart-story-screen": "chartstory", "chart-body-screen": "chartbody", "call-note-screen": "callnote", "call-picture-screen": "callpicture", "call-board-screen": "callboard", "home-day-screen": "homeday", "home-floor-screen": "homefloor", "home-numbers-screen": "homenumbers", "fill-page-screen": "fillpage", "fill-scale-screen": "fillscale", "fill-body-screen": "fillbody", "sign-paper-screen": "signpaper", "sign-words-screen": "signwords", "sign-together-screen": "signtogether", "dentistry-screen": "dental", "mental-health-screen": "mental", "urology-screen": "urology", "pediatrics-screen": "pediatrics", "surgery-screen": "surgery", "internal-medicine-screen": "internal", "pregnancy-screen": "pregnancy", "gynecology-screen": "gynecology", "patient-summary": "summary", allergies: "allergy", problems: "problems", "reported-medicines": "meds", prescriptions: "meds", booking: "book", intake: "intake", "note-editor": "note", "vitals-entry": "vitals", "lab-results": "result", immunizations: "vaccines", goals: "goals", "care-plan": "care", consent: "consent", "patient-insurance": "patientinsurance", "provider-insurance": "providerinsurance", "provider-enrollment": "providerenrollment", "cms-1500": "cmsform" }
const GROUP = (entry: string) => (/^blocks\//.test(entry) ? "Clinical blocks" : /^main\//.test(entry) ? "Main screens" : /^screens\//.test(entry) ? "Specialty screens" : /^apps\//.test(entry) ? "Health apps" : /^specialty\//.test(entry) ? "Specialty parts" : /^charts\//.test(entry) ? "Charts" : /^clinical\//.test(entry) ? "Clinical components" : /^(shared\/data|lib)\//.test(entry) ? "Data and agents" : /^site\//.test(entry) ? "Website parts" : "Components")
export const GROUPS = ["Components", "Clinical blocks", "Clinical components", "Charts", "Main screens", "Specialty screens", "Specialty parts", "Health apps", "Data and agents", "Website parts"]
const NEW = new Set(["cms-1500", "patient-insurance", "provider-insurance", "provider-enrollment"])
const files = known as Record<string, { file: string; pill: boolean }>, order = (a: Doc, b: Doc) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.title.localeCompare(b.title)
const webPath = (n: string) => `/components/${n}`, phonePath = (n: string) => `/react-native/${n}`

/** Every item for the web. */
export const WEB: Doc[] = items.map((i): Doc => {
  const group = GROUP([i.entry].flat()[0]), twin = NATIVE[i.name] ?? (HAS_NATIVE.has(i.name) ? i.name : undefined)
  return { name: i.name, title: i.title, description: i.description, group, file: files[i.name].file, path: webPath(i.name), kind: "web", twin: twin && phonePath(twin), phone: PHONE[i.name], pill: files[i.name].pill, isNew: NEW.has(i.name) || group === "Website parts", wide: ["Clinical blocks", "Main screens", "Specialty screens", "Specialty parts", "Charts"].includes(group) || ["data-table", "date-range-picker", "resizable", "cms-1500", "patient-insurance", "provider-insurance", "provider-enrollment", "site-bar", "opening-cards", "timed-tabs", "flow-lines", "site-footer"].includes(i.name) }
}).sort(order)
/** Every item for React Native. */
export const PHONES: Doc[] = native.map((n): Doc => {
  const entry = [n.entry].flat(), group = GROUP(entry[0]), web = WEB_NAMES.has(n.name) ? n.name : Object.keys(NATIVE).find((w) => NATIVE[w] === n.name), own = files[WEB_NAMES.has(n.name) ? `native:${n.name}` : n.name]
  const word = n.name.replace(/-app$/, ""), short = word === "weekly-medicine" ? "dose" : word
  return { name: n.name, title: n.title, description: n.description, group, file: own.file, path: phonePath(n.name), kind: "native", twin: web && webPath(web), phone: web && PHONE[web], pill: own.pill, isNew: NEW.has(n.name), wide: false, ...(group === "Health apps" && { screens: entry.map((e) => { const s = /([^/]+)\.tsx$/.exec(e)![1]; return { picture: `${short}${s.replace("-", "")}`, name: s === "check-in" ? "Check in" : s[0].toUpperCase() + s.slice(1) } }) }) }
}).sort(order)
export const DOCS = [...WEB, ...PHONES]
export const sourceOf = (doc: Doc) => `https://github.com/opensal/ui/blob/main/registry/${/^(shared|native)\//.test(doc.file) ? "" : "web/"}${doc.file}`
export const docAt = (path: string) => DOCS.find((d) => d.path === path)
export const count = (list: Doc[], group: string) => list.filter((d) => d.group === group).length
/** Things on the web and things only for phones, each once. */
export const TOTAL = WEB.length + PHONES.filter((p) => p.screens).length

const live = import.meta.glob<{ default: React.ComponentType }>("./examples/*.tsx"), text = import.meta.glob<string>("./examples/*.tsx", { query: "?raw", import: "default" }), pages = import.meta.glob<Details>("./generated/pages/*.json", { import: "default" })
export const example = (name: string) => { const at = `./examples/${name}.tsx`; return at in live ? { load: live[at], source: text[at] } : null }
export const details = (doc: Doc) => pages[`./generated/pages/${doc.kind}-${doc.name}.json`]()
