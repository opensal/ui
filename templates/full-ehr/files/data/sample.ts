import "server-only"

import { isSignature, type Signature } from "@/components/opensal/shared/signature"
import { DOCTOR_STROKES, PATIENT_STROKES } from "./sample-ink"
import { chart } from "./samples/chart"
import { work } from "./samples/work"
import { billing } from "./samples/billing"
import { insurance } from "./samples/insurance"
import { profiles } from "./samples/profiles"
import { reports } from "./samples/reports"
import { settings } from "./samples/settings"
import { tele } from "./samples/tele"
import { team } from "./samples/team"
import type { Source } from "./source"
import type { Arrival, Day, Leaving, Paper, Person, Room, Visit } from "./types"

// Made-up people in a made-up clinic. What you change is kept until the server stops.
const at = (street: string) => `${street}, Exampletown, NY 10001`
const PEOPLE = {
  rowan: { id: "rowan", name: "Rowan Sample", face: "rowan", age: 58, born: "Mar 14, 1968", record: "DEMO-0042", address: at("14 Sample Street"), phone: "555-0142", contact: "Lee Sample, husband, 555-0143" },
  finn: { id: "finn", name: "Finn Mockup", face: "finn", age: 41, born: "Aug 2, 1985", record: "DEMO-0017", address: at("22 Sample Street"), phone: "555-0117", contact: "Not given" },
  maya: { id: "maya", name: "Maya Placeholder", face: "maya", age: 34, born: "Feb 20, 1992", record: "DEMO-0063", address: at("22 Sample Street"), phone: "555-0163", contact: "Not given" },
  iris: { id: "iris", name: "Iris Trial", face: "iris", age: 27, born: "Nov 5, 1999", record: "DEMO-0088", address: at("22 Sample Street"), phone: "555-0188", contact: "Not given" },
  theo: { id: "theo", name: "Theo Demo", face: "theo", age: 6, born: "May 9, 2020", record: "DEMO-0071", address: at("22 Sample Street"), phone: "555-0171", contact: "Ada Demo, mother, 555-0171" },
  esme: { id: "esme", name: "Esme Fixture", face: "esme", age: 45, born: "Oct 1, 1981", record: "DEMO-0029", address: at("22 Sample Street"), phone: "555-0129", contact: "Not given" },
  noor: { id: "noor", name: "Noor Example", face: "noor", age: 67, born: "Jun 30, 1959", record: "DEMO-0035", address: at("22 Sample Street"), phone: "555-0135", contact: "Not given" },
} satisfies Record<string, Person>

const visit = (person: Person, time: string, reason: string, room: string, form: string, state: Visit["state"], stateText: string): Visit => ({ id: `v-${person.id}`, person, time, reason, room, form, state, stateText })
const VISITS: Visit[] = [
  visit(PEOPLE.finn, "9:00", "Blood pressure check", "Room 2", "Form in", "done", "Done"),
  visit(PEOPLE.rowan, "9:30", "Diabetes and blood pressure", "Room 2", "2 to check", "roomed", "Roomed 9:22"),
  visit(PEOPLE.maya, "10:30", "Video, headaches", "Video", "Form in", "waiting", "Waiting"),
  visit(PEOPLE.iris, "11:15", "First visit", "Not yet", "No form", "booked", "Not here"),
  visit(PEOPLE.esme, "1:30", "Iron results", "Not yet", "Form in", "booked", "Booked"),
  visit(PEOPLE.noor, "2:15", "Medicare yearly wellness", "Not yet", "Form in", "booked", "Confirmed"),
]
const ARRIVALS: Omit<Arrival, "checkedIn">[] = [
  { visit: "v-maya", person: PEOPLE.maya, detail: "10:30 video, Dr. Test. Insurance active, form in", minutes: 14, coverage: { plan: "Sample Health HMO", member: "SHH 51882", status: "Active, checked today", copay: "$15", owes: "$0.00" }, forms: [{ name: "Check-in form", detail: "Today, 8:10", state: "signed" }, { name: "Consent to care", detail: "Jun 8", state: "signed" }] },
  { visit: "v-iris", person: PEOPLE.iris, detail: "11:15, Dr. Test. New patient. Needs ID, card and form", minutes: 9, coverage: { plan: "Not checked", member: "Photo needed", status: "Not checked yet", copay: "Not known", owes: "$0.00" }, forms: [{ name: "New patient intake", detail: "Sent Dec 26", state: "to-do" }, { name: "Release of records", detail: "Dec 20", state: "signed" }] },
  { visit: "v-esme", person: PEOPLE.esme, detail: "Early for 1:30, Dr. Test. $25 copay to take", minutes: 6, coverage: { plan: "Sample Health PPO", member: "SHP 009 118 0245", status: "Active, checked today", copay: "$25", owes: "$185.00" }, forms: [{ name: "Check-in form", detail: "Today, 7:52", state: "signed" }] },
  { visit: "v-noor", person: PEOPLE.noor, detail: "Early for 2:15. Ready", minutes: 2, coverage: { plan: "Medicare Part B", member: "1EG4-TE5-MK73", status: "Active, checked today", copay: "20%", owes: "$0.00" }, forms: [{ name: "Medicare wellness questions", detail: "Dec 27", state: "signed" }] },
]
const LEAVING: Leaving[] = [{ visit: "v-finn", person: PEOPLE.finn, detail: "Come back in 6 months. No copay due.", facts: [{ label: "Come back", value: "6 months" }, { label: "Orders", value: "1 refill sent" }, { label: "Referrals", value: "None" }, { label: "To pay", value: "$0.00" }] }]

