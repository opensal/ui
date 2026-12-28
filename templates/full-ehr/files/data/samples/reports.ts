import "server-only"

import type { Answer, Bar, Overview, Question, ReportSource } from "../reports"
import { get } from "./chart"

const B = (label: string, value: number, text?: string, href?: string): Bar => ({ label, value, ...(text && { text }), ...(href && { href }) }), P = (names: string, ...v: number[]) => names.split(" ").map((label, i) => ({ label, value: v[i] }))
const WHY = (a: number, b: number, c: number, d: number) => [B("Member number wrong", a, undefined, "/insurance?show=fix"), B("Approval missing", b, undefined, "/insurance?tab=approvals"), B("Code did not match", c, undefined, "/insurance?show=fix"), B("Sent too late", d, undefined, "/insurance?show=fix")]
const T = (a: number, b: number, c: number, d: number) => [B("Waiting", a, `${a} min`), B("With the nurse", b, `${b} min`), B("With the clinician", c, `${c} min`), B("Finishing the note", d, `${d} min`)]
const OVER: Record<"Week" | "Month" | "Year", Overview> = {
  Week: { name: "Last week", visits: [107, "4 more"], collected: [84, "of billed"], missed: ["6.1%", "was 5.4%"], fresh: [9, "3 by a friend"], money: { total: 9.24, change: "last week, up 3%", points: P("Mon Tue Wed Thu Fri", 1.7, 2.1, 1.6, 2.2, 1.64) }, claims: { detail: "3 of 51 claims last week, 6%", bars: WHY(1, 1, 1, 0) }, byClinician: [B("Dr. Test", 44), B("Dr. Sample", 38), B("Nurse Demo", 25)], times: T(12, 8, 18, 7) },
  Month: { name: "December", visits: [488, "31 more"], collected: [87, "of billed"], missed: ["5.6%", "was 7.1%"], fresh: [37, "12 by a friend"], money: { total: 38.4, change: "in December, up 10%", points: P("Jul Aug Sep Oct Nov Dec", 31.2, 29.8, 34.1, 35.6, 34.9, 38.4) }, claims: { detail: "11 of 212 claims in December, 5%", bars: WHY(5, 3, 2, 1) }, byClinician: [B("Dr. Test", 201), B("Dr. Sample", 174), B("Nurse Demo", 113)], times: T(11, 8, 19, 6) },
  Year: { name: "2026", visits: [5412, "380 more"], collected: [89, "of billed"], missed: ["6.4%", "was 7.9%"], fresh: [402, "131 by a friend"], money: { total: 398.6, change: "in 2026, up 8%", points: P("Q1 Q2 Q3 Q4", 94.2, 100.4, 95.1, 108.9) }, claims: { detail: "142 of 2,390 claims in 2026, 6%", bars: WHY(61, 42, 27, 12) }, byClinician: [B("Dr. Test", 2204), B("Dr. Sample", 1938), B("Nurse Demo", 1270)], times: T(13, 8, 19, 7) },
}
const COUNT: Record<Question["have"], [number, number, number]> = { Diabetes: [214, 61, 38], "High blood pressure": [412, 57, 74], Asthma: [96, 4, 21] }
const SHARE: Record<Question["split"], [string, number][]> = { Age: [["45 to 64", 55], ["65 and over", 33], ["18 to 44", 10], ["Under 18", 2]], Clinician: [["Dr. Test", 57], ["Dr. Sample", 27], ["Nurse Demo", 16]], Insurance: [["Sample Health", 43], ["Demo Mutual", 28], ["Medicare", 23], ["No insurance", 6]] }
function answer(q: Question): Answer { const people = COUNT[q.have][["Anything", "A1c over 8%", "No visit in 6 months"].indexOf(q.also)]; let left = people; const of = SHARE[q.split]; return { people, parts: of.map(([label, share], i) => { const value = i === of.length - 1 ? left : Math.round((people * share) / 100); left -= value; return { label, value } }) } }
const WHO: Record<string, [patient: string, why: string][]> = {
  missed: [["ben", "Wednesday 2:00, no phone number"], ["iris", "Wednesday 3:30, no phone number"], ["noor", "Friday 9:00, said she forgot"], ["esme", "Friday 11:00, no phone number"]], claims: [["esme", "C-2207, member number"], ["rowan", "C-2211, approval missing"], ["ben", "C-2209, old address"]], results: [["rowan", "Potassium 6.1, today"], ["esme", "Ferritin, yesterday"], ["maya", "Blood count, yesterday"]], open: [["maya", "Today, note not signed"], ["esme", "Dec 24, note not signed"]], medicine: [["finn", "Amlodipine 5 mg"], ["rowan", "Lisinopril 20 mg"], ["maya", "Propranolol 40 mg"]],
  vaccines: [["theo", "Flu, Dec 23"], ["noor", "COVID-19, Dec 22"]], access: [["rowan", "Dr. Test, today 9:31"], ["theo", "Dr. Sample, today 8:40"]], away: [["iris", "First visit still to come"]], day: [["finn", "Card, $30.00"], ["ben", "Card, $30.00"]],
}, ANY: [string, string][] = [["rowan", "A1c 7.8%"], ["esme", "Screening 4 months late"], ["noor", "Vaccine due"], ["finn", "At goal"], ["theo", "Letter missing"]]
const place = globalThis as typeof globalThis & { sampleQuestions?: Question[] }, saved = () => (place.sampleQuestions ??= [])

