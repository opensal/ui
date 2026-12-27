// What a security review found, held in place: where records may travel, what an agent may do, and one patient's records under another's name.
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { createServer } from "vite"
import { start } from "./server.mjs"

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const load = (f) => vite.ssrLoadModule(resolve(`registry/shared/data/${f}.ts`)), { createHttpAdapter } = await load("http"), { createClinikEhrAdapter } = await load("clinikehr"), { createMockAdapter, MOCK_PATIENTS } = await load("mock"), { adapterChecks } = await load("conformance")
let app
before(async () => { app = await start() })
after(async () => { await app?.stop(); await vite.close() })
const CLEAR = ["http://clinic.example/api", "HTTP://clinic.example", " http://clinic.example", "http:clinic.example", "http:/clinic.example", "http:\\\\clinic.example", "ht\ntp://clinic.example", "http://localhost.evil.example/api", "http://127.0.0.1.evil.example/api", "http://localhost@evil.example/api", "http://10.0.2.20/api", "ftp://clinic.example", "data:application/json,{}"]

test("records never leave without https, however the address is written", () => {
  for (const url of CLEAR) assert.throws(() => createHttpAdapter({ url }), /https/, JSON.stringify(url))
  for (const url of ["/api/clinical", "api/clinical", "https://clinic.example/api", "http://localhost:3000/api", "http://127.0.0.1:3000/api", "http://10.0.2.2:3000/api", "http://[::1]:3000/api"]) createHttpAdapter({ url })
})
test("in a browser, records only go to the page's own site", () => {
  globalThis.location = new URL("https://clinic.example/chart"); globalThis.document = {}
  try { for (const url of ["https://evil.example/api", "//evil.example/api", "\\\\evil.example/api", "https://clinic.example.evil.example/api"]) assert.throws(() => createHttpAdapter({ url }), /own site/, url); createHttpAdapter({ url: "/api/clinical" }); createHttpAdapter({ url: "https://clinic.example/api" }) } finally { delete globalThis.location; delete globalThis.document }
})
test("an API key never leaves without https", () => {
  const make = (baseUrl) => createClinikEhrAdapter({ apiKey: "made-up", clinicId: "11111111-1111-4111-8111-111111111111", ...(baseUrl && { baseUrl }) })
  for (const url of [...CLEAR, "/v1", ""].filter((u) => u)) assert.throws(() => make(url), /https/, JSON.stringify(url)); make(); make("http://localhost:4010/v1")
})
test("a record's id is no way into another patient's chart", async () => {
  const under = (make, patientId = MOCK_PATIENTS.rowan, otherPatientId = MOCK_PATIENTS.ada) => adapterChecks({ make, patientId, otherPatientId }).find((c) => /under another patient/.test(c.name))
  await under(() => createMockAdapter()).run(); await under(() => createMockAdapter(), MOCK_PATIENTS.ada, MOCK_PATIENTS.rowan).run()
  // An adapter that looks a record up by its id alone has to be caught, for each thing it can do.
  const leaky = (name, at) => () => { const a = createMockAdapter(); return { ...a, [name]: async (...args) => { const own = await a[name](...args); if (own.ok) return own; const swapped = [...args]; swapped[0] = at; return a[name](...swapped) } } }
  await assert.rejects(under(leaky("withdraw", MOCK_PATIENTS.ada)).run(), /another patient/); await assert.rejects(under(leaky("setGoalMet", MOCK_PATIENTS.rowan), MOCK_PATIENTS.ada, MOCK_PATIENTS.rowan).run(), /another patient/); await assert.rejects(under(leaky("cancelVisit", MOCK_PATIENTS.ada)).run(), /another patient/); await assert.rejects(under(leaky("book", MOCK_PATIENTS.ada)).run(), /another patient/)
})
test("a patient id that is a word of the language is just a missing patient", async () => {
  const a = createMockAdapter(); for (const id of ["constructor", "__proto__", "toString"]) for (const r of [await a.patient(id), await a.list(id, "allergies")]) assert.deepEqual(r, { ok: false, error: { kind: "not_found_or_not_permitted" } })
})