type Stored = Omit<Paper, "marks"> & { marks: Paper["marks"] }
const papers = (): Record<string, Stored> => ({ "D-3308": {
  id: "D-3308", title: "Consent to a knee injection", person: PEOPLE.rowan, initialsFor: "I have read what can go wrong and had time to ask questions.", initials: null, finished: false,
  parts: [
    { title: "What will happen", text: "Dr. Test will inject medicine into my right knee. It may ease pain and swelling for weeks or months." },
    { title: "What can go wrong", text: "Pain, bleeding, infection, skin changes, and higher blood sugar for a few days. Serious problems are rare." },
    { title: "Other choices", text: "Exercises, tablets, a knee brace, or no treatment." },
    { title: "My choice", text: "I can say no, or change my mind at any time before the injection." },
  ],
  patient: { id: "rowan", name: "Rowan Sample", part: "Patient" }, clinician: { id: "dr-test", name: "Dr. Test", part: "Clinician" },
  marks: { rowan: { signer: "Rowan Sample", signature: { kind: "drawn", strokes: PATIENT_STROKES, ink: "blue" }, at: "2026-12-28T14:02:00Z", when: "Dec 28, 2026, 9:02 AM EST" } },
  events: [{ at: "Dec 28, 8:10 AM", what: "Sent by Nurse Demo" }, { at: "Dec 28, 8:47 AM", what: "Opened by the patient" }, { at: "Dec 28, 9:02 AM", what: "Rowan Sample signed" }],
} })

type State = { checkedIn: Record<string, string>; rooms: Record<string, string>; gone: string[]; papers: Record<string, Stored> }
const place = globalThis as typeof globalThis & { sampleState?: State }
const state = () => (place.sampleState ??= { checkedIn: {}, rooms: {}, gone: [], papers: papers() })
const TIME = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short" }), SHORT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" })
const find = (id: string) => { const p = state().papers[id]; if (!p) throw new Error("No such paper"); if (p.finished) throw new Error("This paper is finished"); return p }
const by = (id: string) => VISITS.find((v) => v.id === id)

function rooms(): Room[] {
  const s = state(), brought = (id: string) => { const v = by(s.rooms[id] ?? ""); return v ? { person: v.person, detail: "Just brought in", minutes: 0, long: false } : null }
  return [
    { id: "1", name: "Room 1", now: { person: PEOPLE.theo, detail: "With Dr. Sample", minutes: 12, long: false } },
    { id: "2", name: "Room 2", now: { person: PEOPLE.rowan, detail: "With Dr. Test", minutes: 19, long: true } },
    { id: "3", name: "Room 3", now: brought("3") }, { id: "4", name: "Room 4", now: brought("4") },
  ]
}

