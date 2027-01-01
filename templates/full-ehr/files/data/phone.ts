import "server-only"

import { some, text } from "@/lib/check"
import { isoOf, isoToday } from "@/lib/day"
import { once } from "@/lib/once"
import { No, person } from "@/lib/phone"
import { isUnread, readAll, UNREAD } from "@/lib/unread"
import type { Chart, LabTest, Level } from "./chart"
import { speech } from "./connections"
import { source } from "./index"
import { LONGEST, RATE, wavOf } from "./speech"
import type { Letter } from "./work"

/*
 * WHAT THE PROVIDER APP GETS. Each answer is made only from your own Source, so the rights, the proof before signing and the access log are the same as in the browser.
 * It sends what a phone shows and nothing more. The shapes are the ones in the app's data/source.ts.
 */
type Fact = { id: string; title: string; detail?: string; value?: string; status?: { kind: "normal" | "high" | "low" | "critical" | "pending"; label?: string } }
type Part = { id: string; title: string; text: string; written?: boolean }
type Kind = NonNullable<Fact["status"]>["kind"]
const STATUS: Record<Level, Kind | null> = { ok: "normal", pending: "pending", high: "high", low: "low", critical: "critical", plain: null }
const status = (m: { level: Level; text: string }): Pick<Fact, "status"> => { const kind = STATUS[m.level]; return kind ? { status: { kind, label: m.text } } : {} }
/** "2:15" is in the afternoon: no clinic opens before six. As "14:15". */
const clock = (t: string) => { const [h, m] = t.split(":").map((x) => parseInt(x, 10)), late = /pm/i.test(t) ? h % 12 + 12 : /am/i.test(t) ? h % 12 : h < 6 ? h + 12 : h; return `${String(late).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}` }
const fromMinutes = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), count = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
const lost = (): never => { throw new No("NOT_FOUND") }
const tests = (c: Chart) => c.labs.flatMap((g) => g.tests.map((test) => ({ group: g.group, test, id: slug(`${g.group} ${test.name}`) }))), last = (t: LabTest) => { for (let i = t.values.length - 1; i >= 0; i--) if (t.values[i] !== null) return i; return -1 }
/** "Aug 17" among the days of the labs, as 2026-08-17: the newest one that is not after today. */
const labDay = (d: string) => { if (d === "Today") return isoToday(); const now = isoToday(), y = Number(now.slice(0, 4)), whole = isoOf(d); if (/\d{4}/.test(d)) return whole; const a = isoOf(`${d}, ${y}`); return a && a > now ? isoOf(`${d}, ${y - 1}`) : a }
/** The test that a letter from the lab is about: its title starts with the name. */
const testOf = (c: Chart, l: Letter) => tests(c).filter((x) => l.title.toLowerCase().startsWith(x.test.name.toLowerCase())).sort((a, b) => b.test.name.length - a.test.name.length)[0]
const letters = async (me: Awaited<ReturnType<typeof person>>) => { const i = await source().inbox(me); return { ...i, all: [...i.open, ...i.done] } }
const need = async (me: Awaited<ReturnType<typeof person>>, id: string) => (await letters(me)).all.find((l) => l.id === id) ?? lost()
const chartOf = async (me: Awaited<ReturnType<typeof person>>, id: string) => (await source().chart(me, id)) ?? lost()

