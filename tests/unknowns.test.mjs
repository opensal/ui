// What a real backend often leaves out: a lab's range, a day, an arm, a signature. The screens say it isn't known, and never fill it in.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, test } from "node:test"
import { createServer } from "vite"

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const load = (f) => vite.ssrLoadModule(resolve(f)), { createElement } = await import("react"), { renderToStaticMarkup } = await import("react-dom/server")
const L = await load("registry/shared/blocks/labs.ts"), K = await load("registry/shared/blocks/care.ts"), C = await load("registry/shared/clinical.ts")
const words = (panel) => { let said; const Probe = () => { said = L.useLabs({ panels: [{ id: "p", name: "Chemistry", date: "2026-12-01", taken: "", ...panel }], today: "2026-12-02" }).list[0]; return null }; renderToStaticMarkup(createElement(Probe)); return said }
const range = { low: 3.5, high: 5 }

test("the lab's own flag counts for more than the range, and critical for more than both", () => {
  assert.equal(L.labLevel({ id: "1", name: "K", value: "4", range, flag: "high" }), "high"); assert.equal(L.labLevel({ id: "1", name: "K", value: "4", flag: "low" }), "low")
  assert.equal(L.labLevel({ id: "1", name: "K", value: "4", range, flag: "low", critical: true }), "critical"); assert.equal(L.labLevel({ id: "1", name: "K", value: "4" }), null)
})
test("a panel is only called in range when every result in it is", () => {
  const good = { id: "1", name: "K", value: "4", range }, bare = { id: "2", name: "TSH", value: "2.1" }
  assert.equal(words({ results: [good] }).words, "All in range"); assert.equal(words({ results: [good, bare] }).words, "None flagged"); assert.equal(words({ results: [bare] }).words, "No ranges given")
  assert.equal(words({ results: [good, { ...bare, flag: "abnormal" }] }).words, "1 outside range"); assert.equal(words({ results: [good], date: "" }).day, "No date")
})
test("not knowing about earlier results is not the same as having none", () => { assert.equal(L.changeWords({ id: "1", name: "K", value: "4" }), "No earlier result"); assert.equal(L.changeWords({ id: "1", name: "K", value: "4", earlier: "unknown" }), "Earlier results not known") })
test("a vaccine with a lot and no arm doesn't make one up", () => { const v = { id: "1", vaccine: { text: "Flu" }, date: "2026-10-01", status: "given_here", lot: "A1" }; assert.equal(K.vaccineDetail({ ...v, arm: "left" }), ", left arm"); assert.equal(K.vaccineDetail(v), ""); assert.doesNotMatch(K.vaccineDetail({ ...v, place: "City Pharmacy" }), / arm|undefined/) })
test("a prescription can be over without a day", () => { const p = { id: "1", medicine: { text: "A" }, strength: "5 mg", directions: "Once" }; assert.equal(C.isOver(p), false); assert.equal(C.isOver({ ...p, over: true }), true); assert.equal(C.isOver({ ...p, ended: "2026-01-01" }), true) })
test("a note is only called signed when the backend said so", async () => {
  const { PatientSummary } = await load("registry/web/blocks/patient-summary.tsx"), html = (status) => renderToStaticMarkup(createElement(PatientSummary, { patient: { name: "Rowan Sample" }, allergies: [], notes: [{ id: "n", title: "Letter", status, date: "2026-11-02" }], today: "2026-12-02" }))
  assert.match(html("signed"), /Signed 2 Nov/); assert.match(html("filed"), /Filed 2 Nov/); assert.doesNotMatch(html("filed"), /Signed/); assert.doesNotMatch(html("draft"), /Signed/)
})
