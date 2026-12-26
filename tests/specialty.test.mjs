// The rules of the specialty parts, checked without a browser.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, test } from "node:test"
import { createServer } from "vite"

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const load = (f) => vite.ssrLoadModule(resolve(`registry/shared/${f}.ts`))
const forms = await load("specialty/questionnaires"), teeth = await load("specialty/teeth"), uro = await load("specialty/urology"), preg = await load("specialty/pregnancy"), surgery = await load("specialty/surgery"), results = await load("specialty/results"), growth = await load("specialty/growth"), cdc = await load("charts/cdc-height"), gums = await load("specialty/gums"), cycles = await load("specialty/cycles")

test("questionnaires score the way they were published", () => {
  const { PHQ9, GAD7, scoreOf, bandOf, topScore, toAsk } = forms
  assert.equal(PHQ9.questions.length, 9); assert.equal(topScore(PHQ9), 27); assert.equal(GAD7.questions.length, 7); assert.equal(topScore(GAD7), 21)
  const band = (f, s) => bandOf(f.bands, s).name
  assert.deepEqual([0, 4, 5, 9, 10, 14, 15, 19, 20, 27].map((s) => band(PHQ9, s)), ["Minimal", "Minimal", "Mild", "Mild", "Moderate", "Moderate", "Moderately severe", "Moderately severe", "Severe", "Severe"])
  assert.deepEqual([4, 5, 9, 10, 14, 15].map((s) => band(GAD7, s)), ["Minimal", "Mild", "Mild", "Moderate", "Moderate", "Severe"])
  assert.equal(scoreOf(9, [3, 3, 3, 3, 3, 3, 3, 3, 3]), 27); assert.equal(scoreOf(9, [0, 0, 0, 0, 0, 0, 0, 0, null]), null); assert.equal(scoreOf(9, [0, 0]), null)
  assert.deepEqual(toAsk(PHQ9, [0, 0, 0, 0, 0, 0, 0, 0, 1]).map((q) => q.id), ["self-harm"]); assert.deepEqual(toAsk(PHQ9, [3, 3, 3, 3, 3, 3, 3, 3, 0]), [])
})
test("a missing score is a gap in the line and in the table", () => {
  const f = forms.scoresFigure([{ form: forms.PHQ9, scores: [10, 9, null, 5, 4] }], ["a", "b", "c", "d", "e"], [], 760)
  assert.equal(f.marks.filter((m) => m.kind === "path").length, 2); assert.equal(f.rows[2][1], "Not filled in")
})
test("both ways to number teeth name the same tooth", () => {
  const { toothNumber, toothName, UPPER, LOWER, faceSurface } = teeth
  assert.deepEqual(UPPER.map((n) => toothNumber(n, "fdi")).join(" "), "18 17 16 15 14 13 12 11 21 22 23 24 25 26 27 28"); assert.deepEqual(LOWER.map((n) => toothNumber(n, "fdi")).join(" "), "48 47 46 45 44 43 42 41 31 32 33 34 35 36 37 38")
  assert.equal(toothName(14), "Upper left first molar"); assert.equal(toothName(30), "Lower right first molar"); assert.equal(toothName(8), "Upper right central incisor")
  // Facing the patient, the front of the mouth is in the middle: to the right for their right side, to the left for their left.
  assert.equal(faceSurface(3).right, "mesial"); assert.equal(faceSurface(14).left, "mesial"); assert.equal(faceSurface(30).right, "mesial"); assert.equal(faceSurface(19).left, "mesial"); assert.equal(faceSurface(3).top, "buccal"); assert.equal(faceSurface(30).bottom, "buccal")
})
test("a spot is only over the line when it is measured and deeper than the clinic's line", () => assert.equal(gums.spotsOver([{ tooth: 1, depths: [3, 4, null] }, { tooth: 2, depths: [6, 3, 1] }], 3), 2))
test("the diary puts what happens after midnight in the night before", () => {
  const day = { bed: { from: "23:00", to: "06:00" }, voids: [{ at: "06:30", ml: 300 }, { at: "22:59", ml: 100 }, { at: "23:30", ml: 200, urge: true }, { at: "03:00", ml: 200 }], drinks: [] }
  assert.deepEqual(uro.diaryTotals(day), { byDay: 2, byNight: 2, total: 800, nightShare: 50, urgent: 1 }); assert.equal(uro.diaryTotals({ ...day, voids: [] }).nightShare, 0)
  assert.deepEqual(uro.diaryFigure(day, 1232).rows.map((r) => r[0]), ["6:30 AM", "10:59 PM", "11:30 PM", "3:00 AM"])
})
test("weeks of pregnancy count from the due date", () => {
  const { daysAlong, daysLeft, weeksText, bellyOff } = preg
  assert.equal(weeksText(daysAlong("2027-03-13", "2026-12-22")), "28 weeks, 3 days"); assert.equal(daysLeft("2027-03-13", "2026-12-22"), 81); assert.equal(weeksText(daysAlong("2027-03-13", "2027-03-13")), "40 weeks"); assert.equal(daysLeft("2027-03-13", "2027-03-15"), -2); assert.equal(weeksText(8), "1 week, 1 day")
  assert.equal(bellyOff({ week: 28, cm: 30 }, 2), null); assert.equal(bellyOff({ week: 28, cm: 31 }, 2), "high"); assert.equal(bellyOff({ week: 28, cm: 25 }, 2), "low")
  for (const today of ["2026-06-10", "2026-12-22", "2027-03-20"]) for (const width of [340, 1232]) assert.ok(preg.pregnancyFigure("2027-03-13", today, [], width).marks.every((m) => !("x" in m) || Number.isFinite(m.x)), `${today} at ${width}`)
})
test("an empty checklist is never ready", () => { assert.equal(surgery.allDone([]), false); assert.equal(surgery.allDone([{ state: "done" }, { state: "waiting" }]), false); assert.equal(surgery.allDone([{ state: "done" }]), true) })
test("a number over the range stays plain until the lab or the clinic says high", () => {
  const plain = results.resultFigure([{ when: "Today", value: 40 }], { high: 4 }, 392), said = results.resultFigure([{ when: "Today", value: 40, status: "high" }], { high: 4 }, 392), inks = (f) => f.marks.map((m) => m.fill ?? m.ink)
  assert.ok(!inks(plain).includes("status-high")); assert.ok(inks(said).includes("status-high")); assert.equal(said.rows[0][1], "40.0, high")
})
test("growth uses the reference it is given, and claims no percentile without one", () => {
  const m = { id: "h", label: "Height", unit: "cm", points: [{ months: 48.3, value: 101.6 }] }
  assert.equal(growth.growthNow({ ...m, reference: cdc.CDC_HEIGHT_GIRLS }).percentile, "56th percentile"); assert.equal(growth.growthNow(m).percentile, null); assert.deepEqual(growth.growthFigure(m, 24, 72, 780).head, ["Age", "Height, cm"])
})
test("every stage of the day keeps its name, however short it is", () => {
  const stages = [{ name: "Arrive", from: "07:00", to: "08:53" }, { name: "Anesthesia", from: "08:53", to: "09:30" }, { name: "Operation", from: "09:30", to: "16:00" }]
  for (const width of [1000, 1232]) assert.deepEqual(surgery.dayFigure(stages, "08:18", width).marks.filter((m) => m.y === 52.5).map((m) => m.text), stages.map((s) => s.name))
})
test("cycles are counted from one first day to the next, and the current one has no length", () => {
  const d = (n) => Array.from({ length: n }, (_, i) => ({ day: i + 1, flow: "light" })), list = [{ start: "2026-10-13", days: d(8) }, { start: "2026-11-09", days: [...d(9), { day: 22, flow: "spotting" }] }, { start: "2026-12-09", days: [{ day: 1, flow: "heavy" }, { day: 2, flow: "heavy" }] }]
  assert.deepEqual([0, 1, 2].map((i) => cycles.cycleLength(list, i)), [27, 30, null]); assert.equal(cycles.dayOfCycle(list[2], "2026-12-22"), 14); assert.equal(cycles.periodDays(list[1]), 9)
  assert.deepEqual(cycles.cycleSummary(list), { lengths: "27 to 30", bleeding: "2 to 9", heavy: 2 }); assert.deepEqual(cycles.weekOf("2026-12-13"), ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"])
  const long = [{ start: "2026-09-01", days: d(5) }, { start: "2026-11-05", days: d(1) }], f = cycles.cyclesFigure(long, "2026-11-05", 1232); assert.ok(f.marks.every((m) => m.kind !== "rect" || m.x + m.width <= 1232), "a 65 day cycle still fits")
})
test("an axis that starts above zero never hides a value or the range", () => {
  const f = results.resultFigure([{ when: "a", value: 6 }, { when: "b", value: 13 }], { low: 12, high: 15.5 }, 392, 1, 9); for (const m of f.marks) if (m.kind === "circle" || m.kind === "rect") assert.ok(m.y >= 20 && m.y + (m.height ?? 0) <= 197, JSON.stringify(m))
})