// ---- The note. A phone writes three parts. They are kept in the words of the note, each under its own title, so the browser shows them too.
// Words from speech that nobody has read keep a line above them that says so, in the browser and after the phone was closed.
const PARTS = [["says", "What they say"], ["found", "What you found"], ["plan", "Assessment and plan"]] as const
const marked = (p: Part): Part => (isUnread(p.text) ? { ...p, text: readAll(p.text).trim(), written: true } : p)
const parts = (history: string): Part[] => split(history).map(marked)
const split = (history: string): Part[] => {
  const at = PARTS.map(([, title]) => history.search(new RegExp(`^${title}$`, "m")))
  if (at.every((x) => x < 0)) return PARTS.map(([id, title], i) => ({ id, title, text: i ? "" : history }))
  const first = Math.min(...at.filter((x) => x >= 0)), before = history.slice(0, first).trim()
  return PARTS.map(([id, title], i) => { if (at[i] < 0) return { id, title, text: id === "says" ? before : "" }; const end = Math.min(...at.filter((x) => x > at[i]), history.length), own = history.slice(at[i] + title.length, end).trim(); return { id, title, text: id === "says" && before ? `${before}\n${own}` : own } })
}
const whole = (p: Part[]) => (p.slice(1).every((x) => !x.text.trim()) && !p[0].written ? p[0].text.trim() : p.filter((x) => x.text.trim()).map((x) => `${x.title}\n${x.written ? `${UNREAD}\n` : ""}${x.text.trim()}`).join("\n\n"))
const checked = (v: unknown): Part[] => { if (!Array.isArray(v) || v.length !== 3) throw new Error("Bad request"); return PARTS.map(([id, title], i) => { if (v[i]?.id !== id) throw new Error("Bad request"); return { id, title, text: text(v[i].text, 20000), ...(v[i].written === true && { written: true }) } }) }
/** What was written on a computer and stands beside the words: the exam and the diagnoses. Whoever signs on a phone has to see it. */
const beside = (c: Chart) => { const { exam, plan } = c.visit.note; return [...(Object.entries(exam) as [string, { state: string; found: string }][]).filter(([, e]) => e.found.trim() && e.state !== "not-examined").map(([k, e]) => ({ title: `Exam: ${k}, ${e.state === "normal" ? "normal" : "not normal"}`, text: e.found })), ...plan.map((p) => ({ title: `${p.name}, ${p.code}`, text: p.text }))] }

const AGREED = "The patient agreed that the visit is listened to, to write the note."
/** Words come only from a visit that is open, after the patient said yes, and for somebody who may write in the chart. */
const mayListen = (me: { rights: string[] }) => !!speech() && me.rights.includes("write")

