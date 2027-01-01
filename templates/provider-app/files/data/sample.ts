// Made-up people and a made-up sign-in, so the app runs before there is a server. Everything is in memory, and gone when the app closes.
import type { DictatedPart, ThreadMessage } from "@/components/opensal/shared/staff"
import { look } from "@/lib/face"
import type { Door, Staff } from "./door"
import { Refused, type Chart, type Found, type RefillAsk, type Result, type Source, type Thread, type VisitNote } from "./source"

export const DAY = "2026-12-30"
const wait = <T>(it: T, ms = 180) => new Promise<T>((done) => setTimeout(() => done(structuredClone(it)), ms)), now = () => "just now"
/** The tests take the connection away here. */
const net = globalThis as { sampleOffline?: boolean }
const ask = async <T>(it: () => T): Promise<T> => { if (net.sampleOffline) { await wait(0, 60); throw new Refused("OFFLINE") } return wait(it()) }
const lost = () => new Refused("NOT_FOUND"), done = new Map<string, unknown>()
/** The same key gives the same answer, and changes nothing a second time. */
const once = <T>(key: string, work: () => T): T => { if (!done.has(key)) done.set(key, work()); return done.get(key) as T }

// ------------------------------------------------------------ signing in
let staff: Staff | null = null, provedAt = 0, passkeys = [{ id: "phone", name: "Passkey, this phone", detail: "Added December 12" }, { id: "key", name: "Security key", detail: "Added October 2" }], devices = [{ id: "here", name: "This device", detail: "Now", here: true, phone: true }, { id: "mac", name: "Chrome on a Mac", detail: "Main Street, today at 9:10" }]
let half = ""
const ME: Staff = { id: "dr-test", name: "Dr. Test", job: "Internal medicine", clinic: "Example Clinic", place: "Main Street", places: ["Main Street", "Riverside"], email: "dr.test@example.com", lockAfter: 5 }
const enter = () => { staff = { ...ME, email: half || ME.email }; provedAt = Date.now() }, numbers = (code: string, then: () => void) => { if (code === "000000") return "Those numbers aren’t right. Look at your app again."; then(); return undefined }
export const sampleDoor: Door = {
  who: () => ask(() => staff),
  password: (email, password) => ask(() => { half = email; return password === "wrong" ? { wrong: "The email or the password isn’t right." } : { next: email.startsWith("new") ? "set-up" as const : "app" as const } }),
  code: (code) => ask(() => numbers(code, enter)), passkey: () => ask(() => { enter(); return undefined }), backup: (code) => ask(() => { if (!/^[A-Z0-9]{4}-DEMO$/i.test(code)) return "That code isn’t right, or it was used before."; enter(); return undefined }), forgot: () => ask(() => undefined),
  startApp: () => ask(() => ({ link: "otpauth://totp/Example%20Clinic:dr.test@example.com?secret=DEMODEMODEMODEMO&issuer=Example%20Clinic", key: "DEMODEMODEMODEMO" })), finishApp: (code) => ask(() => numbers(code, () => undefined)), makePasskey: () => ask(() => undefined), addPasskey: () => ask(() => { passkeys = [...passkeys, { id: `new-${passkeys.length}`, name: "Passkey, this phone", detail: "Added today" }]; return undefined }),
  backupCodes: () => ask(() => { enter(); return ["4K7P", "9QRT", "B2XW", "H8LM", "T5VC", "M3ZN", "W6GD", "R1JY"].map((c) => `${c}-DEMO`) }),
  unlock: (password) => ask(() => (password === "wrong" ? "That password isn’t right." : undefined)), unlockHere: async () => (await look("Open the app again")) ?? ask(() => undefined), lock: async () => { provedAt = 0 }, prove: (code) => ask(() => numbers(code, () => { provedAt = Date.now() })), proveHere: async () => (await look("Show that it is you")) ?? ask(() => { provedAt = Date.now(); return undefined }),
  choosePlace: (place) => ask(() => { if (staff) staff = { ...staff, place } }), methods: () => ask(() => ({ password: "Changed 3 months ago", passkeys, app: true, devices })),
  removePasskey: (id) => ask(() => { passkeys = passkeys.filter((p) => p.id !== id); return undefined }), signOutDevice: (id) => ask(() => { devices = devices.filter((d) => d.id !== id); return undefined }),
  signOut: async () => { staff = null; provedAt = 0; half = "" },
}
const proven = () => { if (Date.now() - provedAt > 10 * 60_000) throw new Refused("NEEDS_PROOF") }
/** The tests make the last proof an old one. */
export const forgetProof = () => { provedAt = 0 }; (globalThis as { sampleForgetProof?: () => void }).sampleForgetProof = forgetProof

