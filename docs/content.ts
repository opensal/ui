// What the site knows about each item: the registry's own words, where its page is, and its rules.
import items from "../registry/items.json"
import native from "../registry/native-items.json"
import phoneNames from "../registry/phone-names.json"
import rules from "../registry/rules.json"
import tokens from "../tokens/tokens.json"
import { GROUPS, groupOf as GROUP } from "../mcp/library.mjs"
import known from "./generated/index.json"

export interface Prop { name: string; type: string; required: boolean; about: string }
/** The part of a page that is only fetched for that page. */
export interface Details { parts: { name: string; about: string; props: Prop[] }[]; functions: { name: string; signature: string; about: string }[]; types: { name: string; text: string }[]; code: string | null }
export interface Doc {
  name: string; title: string; description: string; group: string; /** Its part of a long group, such as Dentistry. */ sub?: string; file: string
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
const PHONE: Record<string, string> = { "choice-cards": "choicecards", "visit-list": "visitlist", "done-banner": "donebanner", "insurance-card": "insurancecard", "trend-line": "trendline", "sign-box": "signbox", "waiting-room": "waitingroom", "video-visit": "videovisit", "scene": "scene", "visit-ticket": "visitticket", "care-path": "carepath", "body-places": "bodyplaces", "free-times": "freetimes", "doctor-card": "doctorcard", "plain-result": "plainresult", "dose-list": "doselist", "who-pays": "whopays", "feeling-scale": "feelingscale", "goal-walk": "goalwalk", "intro-page": "intropage", "sample-data": "sampledata", "menu-list": "menulist", "day-list": "daylist", "next-visit": "nextvisit", "inbox": "inbox", "message-thread": "messagethread", "dictation": "dictation", "schedule": "schedule", "patient-finder": "patientfinder", "patient-bar": "patientbar", "vital-tiles": "vitaltiles", "refill-request": "refillrequest", "no-connection": "noconnection", "sign-in-form": "signinform", "second-step": "secondstep", "backup-codes": "backupcodes", "new-password": "newpassword", "code-input": "codeinput", "lock-screen": "lockscreen", "confirm-identity": "confirmidentity", "sign-in-methods": "signinmethods", "connect-hospital": "connecthospital", "app-access": "appaccess", "open-chart": "openchart", "session-ended": "sessionended", "chart-visit-screen": "chartvisit", "chart-story-screen": "chartstory", "chart-body-screen": "chartbody", "call-note-screen": "callnote", "call-picture-screen": "callpicture", "call-board-screen": "callboard", "home-day-screen": "homeday", "home-floor-screen": "homefloor", "home-numbers-screen": "homenumbers", "fill-page-screen": "fillpage", "fill-scale-screen": "fillscale", "fill-body-screen": "fillbody", "sign-paper-screen": "signpaper", "sign-words-screen": "signwords", "sign-together-screen": "signtogether", "dentistry-screen": "dental", "mental-health-screen": "mental", "urology-screen": "urology", "pediatrics-screen": "pediatrics", "surgery-screen": "surgery", "internal-medicine-screen": "internal", "pregnancy-screen": "pregnancy", "gynecology-screen": "gynecology", "patient-summary": "summary", allergies: "allergy", problems: "problems", "reported-medicines": "meds", prescriptions: "meds", booking: "book", intake: "intake", "note-editor": "note", "vitals-entry": "vitals", "lab-results": "result", immunizations: "vaccines", goals: "goals", "care-plan": "care", consent: "consent", "patient-insurance": "patientinsurance", "provider-insurance": "providerinsurance", "provider-enrollment": "providerenrollment", "cms-1500": "cmsform" }
export { GROUPS }
/** The parts of the two longest groups, in reading order. A specialty's screen comes first, then what it is made from. */
const SUBS: Record<string, string[]> = {
  "Patient charts": ["chart-visit-screen", "chart-story-screen", "chart-body-screen"], Dashboards: ["home-day-screen", "home-floor-screen", "home-numbers-screen"], "Video visits": ["call-note-screen", "call-picture-screen", "call-board-screen"],
  Forms: ["form-build-screen", "form-paths-screen", "form-chart-screen", "fill-page-screen", "fill-scale-screen", "fill-body-screen"], Signing: ["sign-fields-screen", "sign-paper-screen", "sign-words-screen", "sign-together-screen"],
  Dentistry: ["dentistry-screen", "treatment-plan-screen", "teeth", "gum-depths", "treatment-plan"], "Mental health": ["mental-health-screen", "questionnaire-screen", "scores", "session-note", "safety-plan"], Urology: ["urology-screen", "diary-entry-screen", "bladder-diary", "flow-test", "result-trend"],
  Pediatrics: ["pediatrics-screen", "milestones-screen", "growth-track", "milestones", "vaccine-grid"], Surgery: ["surgery-screen", "recovery-screen", "day-plan", "surgery-checklist", "operation"], "Internal medicine": ["internal-medicine-screen", "medicine-check-screen", "critical-banner", "problem-table", "medicine-review", "due-list"],
  Pregnancy: ["pregnancy-screen", "pregnancy-home-screen", "pregnancy"], Gynecology: ["gynecology-screen", "cycle-entry-screen", "cycle-chart", "ultrasound", "treatment-choices", "screening-history"], "Every specialty": ["visit", "fact-list"],
}
const PLACE = new Map(Object.entries(SUBS).flatMap(([sub, names]) => names.map((n) => [n, sub] as const)).map(([n, sub], at) => [n, { sub, at }]))
const NEW = new Set(["choice-cards", "visit-list", "done-banner", "insurance-card", "trend-line", "sign-box", "waiting-room", "video-visit", "scene", "visit-ticket", "care-path", "body-places", "free-times", "doctor-card", "plain-result", "dose-list", "who-pays", "feeling-scale", "goal-walk", "intro-page", "sample-data", "menu-list", "day-list", "next-visit", "inbox", "message-thread", "dictation", "schedule", "patient-finder", "patient-bar", "vital-tiles", "refill-request", "no-connection", "sign-in-form", "second-step", "backup-codes", "new-password", "code-input", "lock-screen", "confirm-identity", "sign-in-methods", "connect-hospital", "app-access", "open-chart", "session-ended", "cms-1500", "patient-insurance", "provider-insurance", "provider-enrollment"])
const files = known as Record<string, { file: string; pill: boolean }>, order = (a: Doc, b: Doc) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || (PLACE.get(a.name)?.at ?? 0) - (PLACE.get(b.name)?.at ?? 0) || a.title.localeCompare(b.title)
const webPath = (n: string) => `/components/${n}`, phonePath = (n: string) => `/react-native/${n}`

/** Every item for the web. */
export const WEB: Doc[] = items.map((i): Doc => {
  const group = GROUP([i.entry].flat()[0]), twin = NATIVE[i.name] ?? (HAS_NATIVE.has(i.name) ? i.name : undefined)
  return { name: i.name, title: i.title, description: i.description, group, sub: PLACE.get(i.name)?.sub, file: files[i.name].file, path: webPath(i.name), kind: "web", twin: twin && phonePath(twin), phone: PHONE[i.name], pill: files[i.name].pill, isNew: NEW.has(i.name) || group === "Website parts", wide: ["Screens", "Specialties", "Charts"].includes(group) || /^(blocks|signin|staff)\//.test([i.entry].flat()[0]) || ["data-table", "date-range-picker", "resizable", "cms-1500", "patient-insurance", "provider-insurance", "provider-enrollment", "site-bar", "opening-cards", "timed-tabs", "flow-lines", "site-footer"].includes(i.name) }
}).sort(order)
/** Every item for React Native. */
export const PHONES: Doc[] = native.map((n): Doc => {
  const entry = [n.entry].flat(), group = GROUP(entry[0]), web = WEB_NAMES.has(n.name) ? n.name : Object.keys(NATIVE).find((w) => NATIVE[w] === n.name), own = files[WEB_NAMES.has(n.name) ? `native:${n.name}` : n.name]
  const word = n.name.replace(/-app$/, ""), short = word === "weekly-medicine" ? "dose" : word
  return { name: n.name, title: n.title, description: n.description, group, sub: PLACE.get(n.name)?.sub, file: own.file, path: phonePath(n.name), kind: "native", twin: web && webPath(web), phone: web && PHONE[web], pill: own.pill, isNew: NEW.has(n.name), wide: false, ...(group === "Health apps" && { screens: entry.map((e) => { const s = /([^/]+)\.tsx$/.exec(e)![1]; return { picture: `${short}${s.replace("-", "")}`, name: s === "check-in" ? "Check in" : s[0].toUpperCase() + s.slice(1) } }) }) }
}).sort(order)
export const DOCS = [...WEB, ...PHONES]
export const sourceOf = (doc: Doc) => `https://github.com/opensal/ui/blob/main/registry/${/^(shared|native)\//.test(doc.file) ? "" : "web/"}${doc.file}`
export const docAt = (path: string) => DOCS.find((d) => d.path === path)
/** What goes well with an item: its own part of the group first. */
export function nearOf(doc: Doc, most = 3) {
  const all = (doc.kind === "web" ? WEB : PHONES).filter((d) => d.group === doc.group && d !== doc), own = all.filter((d) => doc.sub && d.sub === doc.sub), rest = all.filter((d) => !own.includes(d)), at = Math.max(0, rest.findIndex((d) => d.title.localeCompare(doc.title) > 0))
  return [...own, ...rest.slice(at), ...rest.slice(0, at)].slice(0, most)
}
export const count = (list: Doc[], group: string) => list.filter((d) => d.group === group).length
/** Things on the web and things only for phones, each once. */
export const TOTAL = WEB.length + PHONES.filter((p) => p.screens).length

const live = import.meta.glob<{ default: React.ComponentType }>("./examples/*.tsx"), text = import.meta.glob<string>("./examples/*.tsx", { query: "?raw", import: "default" }), pages = import.meta.glob<Details>("./generated/pages/*.json", { import: "default" })
export const example = (name: string) => { const at = `./examples/${name}.tsx`; return at in live ? { load: live[at], source: text[at] } : null }
export const details = (doc: Doc) => pages[`./generated/pages/${doc.kind}-${doc.name}.json`]()
