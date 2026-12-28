import "server-only"

import { randomBytes, timingSafeEqual } from "node:crypto"
import { video } from "../connections"
import type { Mark } from "../chart"
import type { NoShow, Guest, License, Ready, Recording, RoomChat, Safe, Said, Shared, TeleRule, TeleSource, VideoVisit } from "../tele"
import type { Who } from "../work"
import { get } from "./chart"

type By<T> = Omit<T, "patient"> & { patient: string }
type Inside = { id: string; patient: string; what: string; at: string; with: string; here: boolean; waited: string; joined: string; code: string; opened: string; locked: boolean; wants: string[]; home: { name: string; value: string; when: string }[]; homeKept: boolean; consent: string; copay: string; interpreter: string; chat: RoomChat[]; said: Said[]; hearing: boolean; draft: string; started: number | null; ended: number | null; safe: Safe; recording: boolean; recorded: boolean; guests: Guest[]; shared: Shared | null; help: string | null; quality: string | null; late: string | null; keys: string[]; stage: "agree" | "camera" | "waiting"; tries: number }
type State = { visits: By<VideoVisit>[]; rooms: Record<string, Inside>; recordings: By<Recording>[]; rules: Record<TeleRule, boolean>; words: string; noShow: NoShow; licenses: License[]; next: number }
const who = (patient: string): Who => { const { id, name, face, born, record } = get(patient); return { id, name, face, born, record } }
const ok = (text: string): Mark => ({ level: "ok", text }), wait = (text: string): Mark => ({ level: "pending", text })
const ready = (form: [string, boolean], agree: [string, boolean], camera: [string, boolean], coverage: [string, boolean], copay: [string, boolean]): Ready[] => [["form", "Check-in form", form], ["agree", "Agreement to video", agree], ["camera", "Camera and sound", camera], ["coverage", "Coverage", coverage], ["copay", "Copay", copay]].map(([f, name, [detail, done]]) => ({ for: f, name, detail, ok: done }) as Ready)
const code = () => { const a = randomBytes(6).toString("hex").toUpperCase(); return `${a.slice(0, 4)}-${a.slice(4, 8)}-${a.slice(8)}` }
const CLOCK = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }), clock = (at = Date.now()) => CLOCK.format(at)
const empty = (v: { id: string; patient: string; what: string; at: string; with: string }, more: Partial<Inside> = {}): Inside => ({ ...v, here: false, waited: "Link not opened yet", joined: "Not joined", code: code(), opened: "Not yet", locked: false, wants: [], home: [], homeKept: false, consent: "No form on file. Ask on the call", copay: "Copay not checked", interpreter: "Not asked for", chat: [], said: [], hearing: false, draft: "Seen by video today.", started: null, ended: null, safe: { others: "Nobody" }, recording: false, recorded: false, guests: [], shared: null, help: null, quality: null, late: null, keys: [], stage: "agree", tries: 0, ...more })
const chat = (from: string, words: string, at: string, more: Partial<RoomChat> = {}): RoomChat => ({ id: randomBytes(4).toString("hex"), from, ours: from === "You", words, at, ...more })
function start(): State {
  const visits: By<VideoVisit>[] = [
    { id: "maya", group: "today", patient: "maya", what: "Headaches, 30 minutes", at: "10:30", with: "Dr. Test", mark: ok("In the waiting room"), now: "Waiting since 10:16", ready: ready(["In, nothing new", true], ["Signed Dec 2", true], ["Tested today, both work", true], ["Active, checked 8:02", true], ["$15 paid online", true]) },
    { id: "ben", group: "today", patient: "ben", what: "Ear pain, with his mom", at: "12:00", with: "Dr. Sample", mark: wait("Link sent"), now: "Link not opened", ready: ready(["Sent, not started", false], ["A parent must sign", false], ["Not tested yet", false], ["Active, checked 8:02", true], ["$30 due", false]) },
    { id: "finn", group: "soon", patient: "finn", what: "Blood pressure, 20 minutes", at: "Tomorrow, 9:00", with: "Dr. Test", mark: wait("Link sent"), now: "Reminder goes out today at 5:00", ready: ready(["In", true], ["Signed Oct 14", true], ["Not tested yet", false], ["Active", true], ["$30 due", false]) },
    { id: "noor", group: "soon", patient: "noor", what: "Results, 15 minutes", at: "Jan 6, 11:00", with: "Dr. Test", mark: ok("Camera tested"), now: "Her daughter may join", ready: ready(["In", true], ["Signed Dec 27", true], ["Tested Dec 27", true], ["Medicare, active", true], ["Nothing due now", true]) },
    ...([["maya", "Migraine, 20 minutes", "Dec 2", "Dr. Test", "20 minutes, 2:00 to 2:20", "Video", "Good", "Home, New York", "99212, place 10, modifier 95", "Not recorded", "Signed Dec 2"], ["esme", "Low iron, 22 minutes", "Dec 1", "Dr. Test", "22 minutes, 9:30 to 9:52", "Video", "Froze twice", "Work, New York", "99213, place 02, modifier 95", "Recorded, she agreed", "Signed Dec 1"], ["theo", "Asthma plan, 18 minutes", "Nov 20", "Dr. Sample", "18 minutes, 4:10 to 4:28", "Sound only", "Dropped, then by phone", "Home, New York", "99213, place 10, modifier 93", "Not recorded", "Signed Nov 20"]] as const).map(([patient, what, at, w, length, how, quality, place, billed, recording, note], i): By<VideoVisit> => ({ id: `past-${i}`, group: "past", patient, what, at, with: w, mark: ok("Closed"), now: "", ready: [], past: { length, how, quality, place, billed, recording, note } })),
  ]
  const room = (id: string, more: Partial<Inside>) => { const v = visits.find((x) => x.id === id)!; return empty({ id, patient: v.patient, what: v.what, at: v.at, with: v.with }, more) }
  return {
    visits, words: "Your clinician will be with you soon. Keep this page open.", next: 1,
    rules: { ask: true, late: true, link: true, remind: true, camera: true, agree: true, where: true, captions: false, drafts: true, record: false, phone: true, expire: true },
    noShow: { wait: "10 minutes", then: "Call them" },
    licenses: [{ state: "New York", who: "Dr. Test", until: "Aug 31, 2027" }, { state: "New York", who: "Dr. Sample", until: "Mar 31, 2028" }, { state: "New Jersey", who: "Dr. Test", until: null }],
    recordings: [
      { id: "rec-0", patient: "esme", what: "Low iron, Dec 1", length: "22 min", mark: ok("Checked"), agreed: "Esme, on the call at 9:31", kept: "Until Dec 1, 2027", seen: "Dr. Test, Dec 1", said: [{ who: "Dr. Test", words: "How have you been since we last spoke?" }, { who: "Esme Fixture", words: "A little better, but still tired." }, { who: "Dr. Test", words: "Let us go through it together." }] },
      { id: "rec-1", patient: "noor", what: "Falls advice, Nov 18", length: "14 min", mark: wait("Draft to check"), agreed: "Noor, on the call at 1:02", kept: "Until Nov 18, 2027", seen: "Nobody yet", said: [{ who: "Dr. Test", words: "How have you been since we last spoke?" }, { who: "Noor Example", words: "I have not fallen since the summer." }] },
    ],
    rooms: {
      maya: room("maya", { here: true, waited: "Waiting 14 minutes", joined: "Joined on her phone, with headphones", opened: "Once, on one device", consent: "Signed Dec 2", copay: "$15 copay paid", stage: "waiting", wants: ["Fewer headaches, but tired all day", "Can I stop the new tablet?", "Is a flu shot still worth it?"],
        home: [{ name: "Blood pressure", value: "112/70", when: "Today 8:10, home cuff" }, { name: "Pulse", value: "62", when: "Today 8:10, home cuff" }, { name: "Headache days", value: "4 in December", when: "Headache diary" }, { name: "Sumatriptan taken", value: "5 tablets", when: "Headache diary" }],
        chat: [chat("Maya Placeholder", "I am here early, take your time.", "10:22"), chat("You", "Thanks. I will be with you at 10:30.", "10:24"), chat("Maya Placeholder", "headache-diary.jpg", "10:26", { file: "headache-diary.jpg" })],
        said: [{ who: "Dr. Test", words: "How many headaches this month?" }, { who: "Maya", words: "Four. It was six in November." }, { who: "Maya", words: "I feel tired since I started the tablet." }, { who: "Dr. Test", words: "We can lower the dose and see." }], draft: "Four headache days this month, down from six. Tired since starting propranolol. Asks to stop. No new symptoms." }),
      ben: room("ben", { consent: "Kim, his mother, must agree", copay: "$30 copay due", wants: ["Ear still hurts after four days of drops", "Can he swim on Saturday?", "School hearing form"], home: [{ name: "Temperature", value: "98.9 F", when: "Today 7:40, by his mom" }, { name: "Pain", value: "4 of 10", when: "Today, by Ben" }], chat: [chat("You", "Hi Kim. Your video link is ready for 12:00.", "8:55")] }),
      finn: room("finn", { waited: "Booked for tomorrow", consent: "Signed Oct 14", copay: "$30 copay due", wants: ["Home blood pressure readings", "Refill of amlodipine"], home: [{ name: "Blood pressure", value: "128/80", when: "Today, home cuff" }, { name: "Pulse", value: "74", when: "Today, home cuff" }] }),
      noor: room("noor", { waited: "Booked for January 6", consent: "Signed Dec 27", copay: "Nothing due now", wants: ["What did the bone scan show?", "Which vitamin D should I buy?"], home: [{ name: "Blood pressure", value: "124/76", when: "Yesterday, home cuff" }] }),
    },
  }
}
const place = globalThis as typeof globalThis & { sampleTele?: State }
const state = () => (place.sampleTele ??= start())
const inside = (id: string) => { const r = Object.hasOwn(state().rooms, id) ? state().rooms[id] : undefined; if (!r) throw new Error("No such room"); return r }
const byCode = (c: string) => Object.values(state().rooms).find((r) => r.code === c)
const plain = (s: string) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase()
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y) }
const known = (r: Inside | undefined, key: string) => (r && r.keys.some((k) => same(k, key)) ? r : null)
const seconds = (r: Inside) => (r.started ? Math.round(((r.ended ?? Date.now()) - r.started) / 1000) : 0)

