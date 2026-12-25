// What the site knows about each item: the registry's own words, its props, its example and its rules.
import items from "../registry/items.json"
import native from "../registry/native-items.json"
import props from "./generated/props.json"

export interface Prop { name: string; type: string; required: boolean; about: string }
export interface Doc { name: string; title: string; description: string; group: string; file: string; parts: { name: string; about: string; props: Prop[] }[]; native?: string; phone?: string; wide: boolean }

/** Blocks whose phone version has another name, or shows more than one. */
const NATIVE: Record<string, string> = { "reported-medicines": "medicines", prescriptions: "medicines", "lab-results": "lab-result", sheet: "dialog", navigation: "tab-bar", option: "checkbox" }
const PHONE: Record<string, string> = { "patient-summary": "summary", allergies: "allergy", problems: "problems", "reported-medicines": "meds", prescriptions: "meds", booking: "book", intake: "intake", "note-editor": "note", "vitals-entry": "vitals", "lab-results": "result", immunizations: "vaccines", goals: "goals", "care-plan": "care", consent: "consent" }
const GROUP = (entry: string) => (/^blocks\//.test(entry) ? "Clinical blocks" : /^charts\//.test(entry) ? "Charts" : /^clinical\//.test(entry) ? "Clinical components" : /^(shared\/data|lib)\//.test(entry) ? "Data and agents" : "Components")
export const GROUPS = ["Clinical blocks", "Clinical components", "Charts", "Data and agents", "Components"]

/** What each one will never do, in a sentence. Each has a test. */
export const RULES: Record<string, string[]> = {
  allergies: ["Severity is never chosen for the person.", "A new allergy shows as pending until a clinician accepts it. Until then it can be withdrawn.", "An empty list says to ask. It never says there are none."],
  problems: ["Typed words are not a problem until one is picked from the list, so the code is kept."],
  "reported-medicines": ["A dose like .5 or 5.0 is refused, with the safe way to write it.", "It records what someone takes. It can't order or change a prescription."],
  prescriptions: ["Read only. There is no way to write a prescription."],
  booking: ["A time that was just taken books nothing, and says so."],
  intake: ["Every question needs an answer, and “Not sure” is always one."],
  "note-editor": ["AI text has to be read and marked by a person before the note can be sent.", "There is no way to sign from here. A clinician signs in your own system."],
  "vitals-entry": ["A critical number has to be measured again before it saves, and only a person can say it was.", "Empty means not measured, never zero.", "The ranges come from your clinic. The kit has none."],
  "lab-results": ["Only a person can acknowledge a result, and a critical one needs a note first.", "Only the lab or the clinic can call a result critical."],
  immunizations: ["An expired vial can't be recorded as given.", "The arm is asked for, never assumed."],
  goals: ["A goal is only added once the patient says it is theirs."],
  "care-plan": ["A task nobody owns can't be ticked."],
  consent: ["No answer is possible until the wording has been read to the end, and none is chosen in advance.", "The wording comes from your clinic, with its version. The kit has none.", "Withdrawing takes the same effort as agreeing."],
  status: ["Always a shape and a word, never color alone.", "Critical is the only solid fill."],
  "save-status": ["Every outcome has its own words, and none claims more than happened."],
  button: ["`agentConfirm` shows a person your sentence before an agent's press goes through.", "`personOnly` can't be pressed by an agent at all."],
  "clinical-agent": ["Off until your app switches it on.", "Fills in unsaved fields. Asks a person before every press. Never signs, consents or acknowledges."],
  data: ["Records stay in memory. Nothing is stored or logged.", "It never shows one patient's records under another's name, even on a slow connection."],
  "data-server": ["The context only comes from your `authorize` function, never from the caller.", "A refused patient looks exactly like one that doesn't exist."],
  "data-clinikehr": ["It holds an API key, so it refuses to run in a browser or a phone app.", "A visit is only moved or cancelled for the patient it belongs to."],
  "growth-chart": ["The curves are the CDC's published 2000 values, for ages 2 to 20."],
}
const known = props as Record<string, { file: string; parts: Doc["parts"]; native: boolean }>
export const DOCS: Doc[] = items.map((i) => {
  const entry = [i.entry].flat()[0], twin = NATIVE[i.name] ?? (native.some((n) => n.name === i.name) ? i.name : undefined), group = GROUP(entry)
  return { name: i.name, title: i.title, description: i.description, group, file: known[i.name].file, parts: known[i.name].parts, native: twin, phone: PHONE[i.name], wide: ["Clinical blocks", "Charts"].includes(group) || ["data-table", "date-range-picker", "resizable"].includes(i.name) }
}).sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.title.localeCompare(b.title))

const live = import.meta.glob<{ default: React.ComponentType }>("./examples/*.tsx"), text = import.meta.glob<string>("./examples/*.tsx", { query: "?raw", import: "default" })
export const example = (name: string) => { const at = `./examples/${name}.tsx`; return at in live ? { load: live[at], source: text[at] } : null }
/** Set in registry.config.json once there is something to install. */
export { default as CONFIG } from "../registry.config.json"