// ------------------------------------------------------------ people
const PEOPLE: Found[] = [
  { id: "rowan", name: "Rowan Sample", born: "14 Mar 1968", recordNumber: "DEMO-0042", detail: "9:40, Room 2", face: "rowan" }, { id: "ada", name: "Ada Example", born: "2 Jul 1981", recordNumber: "DEMO-0051", detail: "10:20, video", hue: "rose", face: "ada" },
  { id: "cleo", name: "Cleo Example", born: "30 Jan 1990", recordNumber: "DEMO-0077", detail: "11:00", hue: "violet", face: "cleo" }, { id: "ben", name: "Ben Placeholder", born: "9 May 1975", recordNumber: "DEMO-0103", hue: "green", face: "ben" },
]
const person = (id: string) => PEOPLE.find((p) => p.id === id) ?? (() => { throw lost() })()
const AGES: Record<string, string> = { rowan: "58 years", ada: "45 years", cleo: "36 years", ben: "51 years" }
let acknowledged: { by: string; when: string; note?: string } | undefined
const none = { line: "Nothing recorded", facts: [] }
const POTASSIUM = [["2026-07-14", "4.4"], ["2026-08-18", "4.6"], ["2026-09-15", "4.5"], ["2026-10-12", "5.0"], ["2026-11-17", "5.3"]].map(([date, value]) => ({ date, value }))
const CHARTS: Record<string, Partial<Chart>> = {
  rowan: {
    trend: { result: "k", title: "Potassium, 6 months", name: "Potassium", unit: "mmol/L", range: { low: 3.5, high: 5.1 }, points: [...POTASSIUM.map((x) => ({ at: `${x.date}T12:00:00`, value: Number(x.value) })), { at: `${DAY}T12:00:00`, value: 6.2, status: "critical", label: "Today" }] },
    allergies: ["penicillin"], vitals: [{ id: "bp", label: "Pressure", value: "136/82", unit: "mmHg", when: "today", status: "high" }, { id: "pulse", label: "Pulse", value: "78", unit: "a minute", when: "today" }, { id: "a1c", label: "HbA1c", value: "7.8", unit: "%", when: "October" }],
    parts: {
      problems: { line: "High blood pressure, diabetes, 1 more", facts: [{ id: "bp", title: "High blood pressure", detail: "I10", value: "Since 2017" }, { id: "dm", title: "Type 2 diabetes", detail: "E11.9", value: "Since 2019" }, { id: "ckd", title: "Kidney disease, stage 3a", detail: "N18.31", value: "Since 2024" }] },
      medicines: { line: "4, one reported by the patient", facts: [{ id: "lis", title: "Lisinopril 20 mg", detail: "One tablet, every morning" }, { id: "met", title: "Metformin 500 mg", detail: "One tablet, twice a day with food" }, { id: "ator", title: "Atorvastatin 20 mg", detail: "One tablet, at night" }, { id: "ibu", title: "Ibuprofen 400 mg", detail: "When it hurts. Reported by the patient", status: { kind: "pending" } }] },
      results: { line: "2 from today", facts: [{ id: "k", title: "Potassium", detail: "Today, 7:40 AM", value: "6.2 mmol/L", status: { kind: "critical" } }, { id: "na", title: "Sodium", detail: "Today, 7:40 AM", value: "139 mmol/L", status: { kind: "normal" } }] },
      visits: { line: "Last on December 2", facts: [{ id: "v1", title: "Blood pressure", detail: "Dr. Test, December 2", value: "Signed" }, { id: "v2", title: "Diabetes check", detail: "Dr. Test, October 12", value: "Signed" }] },
      documents: { line: "2", facts: [{ id: "d1", title: "Consent to treatment", detail: "January 8", value: "Signed" }, { id: "d2", title: "Letter from the eye clinic", detail: "September 20" }] },
    },
  },
  ada: { allergies: "none", vitals: [{ id: "bp", label: "Pressure", value: "124/78", unit: "mmHg", when: "April" }, { id: "a1c", label: "HbA1c", value: "6.9", unit: "%", when: "October" }, { id: "weight", label: "Weight" }], parts: { problems: { line: "Type 2 diabetes", facts: [{ id: "dm", title: "Type 2 diabetes", detail: "E11.9", value: "Since 2021" }] }, medicines: { line: "1", facts: [{ id: "met", title: "Metformin 500 mg", detail: "One tablet, twice a day with food" }] }, results: none, visits: { line: "Last on April 28", facts: [{ id: "v1", title: "Diabetes check", detail: "Dr. Test, April 28", value: "Signed" }] }, documents: none } },
}
const chartOf = (id: string): Chart => { const p = person(id), c = CHARTS[id]; return { id, name: p.name, age: AGES[id], recordNumber: p.recordNumber!, face: p.face, vitals: [], parts: { problems: none, medicines: none, results: none, visits: none, documents: none }, ...c, ...(id === "rowan" && !acknowledged && { alert: { result: "k", title: "Potassium 6.2 mmol/L", detail: "Up from 5.3 in November. Taken today, 7:40 AM." } }) } }

