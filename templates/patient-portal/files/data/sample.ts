import { type Day, daysFrom, formatTime, inDays, isWeekend, longWeekday, monthDay, today } from "@/lib/days"
import { type Bill, type Clinician, type FreeDay, type Health, type News, type Opening, type Paper, type Profile, Refused, type Result, type Source, type Thread, type Visit } from "./source"

/*
 * MADE-UP PEOPLE, so every screen works before your server does. Nobody here is real. It forgets everything when the app closes.
 */
const ADA: Clinician = { id: "ada", name: "Dr. Ada Test", face: "ada", role: "Family medicine" }, BEN: Clinician = { id: "ben", name: "Dr. Ben Sample", face: "ben", role: "Skin" }, LENA: Clinician = { id: "lena", name: "Dr. Lena Test", face: "lena", role: "Children" }
export const SAMPLE: Profile = {
  name: "Rowan Sample", nick: "Rowan", birthDate: "1988-03-04", number: "DEMO-0042", phone: "(555) 010-0199", email: "", address: "7 Garden Row, Sampletown", reach: "Message here",
  emergency: { name: "June Sample", detail: "Mother, (555) 010-0123" }, language: "English", interpreter: false, insurer: "Sample Health", member: "DEMO-0042", group: "0042",
  records: [{ id: "rowan", name: "Rowan Sample", detail: "You", face: "rowan", me: true }, { id: "milo", name: "Milo Sample", detail: "Your child, 7 years old", face: "milo" }],
  viewers: [{ id: "june", name: "June Sample", face: "june", relation: "Your mother", since: "May 2026", sees: { visits: true, results: false, bills: false } }],
  notices: { visits: true, results: true, messages: true, bills: true, medicines: false, phone: false, email: true },
  shares: [{ id: "pharmacy", name: "Example Pharmacy", detail: "Medicines and allergies", on: true }, { id: "steps", name: "Steps and sleep app", detail: "Sends us your steps. Gets nothing", on: true }, { id: "hospital", name: "Hilltop Demo Hospital", detail: "In an emergency", on: true }],
  devices: [{ id: "here", name: "This phone", detail: "Now", kind: "phone", here: true }, { id: "laptop", name: "Chrome on a laptop", detail: "Yesterday, Sampletown", kind: "computer" }], passkey: false, locks: true,
}

const wait = <T,>(v: T) => new Promise<T>((done) => setTimeout(() => done(v), 60))
/** The next working day, this many days from now or later. */
const workday = (n: number): Day => { let d = inDays(n); while (isWeekend(d)) d = inDays(1, d); return d }
const TIMES = ["08:30", "09:00", "09:40", "10:20", "11:00", "13:30", "14:10", "15:00", "15:40", "16:20"]
/** Free times that look random and are always the same. */
const free = (day: Day) => { const at = daysFrom(day) + 11; return isWeekend(day) || at === 18 ? [] : TIMES.filter((_, i) => (i * 5 + at) % 3 !== 0).filter((t) => !visits.some((v) => v.day === day && v.time === t && v.state === "booked")) }

