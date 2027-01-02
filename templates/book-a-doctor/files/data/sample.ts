import { daysFrom, formatTime, inDays, isWeekend, monthDay, today, type Day } from "@/lib/days"
import { Refused, type ChatLine, type Doctor, type FoundDoctor, type FreeDay, type Offer, type Profile, type Search, type Source, type Visit, type VisitKind } from "./source"

/*
 * MADE-UP DOCTORS, VISITS AND PEOPLE, so every screen works before you have a server. It lives in memory and starts again each time. Nothing here is real.
 */
const LIST: Omit<Doctor, "prices" | "arriving">[] = [
  { id: "ada", face: "ada", name: "Dr. Ada Test", specialty: "Family medicine", kind: "family", clinic: "Riverside Sample Clinic", address: "12 Maple Street, Sampletown", miles: 0.8, price: 140, languages: ["English", "Spanish"], insurance: ["Sample Health", "Example Care", "Demo Blue"], ways: ["clinic", "video"], newPatients: true, years: 14, school: "Sample State University", map: { x: 48, y: 30 }, about: "Looks after whole families, from newborns to grandparents. Likes to explain things with a pen and paper." },
  { id: "ben", face: "ben", name: "Dr. Ben Sample", specialty: "Skin", kind: "skin", clinic: "Riverside Sample Clinic", address: "12 Maple Street, Sampletown", miles: 0.8, price: 180, languages: ["English"], insurance: ["Sample Health", "Demo Blue"], ways: ["clinic", "video"], newPatients: true, years: 9, school: "Demo Medical School", map: { x: 80, y: 42 }, about: "Helps with rashes, acne, moles and eczema. Many skin problems can be seen by video." },
  { id: "mira", face: "mira", name: "Dr. Mira Demo", specialty: "Women’s health", kind: "women", clinic: "Hilltop Demo Clinic", address: "40 Hill Road, Sampletown", miles: 2.1, price: 190, languages: ["English", "French"], insurance: ["Sample Health", "Example Care"], ways: ["clinic", "video"], newPatients: true, years: 17, school: "Example University", map: { x: 18, y: 46 }, about: "Pregnancy, periods, menopause and contraception. You can bring someone with you." },
  { id: "jonas", face: "jonas", name: "Dr. Jonas Example", specialty: "Heart", kind: "heart", clinic: "Hilltop Demo Clinic", address: "40 Hill Road, Sampletown", miles: 2.1, price: 240, languages: ["English", "German"], insurance: ["Example Care", "Demo Blue"], ways: ["clinic"], newPatients: true, years: 22, school: "Sample State University", map: { x: 80, y: 20 }, about: "Blood pressure, heartbeat problems and care after a heart attack." },
  { id: "lena", face: "lena", name: "Dr. Lena Test", specialty: "Children", kind: "kids", clinic: "Little Steps Demo Clinic", address: "3 Park Lane, Sampletown", miles: 1.4, price: 130, languages: ["English", "Spanish"], insurance: ["Sample Health", "Example Care", "Demo Blue"], ways: ["clinic", "video"], newPatients: true, years: 11, school: "Demo Medical School", map: { x: 20, y: 20 }, about: "Check-ups, vaccines and sick days for children up to 18." },
  { id: "omar", face: "omar", name: "Dr. Omar Sample", specialty: "Mental health", kind: "mind", clinic: "Quiet Room Demo", address: "Video only", miles: null, price: 160, languages: ["English", "Arabic"], insurance: ["Sample Health"], ways: ["video"], newPatients: true, years: 12, school: "Example University", map: { x: 54, y: 66 }, about: "Worry, low mood, sleep and stress. Visits are by video, from wherever you feel comfortable." },
  { id: "priya", face: "priya", name: "Dr. Priya Demo", specialty: "Dentist", kind: "teeth", clinic: "Bright Demo Dental", address: "88 Station Road, Sampletown", miles: 1.1, price: 120, languages: ["English", "Hindi"], insurance: ["Example Care"], ways: ["clinic"], newPatients: false, years: 8, school: "Sample Dental School", map: { x: 56, y: 58 }, about: "Gentle check-ups, fillings and cleaning. Good with people who are nervous." },
  { id: "tom", face: "tom", name: "Dr. Tom Example", specialty: "Eyes", kind: "eyes", clinic: "Clear View Demo", address: "5 Market Square, Sampletown", miles: 3.2, price: 110, languages: ["English"], insurance: ["Sample Health", "Demo Blue"], ways: ["clinic"], newPatients: true, years: 19, school: "Demo Medical School", map: { x: 24, y: 57 }, about: "Eye tests, dry eyes, and eye checks for people with diabetes." },
]
const TIMES = ["08:30", "09:00", "09:40", "10:20", "11:00", "13:30", "14:10", "15:00", "15:40", "16:20", "17:20", "18:10"]
const KINDS: Record<VisitKind, { name: string; minutes: number; share: number }> = { first: { name: "First visit", minutes: 40, share: 1 }, follow: { name: "Follow-up", minutes: 20, share: 0.6 }, yearly: { name: "Yearly check-up", minutes: 45, share: 1.1 } }
const usd = (n: number) => `$${Math.round(n)}.00`
export const DOCTORS: Doctor[] = LIST.map((d) => ({ ...d, prices: Object.values(KINDS).map((k) => [`${k.name}, ${k.minutes} minutes`, usd(d.price * k.share)]), arriving: d.miles === null ? [] : [{ about: "door", title: `Use the blue door on ${d.address.split(",")[0].replace(/^\d+ /, "")}`, detail: "Take the lift to floor 2" }, { about: "steps", title: "No steps", detail: "Ramp on the left of the door" }, { about: "parking", title: "Parking", detail: "Free for 2 hours behind the clinic" }] }))
export const SAMPLE: Profile = {
  name: "Rowan Sample", birthDate: "1988-03-04", phone: "(555) 010-0199", email: "", area: "Sampletown", miles: 5,
  people: [{ id: "rowan", name: "Rowan Sample", detail: "Born Mar 4, 1988", face: "rowan", me: true }, { id: "milo", name: "Milo Sample", detail: "My child, 7 years old", face: "milo" }],
  insurer: "Sample Health", member: "DEMO-0042", paysAlone: false, doctorSpeaks: "", parts: [], saved: ["ada", "lena"],
  notices: { dayBefore: true, hourBefore: true, earlier: true, clinicWrote: true, phone: false, email: true }, language: "English", interpreter: false,
}