// ------------------------------------------------------------ work
const NOTE: DictatedPart[] = [{ id: "says", title: "What they say", text: "" }, { id: "found", title: "What you found", text: "" }, { id: "plan", title: "Assessment and plan", text: "" }]
const notes: Record<string, VisitNote> = {}
const noteOf = (id: string) => (notes[id] ??= { patient: id, name: person(id).name, parts: structuredClone(NOTE) })
const talk = (id: string, text: string, at: string, more?: Partial<ThreadMessage>): ThreadMessage => ({ id, day: "Today", text, at, ...more })
const threads: Thread[] = [
  { id: "ada", kind: "patient", patient: "ada", name: "Ada Example", detail: "45 years, diabetes", preview: "And is it fine with my allergy tablets?", when: "9:33", unread: 1, hue: "rose", face: "ada", suggestions: ["Yes, they go together.", "Let me check and write back."], messages: [talk("1", "Good morning Dr. Test. Can I take the new tablets with food?", "9:22 AM"), talk("2", "Yes. Take one with breakfast and one with dinner.", "9:31 AM", { mine: true, state: "read" }), talk("3", "Thank you! And is it fine with my allergy tablets?", "9:33 AM")] },
  { id: "lab", kind: "result", patient: "rowan", name: "City Lab", preview: "Potassium 6.2, Rowan Sample", when: "9:10", unread: 1, urgent: true, messages: [], place: { to: "result", id: "k", patient: "rowan" } },
  { id: "cleo", kind: "patient", patient: "cleo", name: "Cleo Example", detail: "36 years, new patient", preview: "Thank you! See you at 11.", when: "8:47", hue: "violet", face: "cleo", messages: [talk("1", "Please bring your list of medicines.", "8:40 AM", { mine: true, state: "read" }), talk("2", "Thank you! See you at 11.", "8:47 AM")] },
  { id: "pharmacy", kind: "refill", patient: "ada", name: "Main Street Pharmacy", preview: "Refill request, metformin", when: "8:30", unread: 1, messages: [], place: { to: "refill", id: "metformin", patient: "ada" } },
  { id: "team", kind: "team", name: "Nurse Demo", detail: "Main Street", preview: "Room 4 is ready for the ECG", when: "8:12", messages: [talk("1", "Room 4 is ready for the ECG", "8:12 AM")] },
]
const refill: RefillAsk = { id: "metformin", patient: "ada", name: "Ada Example", from: "Asked by Main Street Pharmacy", refill: { medicine: "Metformin 500 mg", directions: "One tablet, twice a day with food", amount: "180 tablets", refills: 1, lastGiven: "October 1, for 90 days" }, checks: [{ id: "allergy", label: "No allergy to it", detail: "Allergies checked today", status: "normal", word: "Fine" }, { id: "kidneys", label: "Kidneys, eGFR 74", detail: "October 12", status: "normal" }, { id: "seen", label: "Last seen 8 months ago", detail: "Your clinic asks for every 6", status: "high", word: "Late" }] }
const result = (id: string): Result => {
  if (id !== "k" && id !== "na") throw lost()
  const k = id === "k", p = person("rowan")
  return { id, patient: "rowan", name: p.name, recordNumber: p.recordNumber!, summary: k ? "Rising since October." : undefined, earlier: k ? POTASSIUM : [{ date: "2026-10-12", value: "141" }, { date: "2026-11-17", value: "140" }], panel: { id: k ? "chem-k" : "chem-na", name: "Blood chemistry", shortName: "chemistry", date: DAY, taken: "Taken today, 7:40 AM", results: [k ? { id, name: "Potassium", value: "6.2", unit: "mmol/L", critical: true, range: { low: 3.5, high: 5.1 } } : { id, name: "Sodium", value: "139", unit: "mmol/L", range: { low: 135, high: 145 } }], ...(k && acknowledged && { acknowledged }) } }
}
const seen = (id: string) => { const t = threads.find((x) => x.id === id); if (t) { t.unread = undefined; t.urgent = undefined } }

