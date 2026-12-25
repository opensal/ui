// The numbers behind the charts, checked without a browser.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, test } from "node:test"
import { createServer } from "vite"

// Loaded through Vite, which reads the same source the components use.
const FILES = ["line", "area", "bar", "donut", "vitals", "blood-pressure", "medicines", "growth", "plot", "cdc-height"]
const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const C = Object.assign({}, ...(await Promise.all(FILES.map((f) => vite.ssrLoadModule(resolve(`registry/shared/charts/${f}.ts`))))))
const texts = (s) => s.marks.filter((m) => m.kind === "text").map((m) => m.text)
const sound = (s) => { assert.doesNotMatch(JSON.stringify(s), /NaN|Infinity|null|undefined/); for (const r of s.readings) assert.ok(r.x >= 0 && r.x <= s.width + 1); return s }

test("growth percentiles agree with the CDC curves", () => {
  // Published CDC heights for age. Girls at 2 years: 5th 79.25985, 50th 84.97556, 95th 90.67. Boys at 2 years: 50th 86.45220. At 20 years: girls 163.33825, boys 176.84923.
  const { CDC_HEIGHT_GIRLS: G, CDC_HEIGHT_BOYS: B, percentileOf: p } = C
  for (const [ref, months, value, want] of [[G, 24, 84.97555512, 50], [B, 24, 86.45220101, 50], [G, 240, 163.338251, 50], [B, 240, 176.8492322, 50]]) assert.ok(Math.abs(p(ref, months, value) - want) < 0.001)
  // Every curve gives its own percentile back, at every age in the table.
  for (const ref of [G, B]) for (const [m, l, mid, s] of ref.rows) for (const [want, z] of [[5, -1.644854], [25, -0.67449], [75, 0.67449], [95, 1.644854]]) assert.ok(Math.abs(p(ref, m, mid * (1 + l * s * z) ** (1 / l)) - want) < 0.01)
  assert.equal(p(G, 23, 84), null); assert.equal(p(G, 241, 160), null); assert.equal(p(G, 60, 0), null); assert.equal(G.rows.length, 218); assert.equal(B.rows.length, 218)
  assert.deepEqual([0.2, 1, 2, 3, 11, 12, 13, 21, 50, 99.8, null].map(C.percentileText), ["below 1st percentile", "1st percentile", "2nd percentile", "3rd percentile", "11th percentile", "12th percentile", "13th percentile", "21st percentile", "50th percentile", "above 99th percentile", "no percentile at this age"])
  assert.deepEqual([24, 30, 12, 13, 0].map(C.ageText), ["2 years", "2 years 6 months", "1 year", "1 year 1 month", "0 years"])
})
test("a missing reading is never drawn as zero, and never joined as if it were measured", () => {
  const range = { low: 60, high: 100 }, times = [8, 10, 12, 14].map((h) => `2026-12-24T${String(h).padStart(2, "0")}:00`)
  const v = sound(C.vitalsScene({ times, now: times[3], vitals: [{ name: "Pulse", unit: "bpm", values: [80, null, 90, null], range }] }, 816))
  assert.equal(v.rows[1][1], "Not taken"); assert.equal(v.readings[1].rows[0].value, "Not taken"); assert.equal(v.marks.filter((m) => m.dash === "3 4").length, 1); assert.ok(!texts(v).includes("0"))
  const l = sound(C.lineScene({ labelName: "Month", labels: ["Jan", "Feb", "Mar"], series: [{ name: "A", values: [1, null, 3] }] }, 816)); assert.equal(l.rows[1][1], "No data"); assert.equal(l.marks.filter((m) => m.dash === "3 4").length, 1)
  assert.equal(C.vitalsScene({ times, now: times[3], vitals: [{ name: "Pulse", unit: "bpm", values: [null, null, null, null], range }] }, 816), null); assert.equal(C.lineScene({ labelName: "Month", labels: [], series: [] }, 816), null); assert.equal(C.areaScene({ points: [], noun: "x", labelName: "Day" }, 300), null); assert.equal(C.donutScene({ items: [{ label: "A", value: 0 }], noun: "x", labelName: "y" }, 371), null); assert.equal(C.pressureScene({ readings: [] }, 371), null)
})
test("a reading outside the usual scale is still on the chart, with its word", () => {
  const s = sound(C.vitalsScene({ times: ["2026-12-24T08:00", "2026-12-24T09:00"], now: "2026-12-24T10:00", vitals: [{ name: "Pulse", unit: "bpm", values: [38, 190], range: { low: 60, high: 100 }, scale: [50, 120] }] }, 816))
  assert.deepEqual(s.readings.map((r) => r.rows[0].name), ["Pulse, low", "Pulse, high"]); const marks = s.marks.filter((m) => m.ring); assert.equal(marks.length, 2)
  for (const m of marks) { const y = Number(m.d.match(/^M\S+ (\S+?)l/)[1]); assert.ok(y >= 10 && y <= 118, `${y} stays in its row`) }
  const bp = sound(C.pressureScene({ readings: [{ at: "2026-12-01T00:00", systolic: 212, diastolic: 48 }] }, 371)); assert.ok(texts(bp).includes("212/48")); assert.ok(bp.marks.every((m) => m.y === undefined || (m.y >= 0 && m.y <= bp.height)))
})
test("readings are put in date order, and real gaps stay gaps", () => {
  const at = ["2026-12-01T00:00", "2026-01-01T00:00", "2026-02-01T00:00"], s = sound(C.pressureScene({ readings: at.map((a, i) => ({ at: a, systolic: 120 + i, diastolic: 80 })) }, 371))
  assert.deepEqual(s.rows.map((r) => r[1]), ["121", "122", "120"]); assert.ok(s.readings[1].x - s.readings[0].x < 40); assert.ok(s.readings[2].x - s.readings[1].x > 200)
})
test("shares add up from the real total, and one whole part still draws", () => {
  const d = sound(C.donutScene({ items: [{ label: "Attended", value: 412 }, { label: "Moved", value: 58 }, { label: "Cancelled", value: 41 }, { label: "Missed", value: 29 }], noun: "visits", labelName: "Outcome" }, 371)); assert.deepEqual(d.rows.map((r) => r[2]), ["76%", "11%", "8%", "5%"])
  const one = sound(C.donutScene({ items: [{ label: "Attended", value: 5 }, { label: "Missed", value: 0 }], noun: "visits", labelName: "Outcome" }, 371)); assert.equal(one.readings.length, 1); assert.equal(one.rows.length, 2)
  const b = sound(C.barScene({ items: [{ label: "A", value: 0 }, { label: "B", value: 1 }], noun: "referrals", labelName: "Clinic" }, 371)); assert.equal(b.rows[0][2], "0%")
})
test("the medicine time line keeps every course, even one that ended before it starts", () => {
  const s = sound(C.medicinesScene({ start: "2026-07-01T00:00", now: "2026-12-24T12:00", medicines: [{ name: "A", how: "daily", courses: [{ to: "2026-03-01T00:00", dose: "5 mg", when: "Stopped 1 Mar" }, { from: "2026-07-10T00:00", to: "2026-07-11T00:00", dose: "10 mg", when: "10 Jul" }, { from: "2026-08-01T00:00", when: "Started 1 Aug" }] }] }, 816))
  assert.equal(s.rows.length, 3); assert.equal(s.readings.length, 2); assert.equal(s.rows[2][1], "Dose not given"); assert.equal(s.readings[1].rows[0].name, "started 1 Aug")
})
test("every chart fits a phone", () => {
  const fit = (s) => { sound(s); for (const m of s.marks) if (m.kind === "text") { const size = m.size ?? 12, w = (m.text + (m.strong ? ` ${m.strong}` : "") + (m.digits ?? "")).length * size * 0.52, a = m.anchor === "end" ? m.x - w : m.anchor === "middle" ? m.x - w / 2 : m.x; assert.ok(a >= -8 && a + w <= s.width + 10, `${m.text} from ${a} to ${a + w} in ${s.width}`) } }
  const times = Array.from({ length: 13 }, (_, i) => new Date(2026, 11, 23, 8 + i * 2)), M = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")
  for (const width of [296, 326, 358]) {
    fit(C.vitalsScene({ times, now: times[12], vitals: [{ name: "Temperature", unit: "°F", values: times.map((_, i) => 98 + i / 4), range: { low: 97, high: 99.5 } }] }, width)); fit(C.lineScene({ labelName: "Month", labels: M, series: [{ name: "Telehealth", values: M.map((_, i) => i * 13) }] }, width)); fit(C.growthScene({ reference: C.CDC_HEIGHT_GIRLS, points: [{ months: 24, value: 85 }, { months: 200, value: 165 }] }, width)); fit(C.growthScene({ reference: C.CDC_HEIGHT_GIRLS, points: [{ months: 30, value: 88 }] }, width))
    fit(C.barScene({ items: [{ label: "Physiotherapy", value: 38 }], noun: "referrals", labelName: "Clinic" }, width)); fit(C.donutScene({ items: [{ label: "Attended", value: 5 }, { label: "Cancelled", value: 2 }], noun: "visits", labelName: "Outcome" }, width)); fit(C.areaScene({ points: M.map((label, i) => ({ label: `${i + 1} ${label}`, value: i })), noun: "waiting", labelName: "Day" }, width)); fit(C.pressureScene({ readings: times.map((at, i) => ({ at, systolic: 130 + i, diastolic: 80 })), target: { systolic: 130, diastolic: 80 }, formatDate: () => "23 Dec" }, width))
    fit(C.medicinesScene({ start: "2026-07-01T00:00", now: "2026-12-24T12:00", medicines: [{ name: "Metformin", how: "twice a day", ended: "Stopped", courses: [{ to: "2026-12-20T00:00", dose: "500 mg", when: "Stopped 20 Dec" }] }, { name: "Vitamin D", how: "reported by patient", pending: true, courses: [{ from: "2026-12-10T00:00", when: "Reported" }] }] }, width))
  }
})