export const sample: Source = {
  ...chart,
  ...work,
  ...tele, ...billing, ...insurance, ...profiles, ...reports, ...settings,
  ...team,
  async findPeople(_who, words) { const want = words.toLowerCase().split(/\s+/).filter(Boolean); return (await chart.patients(_who)).filter((p) => want.every((w) => `${p.name} ${p.record} ${/\d/.test(words) ? p.born : ""}`.toLowerCase().includes(w))).slice(0, want.length ? 8 : 4).map(({ id, name, face, age, born, record }) => ({ id, name, face, age, born, record })) },
  async day(who): Promise<Day> {
    const s = state(), roomOf = (id: string) => Object.keys(s.rooms).find((r) => s.rooms[r] === id)
    const visits = VISITS.map((v): Visit => { const room = roomOf(v.id); return room ? { ...v, room: `Room ${room}`, state: "roomed", stateText: "Roomed" } : s.checkedIn[v.id] && v.state === "booked" ? { ...v, state: "waiting", stateText: "Waiting" } : v })
    const now = visits.find((v) => v.id === "v-rowan")!, next = visits.find((v) => v.id === "v-maya")!
    return {
      greeting: `Good morning, ${who.name}`, date: "Monday, December 28. Six people today.", visits,
      now: { visit: now, where: "With you now, room 2", summary: "58, diabetes and blood pressure.", alert: "Potassium is critical." },
      needs: [
        { id: "potassium", kind: "critical", title: "Critical: potassium 6.2", detail: "Rowan Sample, called 9:05", action: "Act", href: "/orders" },
        { id: "messages", kind: "message", title: "3 patient messages", detail: "Oldest is 40 minutes", action: "Read", href: "/inbox" },
        { id: "refills", kind: "refill", title: "2 refill requests", detail: "Finn has 6 days left", action: "Check", href: "/inbox" },
        { id: "notes", kind: "note", title: "2 visits to finish", detail: "From Wednesday and Thursday", action: "Finish", href: "/inbox" },
        ...(s.papers["D-3308"].finished ? [] : [{ id: "sign", kind: "sign" as const, title: "1 consent to sign", detail: "Rowan Sample, knee injection", action: "Sign", href: "/forms/sign/D-3308" }]),
      ],
      next: { visit: next, summary: "Four headache days this month, down from six. Asks to stop propranolol.", facts: [{ label: "Allergy", value: "Sulfa drugs, rash" }, { label: "Due", value: "Flu vaccine" }] },
      desk: { checkedIn: 9 + Object.keys(s.checkedIn).length, expected: 15, copays: "$60", rooms: rooms(), arrivals: ARRIVALS.filter((a) => !roomOf(a.visit)).map((a) => ({ ...a, checkedIn: !!s.checkedIn[a.visit] })), leaving: LEAVING.filter((l) => !s.gone.includes(l.visit)) },
      clinic: {
        moneyIn: "$9,240", missed: 7, averageWait: 11, formsOnTime: "9 in 10",
        week: [{ day: "Mon", inPerson: 16, video: 5, missed: 1 }, { day: "Tue", inPerson: 19, video: 4, missed: 1 }, { day: "Wed", inPerson: 15, video: 6, missed: 2 }, { day: "Thu", inPerson: 21, video: 4, missed: 1 }, { day: "Fri", inPerson: 13, video: 6, missed: 2 }],
        look: [
          { id: "claims", kind: "claims", title: "3 claims sent back", detail: "$640 waiting on a fix", action: "Open", href: "/insurance" },
          { id: "bills", kind: "bills", title: "5 bills over 60 days", detail: "$1,120 in all", action: "Remind", href: "/billing" },
          { id: "phones", kind: "phone", title: "4 people had no phone number", detail: "All missed their visit", action: "See who", href: "/patients" },
          { id: "thursday", kind: "calendar", title: "Thursday afternoon is half empty", detail: "6 free times", action: "Fill", href: "/calendar" },
        ],
      },
    }
  },
  async checkIn(_who, id, to) { if (!ARRIVALS.some((a) => a.visit === id)) throw new Error("No such visit"); state().checkedIn[id] = to },
  async bringIn(_who, id, room) { const s = state(); if (!by(id) || !rooms().some((r) => r.id === room && !r.now)) throw new Error("That room is not free"); s.rooms[room] = id },
  async checkOut(_who, id) { const s = state(); if (!LEAVING.some((l) => l.visit === id)) throw new Error("No such visit"); if (!s.gone.includes(id)) s.gone.push(id) },
  async paper(_who, id) { return Object.hasOwn(state().papers, id) ? structuredClone(state().papers[id]) : null },
  async initialPaper(_who, id) { const p = find(id); p.initials = p.patient.name.split(" ").map((w) => w[0]).join(""); p.events.push({ at: SHORT.format(new Date()), what: `${p.patient.name} put their initials` }) },
  async signPaper(who, id, signer, signature: Signature) {
    const p = find(id), as = [p.patient, p.clinician].find((x) => x.id === signer), now = new Date()
    if (!as || !isSignature(signature)) throw new Error("This can't be signed")
    // A clinician can only sign as themselves. A patient signs on the clinic's screen, handed to them by who is signed in.
    if (as.id === p.clinician.id && who.id !== as.id) throw new Error("Only the clinician can sign here")
    if (p.marks[as.id]) throw new Error("Already signed")
    p.marks[as.id] = { signer: as.name, signature, at: now.toISOString(), when: TIME.format(now) }; p.events.push({ at: SHORT.format(now), what: `${as.name} signed` })
  },
  async finishPaper(_who, id) { const p = find(id); if (!p.initials || !p.marks[p.patient.id] || !p.marks[p.clinician.id]) throw new Error("Not everybody has signed"); p.finished = true; p.events.push({ at: SHORT.format(new Date()), what: "Finished. A copy went to the patient." }) },
  async savedSignature(who) { return who.id === "dr-test" ? { signature: { kind: "drawn", strokes: DOCTOR_STROKES, ink: "black" }, detail: "Saved by you on Dec 2, 2026" } : null },
}