export const sample: Source = {
  today: () => ask(() => ({
    hello: "Good morning", date: "Wednesday, December 30", next: { when: "Next, in 12 minutes", patient: "rowan", name: "Rowan Sample", reason: "Blood pressure, 20 minutes, Room 2", face: "rowan" },
    visits: [{ id: "1", patient: "ben", time: "09:00", name: "Ben Placeholder", reason: "Knee pain", place: "Room 1", state: "done", hue: "green", face: "ben" }, { id: "2", patient: "rowan", time: "09:40", name: "Rowan Sample", reason: "Blood pressure", place: "Room 2", state: "next", face: "rowan" }, { id: "3", patient: "ada", time: "10:20", name: "Ada Example", reason: "Diabetes check", video: true, hue: "rose", face: "ada" }, { id: "4", patient: "cleo", time: "11:00", name: "Cleo Example", reason: "First visit", hue: "violet", face: "cleo" }],
    needs: [...(acknowledged ? [] : [{ id: "k", kind: "result" as const, title: "Potassium 6.2, Rowan Sample", detail: "From the lab, 9:10 AM", critical: true, place: { to: "result" as const, id: "k", patient: "rowan" } }]), ...(refill.answered ? [] : [{ id: "refill", kind: "refill" as const, title: "Refill for Ada Example", detail: "Metformin 500 mg", place: { to: "refill" as const, id: "metformin", patient: "ada" } }]), ...(notes.ben?.signed ? [] : [{ id: "note", kind: "note" as const, title: "Note for Ben Placeholder", detail: "Not signed yet", place: { to: "visit" as const, id: "ben", patient: "ben" } }])],
  })),
  inbox: () => ask(() => threads), read: (id) => ask(() => { const t = threads.find((x) => x.id === id); if (t && !t.place) seen(id) }),
  send: (id, text, o) => ask(() => once(o.idempotencyKey, () => { const t = threads.find((x) => x.id === id); if (!t) throw lost(); t.messages.push(talk(String(t.messages.length + 1), text, "Now", { mine: true, state: "sent" })); t.preview = text; t.when = "Now"; t.unread = undefined })),
  refill: (id) => ask(() => { if (id !== refill.id) throw lost(); return refill }),
  answerRefill: (id, a, o) => ask(() => { if (id !== refill.id) throw lost(); proven(); return once(o.idempotencyKey, () => { seen("pharmacy"); return (refill.answered = a.answer === "approved" ? `Approved by ${ME.name}, ${now()}.` : `Declined by ${ME.name}, ${now()}. ${a.reason}`) }) }),
  calendar: (day) => ask(() => ({
    start: "09:00", end: "14:00", ...(day === DAY && { now: "09:28" }), columns: [{ id: "test", name: "Dr. Test", hue: "amber", face: "test" }, { id: "sample", name: "Dr. Sample", hue: "green" }, { id: "nurse", name: "Nurse Demo", hue: "violet" }],
    visits: day !== DAY ? [] : [{ id: "1", patient: "ben", column: "test", start: "09:00", minutes: 40, name: "Ben Placeholder", detail: "knee pain", state: "done" }, { id: "2", patient: "rowan", column: "test", start: "09:40", minutes: 40, name: "Rowan Sample", detail: "blood pressure", hue: "blue" }, { id: "3", patient: "ada", column: "test", start: "10:20", minutes: 40, name: "Ada Example", detail: "by video", hue: "violet" }, { id: "4", patient: "cleo", column: "test", start: "11:00", minutes: 60, name: "Cleo Example", detail: "first visit", hue: "green" }, { id: "5", column: "test", start: "12:00", minutes: 60, name: "Lunch", blocked: true }, { id: "6", column: "test", start: "13:00", minutes: 40, name: "Team meeting", detail: "Room 3", hue: "amber" }, { id: "7", column: "sample", start: "09:00", minutes: 60, name: "Finn Demo", detail: "yearly check", state: "done" }, { id: "8", column: "sample", start: "10:20", minutes: 40, name: "Mia Test", detail: "vaccines", hue: "green" }, { id: "9", column: "sample", start: "10:40", minutes: 40, name: "Sam Sample", detail: "results", hue: "rose" }, { id: "10", column: "nurse", start: "09:20", minutes: 40, name: "Blood pressure checks", detail: "Room 4", hue: "rose" }, { id: "11", column: "nurse", start: "10:40", minutes: 80, name: "Blood draws", detail: "6 people", hue: "amber" }],
  })),
  findPatients: (words) => ask(() => PEOPLE.filter((p) => `${p.name} ${p.born} ${p.recordNumber}`.toLowerCase().includes(words.toLowerCase()))), knownPatients: () => ask(() => [{ title: "Today", patients: PEOPLE.slice(0, 3) }, { title: "Opened lately", patients: PEOPLE.slice(3) }]),
  chart: (id) => ask(() => chartOf(id)), result: (patient, id) => ask(() => { if (patient !== "rowan") throw lost(); return result(id) }),
  acknowledge: (patient, id, did, o) => ask(() => { if (patient !== "rowan" || id !== "k") throw lost(); return once(o.idempotencyKey, () => { seen("lab"); return (acknowledged = { by: ME.name, when: now(), ...(did && { note: did }) }) }) }),
  note: (id) => ask(() => noteOf(id)), saveNote: (id, parts) => ask(() => { const n = noteOf(id); if (n.signed) throw new Refused("NOT_ALLOWED"); n.parts = structuredClone(parts) }), agreed: (id) => ask(() => { person(id) }),
  signNote: (id, parts, o) => ask(() => { proven(); if (parts.some((p) => p.written && p.text.trim()) || !parts.some((p) => p.text.trim())) throw new Refused("NOT_ALLOWED"); return once(o.idempotencyKey, () => { const n = noteOf(id); n.parts = structuredClone(parts); return (n.signed = `Signed by ${ME.name}, ${now()}.`) }) }),
}
/** What a speech service would send back while somebody talks. */
export const SPOKEN = [
  { heard: "I get headaches, since October or so.", part: "says", text: "Headaches since October." }, { heard: "They are worse after a long day. I take the lisinopril every morning, and ibuprofen when it hurts.", part: "says", text: "Headaches since October, worse after long days. Takes lisinopril every morning, and ibuprofen for pain." },
  { heard: "Your pressure is 136 over 82, and I see no swelling.", part: "found", text: "Pressure 136/82, pulse 78. No swelling." }, { heard: "Please stop the lisinopril today. We take blood again now, and do an ECG.", part: "plan", text: "Potassium is 6.2. Stop lisinopril and ibuprofen today. Repeat the test and an ECG this morning." },
]