const RESULTS = (): Result[] => [
  { id: "chol", name: "LDL cholesterol", day: inDays(-3), value: 142, unit: "mg/dL", high: 130, to: 200, says: "A little high", flag: "High", isNew: true, kind: "Blood", note: { from: ADA, on: inDays(-2), text: `This is a little higher than we like. It is not urgent. Let us talk about food and walking when I see you on ${monthDay(workday(2))}.` }, about: "LDL is the kind of cholesterol that can build up in your blood vessels. Lower is better for your heart.", before: [{ label: "2023", value: 118 }, { label: "2024", value: 126 }, { label: "2025", value: 133 }, { label: "Now", value: 142 }] },
  { id: "a1c", name: "Blood sugar (A1C)", day: inDays(-3), value: 5.4, unit: "%", low: 4, high: 5.7, to: 8, says: "Normal", flag: "Normal", kind: "Blood", note: { from: ADA, on: inDays(-2), text: "All good. No sign of diabetes." }, about: "It shows your average blood sugar over about 3 months.", before: [{ label: "2023", value: 5.2 }, { label: "2024", value: 5.3 }, { label: "2025", value: 5.5 }, { label: "Now", value: 5.4 }] },
  { id: "hgb", name: "Hemoglobin", day: inDays(-38), value: 14.1, unit: "g/dL", low: 12, high: 16, to: 20, says: "Normal", flag: "Normal", kind: "Blood", note: { from: ADA, on: inDays(-37), text: "Normal. No sign of low iron." }, about: "Hemoglobin carries oxygen in your blood.", before: [{ label: "2023", value: 13.8 }, { label: "2024", value: 13.5 }, { label: "2025", value: 14 }, { label: "Now", value: 14.1 }] },
  { id: "vitd", name: "Vitamin D", day: inDays(-38), value: 18, unit: "ng/mL", low: 20, high: 50, to: 80, says: "A little low", flag: "Low", kind: "Blood", note: { from: ADA, on: inDays(-37), text: "A bit low, which is common in winter. Keep taking the vitamin D you have." }, about: "Vitamin D keeps bones strong.", before: [{ label: "2024", value: 24 }, { label: "2025", value: 21 }, { label: "Now", value: 18 }] },
]
const HEALTH = (): Health => ({
  results: RESULTS(),
  medicines: [
    { id: "lis", name: "Lisinopril 10 mg", how: "1 tablet each morning", why: "For your blood pressure", refills: "2", until: monthDay(inDays(13)), by: "Dr. Ada Test", tip: "Stand up slowly in the first weeks. Tell us if you get a dry cough.", canRefill: true },
    { id: "vit", name: "Vitamin D 1000 IU", how: "1 capsule a day with food", why: "Your vitamin D was low", refills: "Not needed", until: monthDay(inDays(50)), by: "Dr. Ada Test", tip: "You can buy it without a prescription." },
  ],
  today: [{ id: "lis", name: "Lisinopril 10 mg", detail: "1 tablet", form: "tablet", taken: false }, { id: "vit", name: "Vitamin D", detail: "1 capsule, with food", form: "capsule", taken: false }],
  stopped: [{ id: "amox", title: "Amoxicillin 500 mg", detail: "Stopped in March 2024. Gave you a rash." }],
  allergies: [{ id: "pen", title: "Penicillin", detail: "Rash, since 2009" }],
  conditions: [{ id: "bp", title: "High blood pressure", detail: "Since December 2026", more: "We look at it at every visit. Your goal is under 130 over 80." }, { id: "wrist", title: "Broken wrist, left", detail: "Healed, 2014", more: "It healed well. Nothing to do." }],
  vaccines: [{ id: "covid", name: "COVID-19", detail: "Oct 12, 2026, left arm" }, { id: "tetanus", name: "Tetanus", detail: "May 2, 2022. Next in 2032" }, { id: "hepb", name: "Hepatitis B", detail: "3 of 3, finished 2009" }, { id: "flu", name: "Flu", detail: "You can have it at your next visit", due: true }], vaccineAsked: false,
  readings: { pressure: [[-9, 138, 88], [-6, 134, 86], [-3, 132, 84], [-1, 129, 82]].map(([n, a, b]) => ({ id: `p${n}`, day: inDays(n), values: [a, b] })), weight: [[-92, 176], [-61, 174], [-31, 173], [-3, 171]].map(([n, a]) => ({ id: `w${n}`, day: inDays(n), values: [a] })) },
  says: { pressure: { text: "A little high", good: false }, weight: { text: "Going down", good: true } },
  plan: { goal: "Blood pressure under 130 over 80", steps: [{ id: "p1", title: "Take lisinopril each morning", done: true }, { id: "p2", title: "Measure blood pressure twice", done: true }, { id: "p3", title: "Walk 30 minutes on 5 days", done: false }, { id: "p4", title: "Use less salt when cooking", done: false }], team: [{ ...ADA, role: "Your doctor" }, { id: "nurse", name: "Nurse June Demo", face: "june", role: "Calls you every 2 weeks" }] },
  papers: [
    { id: "sum", title: "Visit summary", day: inDays(-38), kind: "Visits", text: "You are doing well. We started a low dose of lisinopril and took blood for cholesterol.", signedBy: "Ada Test" },
    { id: "letter", title: "Letter for work", day: inDays(-38), kind: "Letters", text: `Rowan Sample was seen at this clinic on ${monthDay(inDays(-38))} and was fit to return to work the next day.`, signedBy: "Ada Test" },
    { id: "lab", title: "Lab report", day: inDays(-3), kind: "Results", text: "LDL cholesterol 142 mg/dL. Blood sugar (A1C) 5.4 %.", signedBy: "Dr. Test" },
  ],
})
const CHILD = (): Health => ({
  results: [], medicines: [], today: [], stopped: [], allergies: [], conditions: [], vaccineAsked: false, readings: { pressure: [], weight: [] }, says: { pressure: { text: "", good: true }, weight: { text: "", good: true } }, plan: null, papers: [],
  vaccines: [{ id: "mmr", name: "Measles, mumps, rubella", detail: "2 of 2" }, { id: "polio", name: "Polio", detail: "4 of 4" }, { id: "flu", name: "Flu", detail: `Can be given on ${monthDay(workday(28))}`, due: true }], growth: [["Height", "4 ft 1 in"], ["Weight", "54 lb"], ["Measured", "Nov 10, 2026"]],
})