export const reports: ReportSource = {
  async reports() {
    return {
      overview: OVER, saved: structuredClone(saved()), measures: [
        { id: "pressure", name: "Blood pressure under 140/90", detail: "412 people with high blood pressure", now: 71, goal: 68, due: 0 }, { id: "a1c", name: "Diabetes: A1c in the last 6 months", detail: "214 people with diabetes", now: 84, goal: 80, due: 0 }, { id: "a1c-high", name: "Diabetes: A1c over 9% (fewer is better)", detail: "214 people with diabetes", now: 8, goal: 10, fewer: true, due: 0 }, { id: "eyes", name: "Diabetes: eye exam this year", detail: "214 people with diabetes", now: 58, goal: 65, due: 90 },
        { id: "cervical", name: "Cervical screening", detail: "538 people", now: 62, goal: 70, due: 204 }, { id: "breast", name: "Breast screening", detail: "301 people", now: 66, goal: 72, due: 102 }, { id: "colon", name: "Colon screening", detail: "486 people", now: 69, goal: 65, due: 0 }, { id: "flu", name: "Flu vaccine", detail: "1,284 people", now: 48, goal: 60, due: 668 },
      ],
      ready: [{ id: "day", name: "Day sheet", detail: "Every payment, day by day" }, { id: "claims", name: "Unpaid claims", detail: "By insurer and how long" }, { id: "away", name: "People not seen for a year", detail: "312 people" }, { id: "results", name: "Results nobody has reviewed", detail: "3 today" }, { id: "open", name: "Visits not closed", detail: "2, oldest is 4 days" }, { id: "medicine", name: "People on a medicine", detail: "Pick a medicine" }, { id: "vaccines", name: "Vaccines given", detail: "For the state registry" }, { id: "access", name: "Who opened which chart", detail: "Last 30 days" }],
    }
  },
  async askReport(_who, q) { return answer(q) },
  async peopleIn(_who, of) {
    return (Object.hasOwn(WHO, of) ? WHO[of] : ANY).map(([id, why]) => { const c = get(id); return { who: { id: c.id, name: c.name, face: c.face, born: c.born, record: c.record }, doctor: c.doctor, why } })
  },
  async saveQuestion(_who, q) { if (!saved().some((s) => JSON.stringify(s) === JSON.stringify(q))) saved().unshift({ ...q }) },
  async sendReports() {},
  async messageDue(_who, list) { return { "Care gaps due": 288, "Flu vaccine": 644, "Diabetes list": 206 }[list] ?? 0 },
}
