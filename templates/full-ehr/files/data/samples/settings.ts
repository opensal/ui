import "server-only"

import { randomBytes } from "node:crypto"
import { clinicClock } from "@/lib/day"
import { claims, payments, prescribing, speech, video } from "../connections"
import type { Connection, Place, Priced, Settings, SettingsSource, Snippet } from "../settings"
import { checkPassword, type StaffMember } from "@/lib/session"

const id = () => randomBytes(5).toString("hex"), S = (name: string, code: string, minutes: number, dollars: number, online = false): Priced => ({ id: id(), name, code, minutes, price: dollars * 100, online }), N = (name: string, text: string): Snippet => ({ id: id(), name, text }), R = (name: string, detail: string, kind: Place["kind"]): Place => ({ id: id(), name, detail, kind })
type Stored = Omit<Settings, "connections" | "owner">
const start = (): Stored => ({
  profile: { name: "Dr. Test", email: "dr.test@example.com", phone: "555-0100", npi: "1234567893", license: "NY 000000, until Aug 2027", dea: "On file", about: "Internist, clinic owner" }, first: "/", tell: { messages: true, refills: true, claims: true, morning: false }, away: { on: false, from: "2026-12-31", until: "2027-01-02" },
  signInApp: true, passkeys: [{ id: "k1", name: "Passkey on this Mac", added: "Added October 2" }], passwordChanged: "Changed 3 months ago", devices: [{ id: "d1", name: "Chrome on a Mac", detail: "Main Street, now", here: true, phone: false }, { id: "d2", name: "iPhone", detail: "Yesterday, 6:12 PM", here: false, phone: true }],
  clinic: { name: process.env.APP_NAME || "Example Clinic", phone: "555-0100", address: "1 Main Street, Exampletown, NY 10001", fax: "555-0101", tax: "On file", npi: "1234567893" }, locations: [R("Main Street", "4 rooms, open Monday to Friday", "Location"), R("Riverside", "2 rooms, open Tuesday and Thursday", "Location")], rooms: [R("Room 1", "Exam room, Dr. Sample", "Exam room"), R("Room 2", "Exam room, Dr. Test", "Exam room"), R("Room 3", "Procedures and vaccines", "Procedure room"), R("Room 4", "Exam room, shared", "Exam room")],
  services: [S("Office visit, simple", "99212", 15, 80), S("Office visit, low", "99213", 20, 110, true), S("Office visit, moderate", "99214", 30, 185), S("First visit, moderate", "99204", 45, 210, true), S("Video visit", "99212-95", 15, 95, true), S("EKG", "93000", 10, 50), S("Knee injection", "20610", 20, 140), S("Flu vaccine", "90686", 5, 35, true)],
  hours: [["Monday", "8:30 AM", "5:00 PM"], ["Tuesday", "8:30 AM", "5:00 PM"], ["Wednesday", "8:30 AM", "5:00 PM"], ["Thursday", "10:00 AM", "7:00 PM"], ["Friday", "8:30 AM", "3:00 PM"], ["Saturday", "9:00 AM", "1:00 PM"], ["Sunday", "9:00 AM", "1:00 PM"]].map(([day, from, to], i) => ({ day, from, to, open: i < 5 })),
  templates: [N("Office visit", "History, exam, assessment and plan"), N("Diabetes visit", "Adds A1c, kidney tests, foot and eye exams"), N("Medicare yearly wellness", "Falls, memory, mood, vaccines"), N("Video visit", "Consent, location, who was there")], phrases: [N(".normalheart", "Regular rate and rhythm. No murmur."), N(".kneeexam", "Range of motion, swelling, stability"), N(".stopnsaid", "Avoid ibuprofen, naproxen and similar medicines")], sets: [N("Diabetes visit", "4 orders"), N("High blood pressure", "3 orders"), N("Vaccines due", "From each person’s care gaps")],
  opened: [{ id: "1", initials: "DT", what: "Dr. Test opened a chart", detail: "Record DEMO-0042", at: "9:31", kind: "Charts" }, { id: "2", initials: "FD", what: "Frankie Desk took a payment", detail: "Invoice 1046", at: "9:28", kind: "Payments" }, { id: "3", initials: "ND", what: "Nurse Demo added vitals", detail: "Record DEMO-0042", at: "9:24", kind: "Charts" }, { id: "4", initials: "BT", what: "Bo Trial sent a claim", detail: "Claim C-2212", at: "8:52", kind: "Payments" }, { id: "5", initials: "DS", what: "Dr. Sample signed a note", detail: "Record DEMO-0071", at: "8:40", kind: "Charts" }],
})
const place = globalThis as typeof globalThis & { sampleSettings?: Stored }, state = () => (place.sampleSettings ??= start())
const owns = (who: StaffMember) => who.owner, owner = (who: StaffMember) => { if (!owns(who)) throw new Error("Only an owner can change the clinic") }
/** What is really behind each connection now, so nobody takes a test for the real thing. */
function connected(): Connection[] {
  const c = claims(), p = payments(), v = video(), rx = prescribing(), ears = speech(), how = (test: boolean): Connection["state"] => (test ? "test" : "on")
  return [
    { id: "lab", name: "Example Lab", detail: "Orders out, results in", state: "test", sends: "Orders and patient details", receives: "Results", used: "Today, 9:05" }, { id: "pharmacy", name: "E-prescribing", detail: rx.name, state: how(rx.test), sends: "Prescriptions", receives: "Refill requests", used: "Today, 8:58" },
    { id: "claims", name: "Claims clearinghouse", detail: c.name, state: how(c.test), sends: "Claims and coverage questions", receives: "Answers and payments", used: "Today, 8:52", setup: "STEDI_API_KEY" }, { id: "cards", name: "Card payments", detail: p.name, state: how(p.test), sends: "The invoice number and amount", receives: "Whether it was paid", used: "Today, 9:28", setup: "STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY" }, { id: "video", name: "Video visits", detail: v.name, state: how(v.test), sends: "Picture and sound, during a call", receives: "Picture and sound", used: "Today, 9:10", setup: "LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET" },
    { id: "speech", name: "Dictation on phones", detail: ears?.name ?? "Notes are typed", state: ears ? "on" : "off", sends: "The sound of a visit, after the patient said yes", receives: "The words", used: ears ? "Today, 9:20" : "Never", setup: "ASSEMBLYAI_API_KEY and ASSEMBLYAI_BAA_SIGNED" },
    { id: "vaccines", name: "State vaccine registry", detail: "Checked every night", state: "test", sends: "Vaccines given", receives: "Vaccines from other clinics", used: "Today, 2:00" }, { id: "records", name: "Records from other clinics", detail: "National record exchange", state: "off", sends: "Nothing", receives: "Nothing", used: "Never" },
  ]
}
export const settings: SettingsSource = {
  async clinicCard() { const { clinic: c, locations } = state(); return { name: c.name, phone: c.phone, address: c.address, places: locations.map((p) => ({ name: p.name, detail: p.detail.split(",")[0] })), clinicians: ["Dr. Test", "Dr. Sample", "Nurse Demo"] } },
  async settings(who) { return { ...structuredClone(state()), connections: connected(), owner: owns(who) } },
  async changeSettings(who, x) {
    const s = state(), log = (what: string, detail: string) => { s.opened.unshift({ id: id(), initials: who.initials, what: `${who.name} ${what}`, detail, at: clinicClock().replace(/ [AP]M/, ""), kind: "Settings" }) }
    switch (x.do) {
      case "profile": Object.assign(s.profile, x.profile); return
      case "first": s.first = x.page; return
      case "tell": s.tell[x.what] = x.on; return
      case "away": if (x.away.until < x.away.from) throw new Error("It ends before it starts"); s.away = { ...x.away }; return
      case "sign-out": if (s.devices.some((d) => d.id === x.device && d.here)) throw new Error("That is this device"); s.devices = s.devices.filter((d) => d.id !== x.device); return
      case "no-passkey": s.passkeys = s.passkeys.filter((k) => k.id !== x.id); return
      case "clinic": owner(who); s.clinic = { ...x.clinic }; log("changed the clinic details", "Settings"); return
      case "place": { owner(who); const list = x.kind === "Location" ? s.locations : s.rooms, old = [...s.locations, ...s.rooms].find((p) => p.id === x.id), next = { name: x.name, detail: x.detail, kind: x.kind }; if (x.id && !old) throw new Error("No such place"); if (old) Object.assign(old, next); else list.push({ id: id(), ...next }); log(`${old ? "changed" : "added"} a ${x.kind.toLowerCase()}`, x.name); return }
      case "service": { owner(who); const { id: no, ...next } = x.service, old = s.services.find((p) => p.id === no); if (no && !old) throw new Error("No such service"); if (old) Object.assign(old, next); else s.services.push({ id: id(), ...next }); log(`${old ? "changed" : "added"} a price`, next.name); return }
      case "hours": owner(who); s.hours = structuredClone(x.hours); log("changed the opening hours", "Main Street"); return
      case "snippet": { const old = s[x.list].find((p) => p.id === x.id); if (x.id && !old) throw new Error("No such text"); if (old) Object.assign(old, { name: x.name, text: x.text }); else s[x.list].push({ id: id(), name: x.name, text: x.text }); return }
      case "no-snippet": s[x.list] = s[x.list].filter((p) => p.id !== x.id); return
    }
  },
  async changePassword(who, now, next) { if (next.length < 12 || !(await checkPassword(who, now))) return false; const s = state(); s.passwordChanged = "Changed today"; s.devices = s.devices.filter((d) => d.here); return true },
  async testConnection(_who, no) { const c = connected().find((x) => x.id === no); if (!c || c.state === "off") return { ok: false, said: "It isn’t connected yet." }; return { ok: true, said: c.state === "test" ? "The test service answered. Nothing real is connected." : `${c.detail} is set up.` } },
}