const wait = <T,>(v: T) => new Promise<T>((done) => setTimeout(() => done(v), 60)), doc = (id: string) => { const d = DOCTORS.find((x) => x.id === id); if (!d) throw new Refused("NOT_FOUND"); return d }
/** The next working day, this many days from now or later. */
const workday = (n: number): Day => { let d = inDays(n); while (isWeekend(d)) d = inDays(1, d); return d }
const gone = new Set<string>(["ada 1 10:20"])
/** Free times that look random and are always the same. */
function free(id: string, day: Day): string[] {
  const n = DOCTORS.findIndex((d) => d.id === id), at = daysFrom(day) + 11, soon = at === 11
  if (at < 11 || (soon && n % 3) || isWeekend(day) || (at + n * 2) % 5 === 0) return []
  return TIMES.filter((t, i) => (i * 7 + at * 3 + n * 5) % 4 !== 0 || (id === "ada" && at === 12 && t === "10:20")).filter((t) => (!soon || t >= "15:00") && !visits.some((v) => v.doctor.id === id && v.day === day && v.time === t && v.state === "booked"))
}
const found = (d: Doctor): FoundDoctor => { for (let n = 0; n < 20; n++) { const day = inDays(n), times = free(d.id, day); if (times.length) return { ...d, next: { day, times } } } return { ...d, next: null } }

