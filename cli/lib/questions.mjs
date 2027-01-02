// What `create` asks, in order, and what it takes when nobody is asked. Nothing is shown or written here.
import { HOSTS } from "./hosts.mjs"
import { Problem } from "./project.mjs"

/** Extra services. The names are the settings each one needs, and where the README of the app explains them. */
export const EXTRAS = {
  video: { name: "Video visits", by: "LiveKit", keys: ["LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"] },
  cards: { name: "Card payments", by: "Stripe", keys: ["STRIPE_SECRET_KEY", "STRIPE_PUBLISHABLE_KEY", "STRIPE_WEBHOOK_SECRET"] },
  claims: { name: "Insurance claims", by: "Stedi, US only", keys: ["STEDI_API_KEY"] },
  dictation: { name: "Dictation", by: "AssemblyAI", keys: ["ASSEMBLYAI_API_KEY", "ASSEMBLYAI_BAA_SIGNED"] },
}
/** The templates for phones. Only the one that connects to the Full EHR asks for a server. */
export const PHONES = { "provider-app": { name: "Provider app", about: "For doctors, on iPhone and Android", connects: true }, "book-a-doctor": { name: "Book a doctor", about: "People find a doctor and book, on phones and the web" }, "patient-portal": { name: "Patient portal", about: "Visits, results, messages and bills, for patients" } }

/** "my-clinic" is My Clinic. */
export const nameFrom = (folder) => folder.replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/(^| )(\p{Ll})/gu, (_, gap, letter) => gap + letter.toUpperCase()).slice(0, 40).trim() || "My Clinic"
/** com.myclinic.app. A part of an id starts with a letter, and Android takes no hyphens. */
export const idFrom = (name) => { const word = name.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 30); return `com.${/^[a-z]/.test(word) ? word : `app${word}`}.app` }

// Each says what is wrong in plain words, or nothing.
export const wrongName = (t) => (!t.trim() ? "Write a name." : t.trim().length > 40 ? "Use 40 letters or fewer." : /^[\p{L}\p{M}\p{N} .,&'’()-]+$/u.test(t.trim()) ? "" : "Use letters, numbers, spaces and . , & ' ( ) - only.")
export const wrongId = (t) => (/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){1,4}$/i.test(t.trim()) && t.trim().length <= 100 ? "" : "Write it like com.myclinic.app: words with a dot between them, each starting with a letter.")
export const wrongServer = (t) => { try { const u = new URL(t.trim()); return u.protocol === "https:" && !u.username && !u.password && !u.search && !u.hash ? "" : "Write the whole address, like https://ehr.example.com." } catch { return "Write the whole address, like https://ehr.example.com." } }

/** The questions that fit the answers so far. `known` came from flags, so those are not asked. The first choice is the one Enter takes. */
export function questions(answers, known, { folder, typefaces, themes }) {
  const kind = answers.kind ?? "full-ehr", app = Object.hasOwn(PHONES, kind), web = !app || answers.server === "ehr", phone = kind !== "full-ehr", name = answers.name ?? nameFrom(folder)
  const all = [
    { key: "kind", label: "Building", ask: "What are you building?", choices: [["full-ehr", "Full EHR", "A web app for the whole clinic"], ...Object.entries(PHONES).map(([id, p]) => [id, p.name, p.about]), ["both", "Full EHR and Provider app", "A web app and a phone app, with one name and one look"]] },
    PHONES[kind]?.connects && { key: "server", label: "Server", ask: "Which server will the app use?", note: "A phone app needs one for real records. A secret key can’t be kept inside an app.", choices: [["ehr", "Make a Full EHR too", "The app can use it as its server"], ["later", "Decide later", "It opens with made-up patients"]], other: { name: "One I already have", help: "You type its address", ask: "Its address", wrong: wrongServer } },
    { key: "name", label: "Name", ask: "What is it called?", choices: [[name, name, answers.name === undefined ? "From the folder’s name" : ""]], other: { name: "Type another name", help: "", ask: "The name", wrong: wrongName } },
    phone && { key: "id", label: "App id", ask: "What is its id in the app stores?", note: "This can’t change after the first release.", choices: [[answers.id ?? idFrom(name), answers.id ?? idFrom(name), answers.id === undefined ? "From the name" : ""]], other: { name: "Type another id", help: "", ask: "The id", wrong: wrongId } },
    web && { key: "host", label: "Hosting", ask: "Where will it run?", note: "On your own server or in your own account. We never see your password.", choices: [["later", "Decide later", "Run it on this computer for now"], ...Object.entries(HOSTS).map(([id, h]) => [id, h.name, h.about])] },
    { key: "theme", label: "Colors", ask: "Which colors?", note: "Each one has a light and a dark side. You can change it later.", choices: Object.entries(themes).map(([id, t]) => [id, t.name, t.about ?? "Clear blue", t.color.primary?.[0] ?? "#2E6AFF"]) },
    { key: "typeface", label: "Font", ask: "Which font?", choices: Object.entries(typefaces.all).map(([id, f]) => [id, f.name, f.about.split(". ")[0]]) },
    web && { key: "extras", label: "Extras", ask: "Add anything else?", many: true, note: "We write down which settings you need. No keys are asked for here.", choices: Object.entries(EXTRAS).map(([id, x]) => [id, x.name, x.by]) },
  ]
  return all.filter((q) => q && !Object.hasOwn(known, q.key))
}

/** Checks what came as flags. */
export function readFlags(options) {
  const known = {}, take = (flag, key, wrong) => { if (options[flag] === undefined) return; const text = String(options[flag]).trim(), no = wrong(text); if (no) throw new Problem(`--${flag}: ${no}`); known[key] = text }
  take("name", "name", wrongName); take("app-id", "id", wrongId); take("server", "server", wrongServer)
  if (options.host !== undefined) { if (options.host !== "later" && !Object.hasOwn(HOSTS, options.host)) throw new Problem(`"${String(options.host).slice(0, 40)}" is not one of the hosts: ${Object.keys(HOSTS).join(", ")}, or later.`); known.host = options.host }
  if (options.theme !== undefined) known.theme = options.theme
  if (options.typeface !== undefined) known.typeface = options.typeface
  if (options.extras !== undefined) {
    known.extras = [...new Set(options.extras.split(",").map((x) => x.trim()).filter((x) => x && x !== "none"))]
    for (const x of known.extras) if (!Object.hasOwn(EXTRAS, x)) throw new Problem(`"${x.slice(0, 40)}" is not one of the extras: ${Object.keys(EXTRAS).join(", ")}, or none.`)
  }
  return known
}
/** Everything that was not answered. */
export function complete(answers, { folder, typefaces }) {
  const name = answers.name ?? nameFrom(folder)
  return { kind: "full-ehr", server: "later", host: "later", theme: "default", typeface: typefaces.default, extras: [], id: idFrom(name), ...answers, name }
}
/** The answers in words, for the list above the next question and for the end. */
export function inWords(answers, asked) {
  const word = (q) => { const v = answers[q.key]; return q.many ? q.choices.filter(([id]) => v?.includes(id)).map(([, n]) => n).join(", ") || "None" : q.choices.find(([id]) => id === v)?.[1] ?? String(v) }
  return asked.filter((q) => answers[q.key] !== undefined).map((q) => [q.label, word(q)])
}
