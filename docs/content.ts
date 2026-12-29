// What the site knows about each item: the registry's own words, its props, its example and its rules.
import items from "../registry/items.json"
import native from "../registry/native-items.json"
import phoneNames from "../registry/phone-names.json"
import rules from "../registry/rules.json"
import tokens from "../tokens/tokens.json"
import props from "./generated/props.json"

export interface Prop { name: string; type: string; required: boolean; about: string }
export interface Doc { name: string; title: string; description: string; group: string; file: string; parts: { name: string; about: string; props: Prop[] }[]; functions: { name: string; signature: string; about: string }[]; types: { name: string; text: string }[]; native?: string; phone?: string; /** Pictures of a phone app's screens. It has no web version. */ screens?: { picture: string; name: string }[]; wide: boolean; /** Has a pill shape. */ pill: boolean }

/** The typefaces a project can choose from. */
export const FACES = { default: tokens.font.default, all: tokens.font.typefaces }

/** Blocks whose phone version has another name, or shows more than one. */
const NATIVE: Record<string, string> = phoneNames
const PHONE: Record<string, string> = { "chart-visit-screen": "chartvisit", "chart-story-screen": "chartstory", "chart-body-screen": "chartbody", "call-note-screen": "callnote", "call-picture-screen": "callpicture", "call-board-screen": "callboard", "home-day-screen": "homeday", "home-floor-screen": "homefloor", "home-numbers-screen": "homenumbers", "fill-page-screen": "fillpage", "fill-scale-screen": "fillscale", "fill-body-screen": "fillbody", "sign-paper-screen": "signpaper", "sign-words-screen": "signwords", "sign-together-screen": "signtogether", "dentistry-screen": "dental", "mental-health-screen": "mental", "urology-screen": "urology", "pediatrics-screen": "pediatrics", "surgery-screen": "surgery", "internal-medicine-screen": "internal", "pregnancy-screen": "pregnancy", "gynecology-screen": "gynecology", "patient-summary": "summary", allergies: "allergy", problems: "problems", "reported-medicines": "meds", prescriptions: "meds", booking: "book", intake: "intake", "note-editor": "note", "vitals-entry": "vitals", "lab-results": "result", immunizations: "vaccines", goals: "goals", "care-plan": "care", consent: "consent", "patient-insurance": "patientinsurance", "provider-insurance": "providerinsurance", "provider-enrollment": "providerenrollment", "cms-1500": "cmsform" }
const GROUP = (entry: string) => (/^blocks\//.test(entry) ? "Clinical blocks" : /^main\//.test(entry) ? "Main screens" : /^screens\//.test(entry) ? "Specialty screens" : /^apps\//.test(entry) ? "Health apps" : /^specialty\//.test(entry) ? "Specialty parts" : /^charts\//.test(entry) ? "Charts" : /^clinical\//.test(entry) ? "Clinical components" : /^(shared\/data|lib)\//.test(entry) ? "Data and agents" : "Components")
export const GROUPS = ["Components", "Clinical components", "Clinical blocks", "Main screens", "Specialty screens", "Specialty parts", "Health apps", "Charts", "Data and agents"]

/** What each one will never do, in a sentence. Each has a test. */
export const RULES: Record<string, string[]> = rules
const known = props as Record<string, { file: string; parts: Doc["parts"]; functions: Doc["functions"]; types: Doc["types"]; native: boolean; pill: boolean }>
/** A phone app and its three screens, by the names of their files. */
const APPS: Doc[] = native.filter((n) => Array.isArray(n.entry) && n.entry[0].startsWith("apps/")).map((n) => {
  const { file, parts, types } = known[n.name], word = n.name.replace(/-app$/, ""), short = word === "weekly-medicine" ? "dose" : word
  return { name: n.name, title: n.title, description: n.description, group: "Health apps", file, parts, functions: [], types, native: n.name, wide: false, pill: false, screens: (n.entry as string[]).map((e) => { const s = /([^/]+)\.tsx$/.exec(e)![1]; return { picture: `${short}${s.replace("-", "")}`, name: s === "check-in" ? "Check in" : s[0].toUpperCase() + s.slice(1) } }) }
})
export const DOCS: Doc[] = [...items.map((i): Doc => {
  const entry = [i.entry].flat()[0], twin = NATIVE[i.name] ?? (native.some((n) => n.name === i.name) ? i.name : undefined), group = GROUP(entry)
  return { name: i.name, title: i.title, description: i.description, group, file: known[i.name].file, parts: known[i.name].parts, functions: known[i.name].functions, types: known[i.name].types, native: twin, phone: PHONE[i.name], pill: known[i.name].pill, wide: ["Clinical blocks", "Main screens", "Specialty screens", "Specialty parts", "Charts"].includes(group) || ["data-table", "date-range-picker", "resizable"].includes(i.name) }
}), ...APPS].sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.title.localeCompare(b.title))

const live = import.meta.glob<{ default: React.ComponentType }>("./examples/*.tsx"), text = import.meta.glob<string>("./examples/*.tsx", { query: "?raw", import: "default" })
export const example = (name: string) => { const at = `./examples/${name}.tsx`; return at in live ? { load: live[at], source: text[at] } : null }
/** Set in registry.config.json once there is something to install. */
export { default as CONFIG } from "../registry.config.json"