let me: Profile | null = null, newsRead = false, offerOpen = true, count = 0
const keys = new Map<string, string>()
let visits: Visit[] = [], chat: ChatLine[] = []
function begin() {
  const book = (v: Omit<Visit, "doctor" | "who" | "state" | "minutes"> & Partial<Visit>, d: string): Visit => ({ who: "Rowan Sample", state: "booked", minutes: 20, ...v, doctor: doc(d) })
  newsRead = false; offerOpen = true; chat = [{ id: "c1", text: "Hello Rowan. How can we help with your visit?", at: "9:02 AM" }]; visits = []
  visits = [
    book({ id: "v1", way: "video", kind: "Follow-up", day: today(), time: "14:10" }, "ben"),
    book({ id: "v2", way: "clinic", kind: "Follow-up", day: workday(9), time: "09:00" }, "ada"),
    book({ id: "p1", way: "clinic", kind: "Follow-up", day: inDays(-38), time: "09:40", state: "finished", summary: { short: "You came about a sore throat. Your throat looked a little red and your temperature was normal. It should clear up by itself within a week.", todo: [{ title: "Rest and drink plenty of water", icon: "rest" }, { title: "Paracetamol if it hurts", detail: "Follow the label on the pack", icon: "medicine" }, { title: "Call us if it is not better in 7 days", detail: "Sooner if you cannot swallow", icon: "call" }] }, receipt: { paid: "$25.00", on: inDays(-38), card: "the card ending 4242", number: "R-1042", lines: [["Follow-up visit", "$110.00"], ["Sample Health paid", "-$85.00"]] } }, "ada"),
    book({ id: "p2", way: "clinic", kind: "Yearly check-up", day: inDays(-62), time: "15:00", state: "finished", minutes: 45, who: "Milo Sample", summary: { short: "Milo is growing well. His vaccines are up to date, apart from this winter’s flu vaccine.", todo: [{ title: "Flu vaccine at the next visit", icon: "medicine" }] }, receipt: { paid: "$25.00", on: inDays(-62), card: "the card ending 4242", number: "R-0987", lines: [["Yearly check-up", "$143.00"], ["Sample Health paid", "-$118.00"]] } }, "lena"),
  ]
}
begin()
const mine = () => { if (!me) throw new Refused("SIGNED_OUT"); return me }
const own = (id: string) => { mine(); const v = visits.find((x) => x.id === id); if (!v) throw new Refused("NOT_FOUND"); return v }
const change = (id: string, to: Partial<Visit>) => { visits = visits.map((v) => (v.id === id ? { ...v, ...to } : v)) }
function offer(): Offer | null { const v = visits.find((x) => x.id === "v2"); return me && offerOpen && v?.state === "booked" && v.day === workday(9) ? { visit: v, day: workday(2), time: "09:40", until: "11:30 AM today" } : null }
const near = (times: string[], t: string) => times.filter((x) => x !== t).slice(0, 3)