export const RECORDS: Record<string, (x: Record<string, unknown>) => Promise<unknown>> = {
  async today() {
    const me = await person(), [d, box] = await Promise.all([source().day(me), letters(me).catch(() => null)]), now = d.now?.visit ?? d.next?.visit
    return {
      hello: d.greeting, date: d.date, next: now ? { when: d.now ? d.now.where : `Next, at ${now.time}`, patient: now.person.id, name: now.person.name, reason: now.reason } : null,
      visits: d.visits.map((v) => ({ id: v.id, patient: v.person.id, time: clock(v.time), name: v.person.name, reason: v.reason, ...(/video/i.test(v.room) ? { video: true } : /\d/.test(v.room) && { place: v.room }), ...(v.state === "done" ? { state: "done" } : v.state !== "booked" && { state: "here" }) })),
      needs: (box?.open ?? []).flatMap((l) => l.folder === "result" && l.mark.level !== "ok" ? [{ id: l.id, kind: "result", title: `${l.title}, ${l.patient.name}`, detail: [l.by, l.at].filter(Boolean).join(", "), ...(l.mark.level === "critical" && { critical: true }), place: { to: "result", id: l.id, patient: l.patient.id } }] : l.folder === "refill" ? [{ id: l.id, kind: "refill", title: `Refill for ${l.patient.name}`, detail: l.title, place: { to: "refill", id: l.id, patient: l.patient.id } }] : []).sort((a, b) => Number(!!("critical" in b)) - Number(!!("critical" in a))),
    }
  },
  async inbox() {
    const me = await person(), box = await letters(me), KIND = { message: "patient", result: "result", refill: "refill", staff: "team" } as const
    return box.all.filter((l) => l.folder in KIND && (!l.done || l.folder === "message" || l.folder === "staff")).map((l) => {
      const kind = KIND[l.folder as keyof typeof KIND], talk = kind === "patient" || kind === "team", name = kind === "patient" ? l.patient.name : l.by && l.by.length < 40 && kind !== "refill" ? l.by : l.patient.name, ours = l.done === "Replied" ? box.sent.find((s) => s.to === (kind === "team" ? l.by : l.patient.name)) : undefined, open = !l.done
      return { id: l.id, kind, name, preview: talk ? ours?.words ?? l.words : kind === "refill" ? l.title : `${l.title}, ${l.patient.name}`, when: l.at, ...(open && l.mark.text !== "Read" && { unread: 1 }), ...(open && l.mark.level === "critical" && { urgent: true }), detail: kind === "patient" ? `Born ${l.patient.born}` : `About ${l.patient.name}`, patient: l.patient.id,
        messages: talk ? [{ id: "1", text: l.words, at: l.at }, ...(ours ? [{ id: "2", text: ours.words, at: ours.at, mine: true, state: "sent" }] : [])] : [], ...(open && l.draft && { suggestions: [l.draft] }), ...(!talk && { place: { to: kind, id: l.id, patient: l.patient.id } }) }
    })
  },
  async send(x) { const me = await person(), id = some(x.thread, 100), words = some(x.text, 5000); await need(me, id); await once(me.id, some(x.key), async () => { await source().reply(me, id, words) }); return {} },
  async refill(x) {
    const me = await person(), l = await need(me, some(x.id, 100)); if (l.folder !== "refill") return lost()
    const c = await chartOf(me, l.patient.id), m = c.medicines.find((y) => l.medicine && y.name.startsWith(l.medicine)), s = status(l.mark)
    return { id: l.id, patient: c.id, name: c.name, from: l.words, refill: { medicine: l.medicine ?? l.title, directions: m?.how ?? "Not on their list of medicines", amount: l.title.split(", ").slice(1).join(", ") || "As before", refills: 0, ...(m?.filled && { lastGiven: m.filled }) },
      checks: [...(l.background ? [{ id: "about", label: l.background, status: "pending", word: "Look" }] : []), { id: "supply", label: l.by || "Supply", ...("status" in s ? { status: s.status!.kind, word: l.mark.text } : { status: "pending", word: "Look" }) }, { id: "allergies", label: c.allergyLine ? `Allergies: ${c.allergyLine}` : "Allergies not asked yet", status: "pending", word: "Look" }], ...(l.done && { answered: l.done }) }
  },
  async "answer-refill"(x) {
    const me = await person(), l = await need(me, some(x.id, 100)), a = x.answer as { answer?: string; reason?: string }, reason = text(a?.reason ?? "", 1000); if (l.folder !== "refill" || !["approved", "declined"].includes(a?.answer ?? "")) throw new Error("Bad request")
    const c = await chartOf(me, l.patient.id), m = c.medicines.find((y) => l.medicine && y.name.startsWith(l.medicine)) ?? lost(); if (a.answer === "declined" && !reason) throw new Error("Bad request")
    // Asked before `once`, so a check that is still missing is never kept as an answer.
    if (a.answer === "approved" && !me.proved) throw new No("NEEDS_PROOF")
    return once(me.id, some(x.key), async () => {
      if (a.answer === "approved") { await source().changeChart(me, c.id, { do: "refill", name: m.name, count: /\d+/.exec(l.title.split(", ").slice(1).join(", "))?.[0] ?? "30", refills: "0" }); return `Approved by ${me.name}, just now. One supply, with no more refills.` }
      await source().changeChart(me, c.id, { do: "refuse-refill", name: m.name, why: "Other", words: reason, offerVisit: false }); return `Declined by ${me.name}, just now. ${reason}`
    })
  },
  async calendar(x) {
    const me = await person(), day = /^\d{4}-\d\d-\d\d$/.test(String(x.day)) ? String(x.day) : isoToday(), w = await source().week(me, day), slots = w.visits.filter((v) => v.day === day), from = Math.min(9 * 60, ...slots.map((v) => v.from)), to = Math.max(17 * 60, ...slots.map((v) => v.from + v.minutes))
    return { today: w.today, start: fromMinutes(Math.floor(from / 60) * 60), end: fromMinutes(Math.min(1439, Math.ceil(to / 60) * 60)), ...(w.now !== null && w.today === day && { now: fromMinutes(w.now) }), columns: w.staff.map((s) => ({ id: s.id, name: s.name })), visits: slots.filter((v) => w.staff.some((s) => s.id === v.with || s.name === v.with)).map((v) => ({ id: v.id, patient: v.patient.id, column: w.staff.find((s) => s.id === v.with || s.name === v.with)!.id, start: fromMinutes(v.from), minutes: v.minutes, name: v.patient.name, detail: v.video && !/video/i.test(v.what) ? `${v.what}, video` : v.what, ...(v.arrived && { state: "here" }) })) }
  },
  async "find-patients"(x) { const me = await person(), words = some(x.words, 100); return (await source().findPeople(me, words)).map((p) => ({ id: p.id, name: p.name, born: p.born, recordNumber: p.record })) },
  async "known-patients"() {
    const me = await person(), [d, seen] = await Promise.all([source().day(me), source().findPeople(me, "")]), today = d.visits.map((v) => ({ id: v.person.id, name: v.person.name, born: v.person.born, recordNumber: v.person.record, detail: [v.time, /not yet/i.test(v.room) ? "" : v.room].filter(Boolean).join(", ") })), on = new Set(today.map((p) => p.id))
    return [{ title: "Today", patients: today.filter((p, i) => today.findIndex((q) => q.id === p.id) === i) }, { title: "Opened lately", patients: seen.filter((p) => !on.has(p.id)).map((p) => ({ id: p.id, name: p.name, born: p.born, recordNumber: p.record })) }].filter((g) => g.patients.length)
  },
  async chart(x) {
    const me = await person(), c = await chartOf(me, some(x.patient, 100)), all = tests(c), v = c.vitals[c.vitals.length - 1], label = (n: string, value: string | undefined, unit?: string, id = slug(n)) => ({ id, label: n, ...(value && { value: unit ? value.replace(new RegExp(`\\s*${unit.replace(/[%°]/g, "\\$&")}$`), "") : value, ...(unit && { unit }), when: v?.when }) })
    const wrong = all.filter((t) => last(t.test) >= 0 && t.test.flags[last(t.test)]), worst = wrong.find((t) => t.test.flags[last(t.test)] === "critical"), box = c.alert ? (await letters(me).catch(() => null))?.open.find((l) => l.folder === "result" && l.patient.id === c.id && l.mark.level === "critical") : undefined, t = worst?.test, flag = { high: "high", low: "low", critical: "critical" } as const
    const points = t ? t.values.flatMap((n, i) => { const at = labDay(c.labDays[i]); return n === null || !at ? [] : [{ at: `${at}T12:00:00`, value: n, ...(t.flags[i] === "critical" && { status: "critical" as const, label: c.labDays[i] }) }] }) : []
    const part = (line: string, facts: Fact[]) => ({ line: facts.length ? line : "Nothing recorded", facts }), none = /^(none|no known)/i.test(c.allergyLine)
    return {
      id: c.id, name: c.name, age: `${c.age.replace(/\D+$/, "")} years`, recordNumber: c.record, ...(c.allergies.length ? { allergies: c.allergies.map((a) => a.name) } : none && { allergies: "none" }),
      ...(c.alert && { alert: { result: box?.id ?? worst?.id ?? "", title: t ? `${t.name} ${t.values[last(t)]} ${t.unit}` : c.alert, detail: t ? c.alert : "Open the result" } }),
      ...(worst && points.length > 1 && { trend: { result: box?.id ?? worst.id, title: worst.test.name, name: worst.test.name, unit: worst.test.unit, range: { low: worst.test.low, high: worst.test.high }, points } }),
      vitals: v ? [label("Pressure", v.pressure, "mmHg"), label("Pulse", v.pulse), label("Temperature", v.temperature, "°F"), label("Oxygen", v.oxygen, "%"), label("Weight", v.weight, "lb")].filter((q) => "value" in q) : [],
      parts: {
        problems: part(c.problems.slice(0, 2).map((p) => p.name).join(", ") + (c.problems.length > 2 ? `, ${c.problems.length - 2} more` : ""), c.problems.map((p, i) => ({ id: String(i), title: p.name, detail: p.code, value: `Since ${p.since}`, ...status(p.state) }))),
        medicines: part(count(c.medicines.length, "medicine"), c.medicines.map((m, i) => ({ id: String(i), title: m.name, detail: m.how, ...status(m.state) }))),
        results: part(wrong.length ? `${wrong.length} outside range` : count(all.length, "result"), all.filter((q) => last(q.test) >= 0).map((q) => { const i = last(q.test), f = q.test.flags[i]; return { id: q.id, title: q.test.name, detail: `${q.group}, ${c.labDays[i]}`, value: `${q.test.values[i]} ${q.test.unit}`, status: { kind: f ? flag[f] : "normal" } } })),
        visits: part(`Last: ${c.last}`, c.records.filter((r) => r.kind === "Visits").map((r) => ({ id: r.id, title: r.what, detail: [r.by, r.when].join(", "), value: r.open ? "Open" : undefined }))),
        documents: part(count(c.documents.length, "document"), c.documents.map((d, i) => ({ id: String(i), title: d.name, detail: d.when, ...status(d.state) }))),
      },
    }
  },
  async result(x) {
    const me = await person(), id = some(x.id, 200), c = await chartOf(me, some(x.patient, 100)), box = await letters(me).catch(() => null), l = box?.all.find((y) => y.id === id && y.patient.id === c.id && y.folder === "result"), hit = l ? testOf(c, l) : tests(c).find((y) => y.id === id); if (!hit) return lost()
    const { test: t, group } = hit, i = last(t); if (i < 0) return lost()
    const day = labDay(c.labDays[i]) ?? "", critical = t.flags[i] === "critical", done = critical ? c.visit.critical : undefined, letter = l ?? box?.all.find((y) => y.folder === "result" && y.patient.id === c.id && testOf(c, y)?.id === hit.id)
    return { id, patient: c.id, name: c.name, recordNumber: c.record, ...(letter?.words && { summary: letter.words }), earlier: t.values.slice(0, i).flatMap((v, n) => { const d = labDay(c.labDays[n]); return v === null || !d ? [] : [{ date: d, value: String(v) }] }),
      panel: { id: hit.id, name: group, shortName: group.toLowerCase(), date: day, taken: `Taken ${c.labDays[i] === "Today" ? "today" : c.labDays[i]}`, results: [{ id, name: t.name, value: String(t.values[i]), unit: t.unit, range: { low: t.low, high: t.high }, ...(critical ? { critical: true } : t.flags[i] && { flag: t.flags[i] }) }], acknowledged: done ? { by: done.by, when: done.when, note: done.did } : letter?.done ? { by: letter.done, when: letter.at } : null } }
  },
  async acknowledge(x) {
    const me = await person(), patient = some(x.patient, 100), id = some(x.id, 200), did = text(x.did ?? "", 2000), c = await chartOf(me, patient), box = await letters(me), l = box.all.find((y) => y.id === id && y.patient.id === patient) ?? box.all.find((y) => y.folder === "result" && y.patient.id === patient && testOf(c, y)?.id === id), hit = l ? testOf(c, l) : tests(c).find((y) => y.id === id); if (!hit) return lost()
    const critical = hit.test.flags[last(hit.test)] === "critical"; if (critical && !did) throw new Error("Bad request")
    return once(me.id, some(x.key), async () => { if (critical) await source().acknowledge(me, patient, did); else if (l && !l.done) await source().finish(me, l.id); else throw new Error("Nothing to acknowledge"); return { by: me.name, when: "just now", ...(did && { note: did }) } })
  },
  async note(x) { const me = await person(), c = await chartOf(me, some(x.patient, 100)), s = c.visit.signed; return { patient: c.id, name: c.name, parts: parts(c.visit.note.history), beside: beside(c), listens: mayListen(me) && c.records.some((r) => r.open), ...(s && { signed: `Signed by ${s.by}, ${s.when}.` }) } },
  async "save-note"(x) { const me = await person(), id = some(x.patient, 100), p = checked(x.parts), c = await chartOf(me, id); if (c.visit.signed) throw new No("NOT_ALLOWED"); await source().changeChart(me, id, { do: "note", ...c.visit.note, history: whole(p) }); return {} },
  /** Their yes to being heard goes into the record of this visit, with who asked and when. */
  async agreed(x) { const me = await person(), id = some(x.patient, 100), c = await chartOf(me, id), open = c.records.find((r) => r.open); if (!open) throw new No("NOT_ALLOWED"); await source().addToRecord(me, id, open.id, AGREED); return {} },
  /** One stretch of speech, sent as soon as somebody pauses. The words go back to the phone. Nothing is kept here: not the sound, and not the words until the note is saved. */
  async heard(x) {
    const me = await person(), c = await chartOf(me, some(x.patient, 100)), open = c.records.find((r) => r.open), ears = speech()
    if (!ears || !mayListen(me) || c.visit.signed || !open?.added?.some((a) => a.text === AGREED)) throw new No("NOT_ALLOWED")
    if (typeof x.sound !== "string") throw new Error("Bad request")
    const sound = Buffer.from(x.sound, "base64"); if (sound.length % 2 || sound.length < RATE * 0.4 || sound.length > RATE * 2 * LONGEST) throw new Error("Bad request")
    return { words: await ears.hear(wavOf(sound)) }
  },
  async "sign-note"(x) {
    const me = await person(), id = some(x.patient, 100), p = checked(x.parts); if (!me.proved) throw new No("NEEDS_PROOF")
    // Words that software wrote and nobody read are never signed.
    if (p.some((q) => (q.written && q.text) || isUnread(q.text)) || !p.some((q) => q.text)) throw new No("NOT_ALLOWED")
    return once(me.id, some(x.key), async () => { const c = await chartOf(me, id); if (JSON.stringify(beside(c)) !== JSON.stringify(x.beside ?? [])) throw new No("FAILED"); await source().changeChart(me, id, { do: "note", ...c.visit.note, history: whole(p) }); await source().signNote(me, id); return `Signed by ${me.name}, just now.` })
  },
}