/** True when a note may be signed: on a video visit somebody has to have asked where the patient is. */
export const placeIsKnown = (patient: string) => { const r = Object.values(state().rooms).find((x) => x.patient === patient && x.started); return !r || !state().rules.where || !!r.safe.where }

export const tele: TeleSource = {
  async telehealth() { const s = state(), v = video(); return { visits: s.visits.map((x) => ({ ...structuredClone(x), patient: who(x.patient) })), recordings: s.recordings.map((x) => ({ ...structuredClone(x), patient: who(x.patient) })), rules: { ...s.rules }, waitingWords: s.words, noShow: { ...s.noShow }, licenses: structuredClone(s.licenses), connected: 96, service: { name: v.name, test: v.test } } },
  async callNow(me, patient) { const s = state(), c = get(patient), id = `now-${s.next++}`; s.visits.unshift({ id, group: "today", patient, what: "Unplanned call", at: "Now", with: me.name, mark: wait("Link sent"), now: "Link not opened", ready: [] }); s.rooms[id] = empty({ id, patient, what: "Unplanned call", at: "Now", with: me.name }, { copay: `Copay ${c.coverage.copay}` }); return id },
  async sendLink(_who, id) { const r = inside(id); r.waited = `Link sent again at ${clock()}` },
  async setTeleRule(_who, rule, on) { state().rules[rule] = on },
  async setNoShow(_who, noShow) { state().noShow = noShow },
  async setWaitingWords(_who, words) { state().words = words },
  async addLicense(_who, l) { const s = state(), old = s.licenses.find((x) => x.state === l.state && x.who === l.who); if (old) old.until = l.until; else s.licenses.push({ state: l.state, who: l.who, until: l.until }) },
  async askToDelete(_who, id) { const r = state().recordings.find((x) => x.id === id); if (!r) throw new Error("No such recording"); r.asked = true },
  async room(_who, id) {
    const s = state(); if (!Object.hasOwn(s.rooms, id)) return null
    const r = s.rooms[id], v = video(), next = s.visits.find((x) => x.group === "today" && x.id !== id && !inside(x.id).ended) ?? s.visits.find((x) => x.group === "soon" && x.id !== id)
    return structuredClone({ id, patient: r.patient, what: r.what, at: r.at, with: r.with, here: r.here, waited: r.waited, joined: r.joined, code: r.code, opened: r.opened, locked: r.locked, wants: r.wants, home: r.home, homeKept: r.homeKept, consent: r.consent, copay: r.copay, interpreter: r.interpreter, chat: r.chat, said: r.hearing && v.hears ? r.said : [], hearing: r.hearing, draft: r.hearing && v.hears ? r.draft : "",
      call: { started: r.started ? clock(r.started) : null, seconds: seconds(r), ended: r.ended ? clock(r.ended) : null, safe: r.safe, recording: r.recording, recorded: r.recorded, guests: r.guests, shared: r.shared, help: r.help, quality: r.quality },
      next: next ? { id: next.id, name: get(next.patient).name, face: get(next.patient).face, at: next.at, now: next.mark.text } : null, service: { name: v.name, test: v.test, hears: v.hears, records: v.records } })
  },
  async startCall(me, id) { const r = inside(id); r.started ??= Date.now(); r.ended = null; const v = state().visits.find((x) => x.id === id); if (v) v.mark = r.here ? ok("On the call") : wait("Waiting for them"); return video().ticket(`visit-${r.code}`, { id: `staff-${me.id}`, name: me.name, host: true }) },
  async changeRoom(me, id, x) {
    const s = state(), r = inside(id), c = get(r.patient)
    switch (x.do) {
      case "safe": r.safe[x.what] = clock(); return
      case "where": r.safe.where = { place: x.place, address: x.address, state: x.state, at: clock() }; return
      case "others": r.safe.others = x.others; return
      case "home-kept": { r.homeKept = true; const f = (n: string) => r.home.find((h) => h.name === n)?.value ?? "", old = c.vitals[c.vitals.length - 1]; if (f("Blood pressure")) { c.vitals = [...c.vitals.filter((v) => v.when !== "Today"), { when: "Today", pressure: f("Blood pressure"), pulse: f("Pulse"), temperature: f("Temperature").replace(" F", ""), oxygen: "", weight: old?.weight ?? "", bmi: old?.bmi ?? "" }]; c.visit.reviewed.vitals = clock() } return }
      case "keep-file": { const m = r.chat.find((y) => y.id === x.chat); if (!m?.file) throw new Error("No such file"); m.kept = true; c.documents.unshift({ name: m.file, when: `Today, ${clock()}`, state: ok("On file") }); return }
      case "say": r.chat.push(chat("You", x.words, clock())); return
      case "share": r.shared = x.shared; return
      case "invite": r.guests.push({ id: randomBytes(4).toString("hex"), kind: x.kind, name: x.name, detail: x.detail }); return
      case "remove": r.guests = r.guests.filter((g) => g.id !== x.guest); return
      case "record": if (x.on && !r.safe.agreed) throw new Error("They have to agree first"); await video().record(`visit-${r.code}`, x.on); r.recording = x.on; if (x.on) r.recorded = true; return
      case "hear": if (x.on && !s.rules.drafts) throw new Error("Drafts are off for this clinic"); r.hearing = x.on; return
      case "lock": r.locked = x.on; return
      case "new-link": r.code = code(); r.keys = []; r.opened = "Not yet"; return
      case "help": r.help = clock(); c.records.unshift({ id: randomBytes(4).toString("hex"), when: "Today", what: "Help was called on a video visit", by: me.name, about: "Emergency", kind: "Visits", text: x.words }); return
      case "quality": r.quality = x.words; return
      case "late": r.late = x.words; return
      case "missed": { const v = s.visits.find((y) => y.id === id); if (v) { v.mark = { level: "high", text: "Did not come" }; v.now = "Marked by " + me.name } return }
    }
  },
  async endCall(_who, id) {
    const s = state(), r = inside(id); if (!r.started) throw new Error("There was no call")
    await video().close(`visit-${r.code}`); r.ended ??= Date.now(); r.recording = false; r.shared = null; r.here = false
    const v = s.visits.find((x) => x.id === id); if (v) { v.mark = ok("Call ended"); v.now = `Ended at ${clock(r.ended)}` }
  },

  async linkWorks(c) { const r = byCode(c); return r && !r.ended ? { clinic: "Example Clinic", with: r.with, at: r.at } : null },
  async patientEnter(c, name, born, x) {
    const r = byCode(c); if (!r || r.ended || r.locked || r.tries >= 5) return null
    const p = get(r.patient), at = new Date(`${p.born} 12:00 UTC`)
    if (plain(name) !== plain(p.name) || Number.isNaN(at.getTime()) || at.toISOString().slice(0, 10) !== born) { r.tries++; return null }
    const key = randomBytes(24).toString("base64url"); r.keys.push(key); r.tries = 0; r.opened = `Today at ${clock()}`; r.joined = `Joined from: ${x.place.toLowerCase()}`; if (x.phone) p.phone = x.phone
    if (r.stage === "waiting") { r.here = true } return { key }
  },
  async patientRoom(c, key) {
    const r = known(byCode(c), key); if (!r) return null
    const s = state()
    return structuredClone({ clinic: "Example Clinic", with: r.with, at: r.at, name: get(r.patient).name, face: get(r.patient).face, phone: get(r.patient).phone, words: s.words, late: r.late, stage: r.ended ? "ended" as const : r.stage === "waiting" && r.started ? "call" as const : r.stage, chat: r.chat.map((m) => ({ ...m, from: m.ours ? r.with : "You", ours: !m.ours })), shared: r.shared, recording: r.recording, caption: r.hearing ? r.said[r.said.length - 1]?.words ?? null : null, test: video().test })
  },
  async patientStep(c, key, x) {
    const r = known(byCode(c), key); if (!r) throw new Error("This link has stopped working")
    if (x.do === "agree") { if (plain(x.name) !== plain(get(r.patient).name)) throw new Error("Type your own name"); r.consent = `Signed today at ${clock()}`; r.stage = "camera" }
    else if (x.do === "ready") { r.stage = "waiting"; r.here = true; r.waited = `Waiting since ${clock()}`; const v = state().visits.find((y) => y.id === r.id); if (v) { v.mark = ok("In the waiting room"); v.now = r.waited; for (const y of v.ready) if (y.for === "camera" || y.for === "agree") { y.ok = true; y.detail = "Today" } } }
    else if (x.do === "say") r.chat.push(chat(get(r.patient).name, x.words, clock()))
    else if (x.do === "interpreter") r.interpreter = "Asked for by the patient"
    else { r.here = false; r.keys = r.keys.filter((k) => !same(k, key)); r.joined = "Left the call" }
  },
  async patientTicket(c, key) { const r = known(byCode(c), key); return r?.started && !r.ended && r.stage === "waiting" ? video().ticket(`visit-${r.code}`, { id: `patient-${r.patient}`, name: get(r.patient).name, host: false }) : null },
}