const open = async (board) => { const p = await app.browser.newPage({ viewport: { width: 1440, height: 1000 } }); await p.goto(`${app.url}/sdk/?agent&board=${board}`); await p.waitForFunction(() => window.agent && document.querySelector("h1, h2, h3")); return p }
const act = (p, step) => p.evaluate(async (s) => window.agent.act({ steps: [s] }), step), parts = (p) => p.evaluate(() => window.agent.snapshot().then ? window.agent.snapshot().then((s) => s.components ?? s) : (window.agent.snapshot().components ?? window.agent.snapshot())), asked = (p) => p.evaluate(() => window.asked.splice(0))
test("an agent asks before it ticks off a care task or gives it an owner", async () => {
  const p = await open("care"), box = p.getByRole("checkbox", { name: "Done: Repeat potassium test" })
  assert.equal((await act(p, { ref: "Done: Repeat potassium test", action: "setChecked", args: [true] })).ok, false); assert.equal(await box.getAttribute("aria-checked"), "false"); assert.match((await asked(p))[0] ?? "", /Repeat potassium test/)
  const owner = "Owner for Ask about ibuprofen use"; assert.equal((await act(p, { ref: owner, action: "setValue", args: ["Dr. Test"] })).ok, false); assert.match((await asked(p))[0] ?? "", /ibuprofen/); assert.ok(await p.getByRole("combobox", { name: owner }).isVisible())
  await p.evaluate(() => { window.answer = true }); assert.equal((await act(p, { ref: "Done: Repeat potassium test", action: "setChecked", args: [true] })).ok, true); assert.equal(await box.getAttribute("aria-checked"), "true"); await p.close()
})
test("an agent never types the name on a consent, even when a person says yes to everything", async () => {
  const p = await open("care"); await p.evaluate(() => { window.answer = true }); const consent = p.locator("[data-spec=Consent]")
  const words = consent.locator("[tabindex='0']").first(); await words.evaluate((e) => { e.scrollTop = e.scrollHeight }); await consent.getByRole("button", { name: "Yes, I agree" }).click(); const name = consent.getByLabel("Type your full name to sign"); await name.waitFor()
  assert.equal((await act(p, { ref: "Type your full name to sign", action: "setValue", args: ["Rowan Sample"] })).ok, false); assert.equal(await name.inputValue(), ""); await p.close()
})
test("on every screen, what only a person may do is refused without even asking", async () => {
  let found = 0
  for (const board of ["record", "visit", "care", "labs", "chart-visit", "chart-story", "chart-body", "call-note", "call-picture", "call-board", "home-day", "home-floor", "home-numbers", "form-build", "form-paths", "form-chart", "sign-fields", "sign-paper", "sign-words", "sign-together"]) {
    const p = await open(board); await p.evaluate(() => { window.answer = true })
    for (const c of (await parts(p)).filter((x) => /Only a person/.test(x.confirm ?? ""))) { found++; const r = await act(p, { ref: c.ref, action: "press" }); assert.equal(r.ok, false, `${board}: ${c.label}`); assert.deepEqual(await asked(p), [], `${board}: ${c.label}`) }
    await p.close()
  }
  assert.ok(found > 10, `found ${found}`)
})
test("GitHub only runs actions that are pinned to an exact version, and never keeps the token", () => {
  for (const f of readdirSync(".github/workflows")) { const text = readFileSync(`.github/workflows/${f}`, "utf8"); assert.doesNotMatch(text, /pull_request_target|\$\{\{\s*(?:github\.event|inputs)[^}]*\}\}(?=[^\n]*\n)(?<=run:[^\n]*)/, f); for (const [, use] of text.matchAll(/uses:\s*(\S+)/g)) assert.match(use, /@[0-9a-f]{40}$/, `${f}: ${use}`); assert.equal((text.match(/uses:\s*actions\/checkout/g) ?? []).length, (text.match(/persist-credentials: false/g) ?? []).length, f) }
})