export const sample: Source = {
  find: async (s: Search) => {
    const words = (s.text ?? "").trim().toLowerCase(), all = DOCTORS.map(found).filter((d) => {
      const at = d.next ? daysFrom(d.next.day) : 99
      return (!words || `${d.name} ${d.specialty} ${d.clinic} ${d.about}`.toLowerCase().includes(words)) && (!s.kind || d.kind === s.kind) && (!s.way || d.ways.includes(s.way)) && (!s.insurance || d.insurance.includes(s.insurance)) && (!s.language || d.languages.includes(s.language))
        && (!s.newPatients || d.newPatients) && (!s.stepFree || (d.miles ?? 0) < 3) && (s.miles === undefined || (d.miles !== null && d.miles <= s.miles)) && (!s.when || s.when === "any" || (s.when === "today" ? at === 0 : s.when === "week" ? at < 5 : free(d.id, inDays(1)).length > 0))
    })
    const by = { soon: (d: FoundDoctor) => (d.next ? daysFrom(d.next.day) : 99), near: (d: FoundDoctor) => d.miles ?? 0, price: (d: FoundDoctor) => d.price }[s.sort ?? "soon"]
    return wait(all.sort((a, b) => by(a) - by(b)))
  },
  doctor: async (id) => wait(found(doc(id))),
  week: async (id, week) => { doc(id); const days: FreeDay[] = []; for (let n = 0; days.length < (week + 1) * 5; n++) { const day = inDays(n); if (!isWeekend(day)) days.push({ day, times: free(id, day) }) } return wait(days.slice(week * 5)) },
  price: async (id, kind, pay) => { const full = doc(id).price * KINDS[kind].share, you = pay === "insurance" ? 25 : full; return wait({ full: usd(full), insurancePays: pay === "insurance" ? usd(full - you) : null, youPay: usd(you), shares: { insurance: Math.round((full - you) * 100), you: Math.round(you * 100) } }) },

  sendCode: async () => wait(undefined),
  // Any six numbers open the sample, and 000000 shows what a wrong code looks like.
  signIn: async (email, code, before) => { if (code === "000000") throw new Refused("WRONG_CODE"); me = { ...before, email }; return wait(me) },
  who: async () => me,
  saveProfile: async (profile) => { mine(); me = profile; return wait(undefined) },
  signOut: async () => { me = null },
  removeAccount: async () => { mine(); me = null; begin() },

  visits: async () => { mine(); return wait(visits) },
  visit: async (id) => wait(own(id)),
  book: async (o, key) => {
    const p = mine(), was = keys.get(key); if (was) return { booked: was }
    const taken = `${o.doctor} ${daysFrom(o.day)} ${o.time}`, times = free(o.doctor, o.day)
    // Once, somebody is faster than they are, so you can see what happens then.
    if (gone.delete(taken) || !times.includes(o.time)) return wait({ taken: near(times, o.time) })
    const id = `b${++count}`, k = KINDS[o.kind]; keys.set(key, id)
    visits = [...visits, { id, doctor: doc(o.doctor), way: o.way, kind: k.name, minutes: k.minutes, day: o.day, time: o.time, who: p.people.find((x) => x.id === o.who)?.name ?? p.name, state: "booked" }]; return wait({ booked: id })
  },
  move: async (id, to) => { const v = own(id), times = free(v.doctor.id, to.day); if (!times.includes(to.time)) return wait({ taken: near(times, to.time) }); change(id, to); return wait({ moved: true as const }) },
  cancel: async (id) => { own(id); change(id, { state: "cancelled" }); return wait(undefined) },
  sendAnswers: async (id) => { own(id); change(id, { answered: true }); return wait(undefined) },
  offer: async () => wait(offer()),
  answerOffer: async (take) => { const o = offer(); if (o && take) change(o.visit.id, { day: o.day, time: o.time }); offerOpen = false; return wait(undefined) },

  news: async () => {
    mine(); const o = offer(), first = visits.find((v) => v.id === "v1")
    return wait([
      { id: "earlier", kind: "earlier" as const, title: "An earlier time opened", detail: `Dr. Ada Test, ${monthDay(workday(2))} at 9:40 AM`, isNew: !!o && !newsRead },
      ...(first?.state === "booked" && daysFrom(first.day) === 0 ? [{ id: "today", kind: "today" as const, title: "Your video visit is today", detail: `${formatTime(first.time)} with Dr. Ben Sample`, isNew: !newsRead, visit: "v1" }] : []),
      { id: "summary", kind: "summary" as const, title: "Your summary is ready", detail: `From your visit on ${monthDay(inDays(-38))}`, isNew: false, visit: "p1" },
    ])
  },
  readNews: async () => { newsRead = true; return wait(undefined) },
  chat: async () => { mine(); return wait(chat) },
  say: async (text, key) => { mine(); if (chat.some((c) => c.id === key)) return; chat = [...chat, { id: key, text, at: "Now", mine: true }, { id: `${key}-a`, text: "Thank you. We answer today before 5:00 PM.", at: "Now" }]; return wait(undefined) },
}