let me: Profile | null = null, newsRead = false, count = 0, paid = 0, inParts = false, lastCard = "Card ending 4242", lastPaid = "$45.00", mood = false, pharmacy = false, secondCard = false
const keys = new Map<string, string>()
let visits: Visit[] = [], threads: Thread[] = [], health: Record<string, Health> = {}
function begin() {
  newsRead = false; paid = 0; inParts = false; mood = false; pharmacy = false; secondCard = false; keys.clear(); health = { rowan: HEALTH(), milo: CHILD() }; visits = []
  const v = (x: Omit<Visit, "of" | "state" | "minutes" | "way" | "with"> & Partial<Visit>): Visit => ({ of: "rowan", with: ADA, way: "clinic", minutes: 20, state: "booked", ...x })
  visits = [
    v({ id: "v1", kind: "Blood pressure check", day: workday(2), time: "09:40" }), v({ id: "v2", kind: "Talk about results", day: workday(16), time: "14:10", way: "video" }),
    v({ id: "p1", kind: "Yearly check-up", day: inDays(-38), time: "09:40", state: "finished", summary: { short: "You are doing well. Your blood pressure is a little high, so we started a low dose of a medicine for it. We also took blood to check your cholesterol.", todo: [{ title: "Take lisinopril 10 mg each morning", to: "medicine" }, { title: "Measure your blood pressure twice a week", to: "measure" }, { title: "Come back in 6 weeks", detail: `Booked for ${monthDay(workday(2))}`, to: "visit" }], about: "High blood pressure, sleep, family history of heart problems.", signed: "Dr. Ada Test" } }),
    v({ id: "p2", kind: "Skin check", with: BEN, way: "video", day: inDays(-147), time: "13:30", state: "finished", short: "The spot on your arm is harmless. Nothing to do." }),
    v({ id: "m1", of: "milo", with: LENA, kind: "Yearly check-up", day: workday(28), time: "15:00", minutes: 45 }), v({ id: "m2", of: "milo", with: LENA, kind: "Yearly check-up", day: inDays(-62), time: "15:00", state: "finished", short: "Milo is growing well. His vaccines are up to date, apart from this winter’s flu vaccine." }),
  ]
  threads = [
    { id: "ada", name: "Dr. Ada Test", face: "ada", about: "Your cholesterol result", isNew: true, messages: [{ id: "a1", text: `Hello Rowan. Your cholesterol is a little high. Nothing urgent. We can talk on ${monthDay(workday(2))}.`, at: `${monthDay(inDays(-2))}, 4:12 PM` }, { id: "a2", text: "Thank you. Should I change what I eat before then?", at: `${monthDay(inDays(-2))}, 6:30 PM`, mine: true }, { id: "a3", text: "A good start: fewer fried foods, more beans and oats. Walk a little every day.", at: `${monthDay(inDays(-1))}, 9:05 AM` }] },
    { id: "desk", name: "Front desk", about: `Your visit on ${monthDay(workday(2))}`, messages: [{ id: "d1", text: "Please check in online before you come. It takes 5 minutes.", at: `${monthDay(inDays(-3))}, 10:00 AM` }] },
  ]
}
begin()
const mine = () => { if (!me) throw new Refused("SIGNED_OUT"); return me }
/** Only records they may open. Your server must check this too. */
const of = (id: string) => { if (!mine().records.some((r) => r.id === id)) throw new Refused("NOT_ALLOWED"); return id }
const own = (id: string) => { const v = visits.find((x) => x.id === id); if (!v) throw new Refused("NOT_FOUND"); of(v.of); return v }
const change = (id: string, to: Partial<Visit>) => { visits = visits.map((v) => (v.id === id ? { ...v, ...to } : v)) }
const edit = (to: (h: Health) => Partial<Health>) => { mine(); health = { ...health, rowan: { ...health.rowan, ...to(health.rowan) } }; return wait(undefined) }
const post = (id: string, text: string, key: string, file?: string) => { threads = threads.map((t) => (t.id !== id || t.messages.some((m) => m.id === key) ? t : { ...t, messages: [...t.messages, { id: key, text, at: "Now", mine: true, file }, { id: `${key}-a`, text: "Thank you, we got your message. We answer within 1 working day.", at: "Now" }] })) }
const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`
function bills(): Bill[] {
  const left = 4500 - paid, done = left === 0
  return [
    { id: "b1", title: `Visit on ${monthDay(inDays(-38))}`, detail: "Yearly check-up, Dr. Ada Test", owed: usd(left), open: !done, status: done ? "Paid" : paid || inParts ? "In parts" : "To pay", lines: [["Yearly check-up", "$150.00"], ["Blood tests", "$60.00"], ["Sample Health paid", "-$165.00"], ...(paid ? [["You paid", `-${usd(paid)}`] as [string, string]] : [])], why: "Your plan pays for the check-up. Blood tests are shared: you pay $45.00 of them.", shares: { insurance: 16500, you: 4500 },
      amounts: paid ? [{ id: "all", label: `The rest, ${usd(left)}`, amount: usd(left) }] : [{ id: "all", label: "All, $45.00", amount: "$45.00" }, { id: "half", label: "Half, $22.50", amount: "$22.50" }], parts: [{ id: "2", label: "2 parts", detail: "$22.50 a month" }, { id: "3", label: "3 parts", detail: "$15.00 a month" }], receipt: paid ? { amount: lastPaid, card: lastCard, number: "R-2042" } : undefined },
    { id: "b2", title: `Visit on ${monthDay(inDays(-147))}`, detail: "Skin check, Dr. Ben Sample", owed: "$0.00", open: false, status: "Paid", lines: [["Skin check", "$110.00"], ["Sample Health paid", "-$85.00"], ["You paid", "-$25.00"]], why: "You paid your usual $25.00 for a visit.", shares: { insurance: 8500, you: 2500 }, amounts: [], parts: [], receipt: { amount: "$25.00", card: "Card ending 4242", number: "R-1877" } },
  ]
}
const signed = (id: string, title: string, text: string, by: string): Paper => ({ id, title, day: today(), kind: "Signed", text, signedBy: by })

export const sample: Source = {
  sendCode: async () => wait(undefined),
  // Any six numbers open the sample, and 000000 shows what a wrong code looks like.
  signIn: async (email, code) => { if (code === "000000") throw new Refused("WRONG_CODE"); me = { ...(me ?? SAMPLE), email }; return wait(me) },
  usePasskey: async () => { me = { ...(me ?? SAMPLE), email: me?.email || "rowan@example.com", passkey: true }; return wait(me) },
  addPasskey: async () => { me = { ...mine(), passkey: true }; return wait(undefined) },
  // Any code works too, apart from RIVER-0000.
  findMe: async (code) => { if (code.trim().toUpperCase() === "RIVER-0000") throw new Refused("WRONG_CODE"); return wait({ name: "Rowan S.", about: "Born 1988, patient since 2021", face: "rowan" as const }) },
  join: async (email) => { me = { ...SAMPLE, email }; return wait(me) },
  who: async () => me,
  saveProfile: async (p) => { mine(); me = p; return wait(undefined) },
  invite: async () => { mine(); return wait(undefined) },
  signOut: async () => { me = null; begin() },

  visits: async (id) => { of(id); return wait(visits.filter((v) => v.of === id)) },
  visit: async (id) => wait(own(id)),
  days: async (id) => { of(id); const days: FreeDay[] = []; for (let n = 3; days.length < 5; n++) { const day = inDays(n); if (!isWeekend(day)) days.push({ day, times: free(day) }) } return wait(days) },
  book: async (o, key) => {
    of(o.of); const was = keys.get(key); if (was) return { booked: was }
    if (!free(o.day).includes(o.time)) return wait({ taken: true as const })
    const id = `n${++count}`; keys.set(key, id); visits = [...visits, { id, of: o.of, with: o.of === "milo" ? LENA : ADA, way: o.way, kind: o.why, minutes: 20, day: o.day, time: o.time, state: "booked" }]; return wait({ booked: id })
  },
  move: async (id, to) => { own(id); if (!free(to.day).includes(to.time)) return wait({ taken: true as const }); change(id, to); return wait({ moved: true as const }) },
  cancel: async (id) => { own(id); change(id, { state: "cancelled" }); return wait(undefined) },
  checkIn: async (id, what) => { own(id); change(id, { checkedIn: true }); return edit((h) => ({ papers: [...h.papers.filter((p) => p.id !== "ci"), signed("ci", "Agreement to be treated", "I agree that the clinic may examine and treat me. I can change my mind.", what.signature.name ?? mine().name)] })) },

  health: async (id) => wait(health[of(id)]),
  sawResult: (id) => edit((h) => ({ results: h.results.map((r) => (r.id === id ? { ...r, isNew: false } : r)) })),
  tookDose: (id, taken) => edit((h) => ({ today: h.today.map((d) => (d.id === id ? { ...d, taken } : d)) })),
  addMedicine: (name, how) => edit((h) => ({ medicines: [...h.medicines, { id: `x${++count}`, name, how, why: "You told us about it today", refills: "None", until: "Not known", by: "You", tip: "Your care team checks this before it changes your record.", waiting: true }] })),
  askRefill: (id) => edit((h) => ({ medicines: h.medicines.map((m) => (m.id === id ? { ...m, asked: true } : m)) })),
  pharmacies: async () => wait([{ id: "example", name: "Example Pharmacy", detail: "0.4 mi, open until 9:00 PM" }, { id: "demo", name: "Demo Drugs", detail: "1.2 mi, open 24 hours" }, { id: "mail", name: "By mail", detail: "3 to 5 days, to your address" }]),
  addAllergy: (name, what) => edit((h) => ({ allergies: [...h.allergies, { id: `x${++count}`, title: name, detail: `${what}, added by you today`, waiting: true }] })),
  addVaccine: async () => { mine(); return wait(undefined) },
  wantVaccine: (want) => edit(() => ({ vaccineAsked: want })),
  addReading: (kind, values) => edit((h) => ({ readings: { ...h.readings, [kind]: [...h.readings[kind], { id: `x${++count}`, day: today(), values }].slice(-5) }, says: kind === "pressure" ? { ...h.says, pressure: values[0] >= 130 || values[1] >= 80 ? { text: "A little high", good: false } : { text: "On target", good: true } } : h.says })),
  tickStep: (id, done) => edit((h) => ({ plan: h.plan && { ...h.plan, steps: h.plan.steps.map((s) => (s.id === id ? { ...s, done } : s)) } })),
  copyForApps: async (parts) => { const p = mine(), h = health.rowan; return wait(JSON.stringify({ resourceType: "Bundle", type: "collection", entry: [{ resource: { resourceType: "Patient", id: "sample", name: [{ text: p.name }], birthDate: p.birthDate } }, ...(parts.includes("results") ? h.results.map((r) => ({ resource: { resourceType: "Observation", id: r.id, status: "final", code: { text: r.name }, subject: { reference: "Patient/sample" }, effectiveDateTime: r.day, valueQuantity: { value: r.value, unit: r.unit } } })) : []), ...(parts.includes("medicines") ? h.allergies.map((a) => ({ resource: { resourceType: "AllergyIntolerance", id: a.id, patient: { reference: "Patient/sample" }, code: { text: a.title } } })) : [])] }, null, 2)) },
  askCorrection: async (what, text) => { mine(); const id = `t${++count}`; threads = [{ id, name: "Records office", about: "Your correction", messages: [{ id: `${id}-1`, text: `${what}: ${text}`, at: "Now", mine: true }, { id: `${id}-2`, text: "We got your request. A person answers within 60 days, usually much sooner.", at: "Now" }] }, ...threads]; return wait(undefined) },

  threads: async () => { mine(); return wait(threads) },
  readThread: async (id) => { mine(); threads = threads.map((t) => (t.id === id ? { ...t, isNew: false } : t)) },
  say: async (id, text, key, file) => { mine(); post(id, text, key, file); return wait(undefined) },
  write: async (to, text, key, file) => {
    mine(); const was = keys.get(key); if (was) return was
    const id = `t${++count}`, who = { doctor: { name: "Dr. Ada Test", face: "ada" as const }, nurse: { name: "Nurse June Demo", face: "june" as const }, desk: { name: "Front desk" }, billing: { name: "Billing" } }[to]; keys.set(key, id)
    threads = [{ id, ...who, about: "Your new question", messages: [] }, ...threads]; post(id, text, key, file); return wait(id)
  },
  closeThread: async (id) => { mine(); threads = threads.map((t) => (t.id === id ? { ...t, closed: true } : t)); return wait(undefined) },
  sendFile: async () => { mine(); return wait(undefined) },

  money: async () => { mine(); const all = bills(); return wait({ owed: all[0].owed, bills: all, cards: [{ id: "c1", name: "Card ending 4242", detail: "Runs out 08/29" }, ...(secondCard ? [{ id: "c2", name: "Card ending 0005", detail: "Runs out 11/30" }] : [])], year: { words: "$340 of $1,500", paid: 340, limit: 1500, note: "After $1,500 your insurance pays everything. A visit costs you $25.00." } }) },
  pay: async (_bill, amount, card, key) => { mine(); if (keys.has(key)) return; keys.set(key, "paid"); const now = amount === "half" ? 2250 : 4500 - paid; paid += now; lastPaid = usd(now); lastCard = card === "c2" ? "Card ending 0005" : "Card ending 4242"; return wait(undefined) },
  payInParts: async () => { mine(); inParts = true; return wait(undefined) },
  addCard: async () => { mine(); secondCard = true; return wait("c2") },

  forms: async () => { mine(); return wait({ mood, pharmacy }) },
  sendMood: async () => { mine(); mood = true; return wait(undefined) },
  signPharmacy: async (s) => { pharmacy = true; return edit((h) => ({ papers: [...h.papers, signed("share", "Share with my pharmacy", "I agree that the clinic may send my list of medicines and allergies to Example Pharmacy.", s.name ?? mine().name)] })) },

  openings: async () => { mine(); const all: Opening[] = [
    { id: "o1", who: "Dr. Ada Test", kind: "person", when: `${monthDay(inDays(-2))}, 4:10 PM`, saw: "Test results", why: "To look at your blood test" }, { id: "o2", who: "Nurse June Demo", kind: "nurse", when: `${monthDay(inDays(-6))}, 11:20 AM`, saw: "Medicines", why: "Your care call" },
    { id: "o3", who: "Example Pharmacy", kind: "pharmacy", when: `${monthDay(inDays(-38))}, 10:31 AM`, saw: "One prescription", why: "To give you lisinopril" }, { id: "o4", who: "You", kind: "you", when: "Today, 8:02 AM", saw: "Home", why: "You signed in" },
  ]; return wait(all) },
  reportOpening: async () => { mine(); return wait(undefined) },
  news: async (id) => {
    of(id); if (id !== "rowan") return wait([{ id: "m", kind: "vaccine" as const, title: "Flu vaccine is due", detail: `Milo can have it on ${monthDay(workday(28))}`, isNew: false, to: "/health" }])
    const v = visits.find((x) => x.id === "v1"), chol = !!health.rowan.results[0].isNew
    const all: News[] = [{ id: "n1", kind: "result", title: "New test result", detail: `From your blood test on ${monthDay(inDays(-3))}`, isNew: chol && !newsRead, to: "/result/chol" }, { id: "n2", kind: "message", title: "Message from Dr. Ada", detail: `${monthDay(inDays(-1))}, 9:05 AM`, isNew: !!threads.find((t) => t.id === "ada")?.isNew && !newsRead, to: "/thread/ada" }]
    if (v?.state === "booked") all.push({ id: "n3", kind: "visit", title: `Your visit is on ${longWeekday(v.day)}`, detail: `${monthDay(v.day)} at ${formatTime(v.time)}`, isNew: false, to: "/visit/v1" })
    return wait([...all, { id: "n4", kind: "vaccine", title: "Flu vaccine is due", detail: "You can have it at your visit", isNew: false, to: "/health/vaccines" }])
  },
  readNews: async () => { mine(); newsRead = true; return wait(undefined) },
}
