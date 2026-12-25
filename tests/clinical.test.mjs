// The rules of the clinical blocks, checked without a browser.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, test } from "node:test"
import { createServer } from "vite"

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const C = await vite.ssrLoadModule(resolve("registry/shared/clinical.ts"))

test("a dose is written one safe way", () => {
  const want = { "": "Add the dose", ".5": "Write 0.5", "5.0": "Write 5", "5.": "Write 5", "2.50": "Write 2.5", "0.50": "Write 0.5", "05": "Write 5", "00.5": "Write 0.5", "0": "Cannot be 0", ".": "Numbers only", "1,000": "Numbers only", "5mg": "Numbers only", "-5": "Numbers only", "1e3": "Numbers only", "٥": "Numbers only" }
  for (const [typed, said] of Object.entries(want)) assert.equal(C.doseProblem(typed), said, typed)
  for (const ok of ["5", "0.5", "10", "100", "2.25", "0.05", " 5 "]) assert.equal(C.doseProblem(ok), null, ok)
  // Following the advice always ends in a dose that is accepted, or in "Cannot be 0".
  for (let i = 0; i < 4000; i++) { let d = String((i * 7919) % 100000); d = d.slice(0, i % 4) + "." + d.slice(i % 4); let said, turns = 0; while ((said = C.doseProblem(d))?.startsWith("Write ")) { const next = said.slice(6); assert.equal(Number(next), Number(d), `${d} keeps its amount`); d = next; assert.ok(++turns < 5) } assert.ok(said === null || said === "Cannot be 0") }
})
test("a new report says what is missing, and an accepted record says only what is known", () => {
  const a = { id: "1", substance: { text: "Latex" } }
  assert.equal(C.allergyDetail({ ...a, review: "pending", source: "Reported today" }), "Reaction not given, severity not given. Reported today"); assert.equal(C.allergyDetail({ ...a, reaction: "Hives", severity: "unknown" }), "Hives, severity not known"); assert.equal(C.allergyDetail(a), "")
  assert.equal(C.problemDetail({ id: "1", problem: { text: "Asthma", codings: [{ system: "x", code: "J45.909" }] } }), "J45.909"); assert.equal(C.medicineDetail({ id: "1", medicine: { text: "A" } }), "How often not given")
})
test("names match without case, accents or spaces around them", () => { assert.ok(C.sameName(" Penicílin", "penicilin ")); assert.ok(!C.sameName("Penicillin", "Penicillamine")) })
test("a visit's time is the clinic's, whatever zone the reader is in", () => {
  assert.equal(C.visitTime("2027-01-05T10:30"), "Tuesday 5 January, 10:30 AM"); assert.equal(C.visitTime("2027-01-05T00:05"), "Tuesday 5 January, 12:05 AM"); assert.equal(C.visitTime("2027-01-05T12:00"), "Tuesday 5 January, 12:00 PM"); assert.equal(C.visitTime("2027-01-05"), "Tuesday 5 January"); assert.equal(C.visitDate("2026-11-26T23:59"), "26 Nov 2026")
})
test("every outcome of a save has its own words, and none claims more than happened", () => {
  const said = ["applied", "pending_review", "draft", "queued"].map((o) => Object.values(C.outcomeWords("Latex", o)).join(" ")); assert.equal(new Set(said).size, 4); for (const s of said.slice(1)) assert.doesNotMatch(s, /on the record/); assert.match(said[1], /clinician accepts/); assert.match(said[3], /this device only/)
})
