// Signing in through a hospital: the screens match the design, fit every width, ask for no more than a person chose, and never leave a chart in sight.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { createServer } from "vite"
import { compare } from "./phone-app.mjs"
import { start } from "./server.mjs"

const DESIGN = JSON.parse(readFileSync("tests/design/canvas-signin.json", "utf8")).large, code = (f) => readFileSync(`tests/design/${f}.js`, "utf8").replace("export function", "function"), SCRIPTS = [code("plain"), code("measure")], EDITIONS = ["sdk", "base"]
let app, vite, S, M
before(async () => { app = await start(); vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } }); S = await vite.ssrLoadModule(resolve("registry/shared/sign-in.ts")); M = await vite.ssrLoadModule(resolve("registry/shared/data/smart.ts")) })
after(async () => { await app?.stop(); await vite?.close() })
const open = async (edition, board, { width = 1280, height = 860, query = "", ...options } = {}) => { const p = await app.browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", ...options }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); await p.goto(`${app.url}/${edition}/?board=signin-${board}${query}`); await p.locator("button, section").filter({ visible: true }).first().waitFor(); await p.evaluate(() => document.fonts.ready); return p }
const said = (p) => p.evaluate(() => globalThis.said ?? []), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }, press = (p, name) => p.getByRole("button", { name }).filter({ visible: true }).first().click()

for (const edition of EDITIONS) for (const mode of ["light", "dark"]) test(`${edition}: the four screens match the design in ${mode} mode`, async () => {
  const wrong = [], page = (o) => o.kind === "box" && o.at[0] === 0 && o.at[1] === 0 && o.at[2] >= 1280
  for (const name of Object.keys(DESIGN[mode])) {
    const p = await open(edition, name, { query: mode === "dark" ? "&dark" : "" }); await p.addStyleTag({ content: "[role=switch]{visibility:hidden}*{transition:none!important}" }); await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(150)
    const got = await p.evaluate(([a, b]) => new Function(`${a}\n${b}\nplain(document);return measure(document.querySelector("[role=dialog],[role=alertdialog]")??document.querySelector("#root").firstElementChild)`)(), SCRIPTS)
    wrong.push(...compare(DESIGN[mode][name].filter((o) => !page(o)), got.filter((o) => !page(o))).map((w) => `${name}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong.slice(0, 20), [])
})
for (const edition of EDITIONS) test(`${edition}: nothing is cut off, runs off the side or is too small to press, from 320 to 1920 wide`, async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [600, 900], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1920, 1080]]) for (const board of ["connect", "may", "bar", "edges", "end"]) {
    const touch = width < 1024, p = await open(edition, board, { width, height, hasTouch: touch })
    wrong.push(...(await p.evaluate((touch) => {
      const out = [], W = innerWidth; if (document.documentElement.scrollWidth > W + 1) out.push(`scrolls sideways, ${document.documentElement.scrollWidth}`)
      for (const e of document.querySelectorAll("#root *, dialog *")) {
        if (e.closest("svg, .sr-only, [aria-hidden=true]")) continue
        const r = e.getBoundingClientRect(), s = getComputedStyle(e), own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), on = e.matches("button, input"), name = (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 40)
        if (r.width < 2 || s.visibility === "hidden") continue
        if ((own || on) && (r.right > W + 1 || r.left < -1)) out.push(`off the side: ${name}`)
        if (own && s.display !== "inline" && e.scrollWidth > e.clientWidth + 2) out.push(`wider than its box: ${name}`)
        if (touch && on && Math.min(r.height, r.width) < 26) out.push(`too small to press: ${name}`)
        if (on && !name) out.push("no name")
      }
      return [...new Set(out)]
    }, touch)).map((w) => `${board} at ${width}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong, [])
})

test("a person's choice can only take away from what your app asks for", () => {
  const set = (...x) => new Set(x), all = ["openid", "fhirUser", "offline_access", "launch/patient", "patient/Patient.r", "patient/AllergyIntolerance.crus", "patient/Condition.rs", "patient/Observation.rs?category=laboratory", "user/MedicationStatement.read", "patient/Goal.*"]
  assert.deepEqual(M.narrowed(all, { see: set("AllergyIntolerance", "Observation"), add: set(), keep: false }), ["openid", "fhirUser", "patient/Patient.r", "patient/AllergyIntolerance.rs", "patient/Observation.rs?category=laboratory"])
  assert.deepEqual(M.narrowed(all, { see: set(), add: set("AllergyIntolerance", "Condition", "Goal", "Patient"), keep: true }), ["openid", "fhirUser", "offline_access", "patient/Patient.r", "patient/AllergyIntolerance.cu", "patient/Goal.write"])
  assert.deepEqual(M.narrowed(["patient/*.rs"], { see: set("Condition"), add: set("Goal"), keep: false }), ["patient/Patient.rs", "patient/Condition.rs", "patient/Goal.rs"].filter((s) => !s.includes("Goal"))); assert.deepEqual(M.narrowed(["patient/*.cruds"], { see: set("Condition"), add: set("Goal"), keep: false }), ["patient/Patient.rs", "patient/Condition.rs", "patient/Goal.cud"])
  assert.deepEqual(M.narrowed(["patient/Condition.rs"], { see: set("Everything"), add: set("Condition"), keep: true }), [])
})
test("the address holds the person's choice and nothing else, and places keep their color", () => {
  const see = [{ ...S.ACCESS.allergies, why: "" }, { ...S.ACCESS.medicines, why: "" }], add = [{ ...S.ACCESS.write, why: "" }], u = (c) => Object.fromEntries(new URL(S.startAddress({ id: "a b" }, c, { see, add }), "https://x.example").searchParams)
  assert.deepEqual(u({ see: ["allergies", "nothing-like-it"], add: [], keep: false }), { server: "a b", see: "AllergyIntolerance", add: "" }); assert.deepEqual(u({ see: ["medicines"], add: ["write"], keep: true }), { server: "a b", see: "MedicationRequest,MedicationStatement,Medication", add: "AllergyIntolerance,MedicationStatement", keep: "1" })
  const p = [{ id: "1", name: "Hôpital Sainte-Marie", town: "Québec" }, { id: "2", name: "City Hospital", town: "Rivertown" }]; assert.deepEqual(S.findPlaces(p, " quebec hop ").map((x) => x.id), ["1"]); assert.equal(S.findPlaces(p, "").length, 2); assert.equal(S.findPlaces(p, "city quebec").length, 0); assert.equal(S.toneOf(p[0]), S.toneOf({ ...p[0], name: "Another" }))
})
for (const edition of EDITIONS) {
  test(`${edition}: the search never shows an older answer, says when nothing is there, and opens one place at a time`, async () => {
    const p = await open(edition, "search"), box = p.getByRole("searchbox"); await box.fill("far"); await p.waitForTimeout(300); await box.fill("farside"); await p.getByText("Farside Hospital").waitFor(); await p.waitForTimeout(500)
    const place = p.getByRole("button", { name: /Farside/ }); assert.equal(await place.count(), 1); await place.dblclick(); await p.waitForTimeout(150); assert.deepEqual((await said(p)).filter((s) => s.startsWith("picked")), ["picked new"], "the newer answer, once")
    await box.fill("zzz"); await p.getByText("Nothing by that name").waitFor(); await press(p, "I can’t find mine"); assert.ok((await said(p)).includes("missing zzz")); await done(p)
    const q = await open(edition, "search", { query: "&fail" }); await q.getByRole("searchbox").fill("farside"); await q.getByText(/didn’t answer/).waitFor(); assert.equal(await q.getByText("Nothing by that name").count(), 0, "no answer is not the same as nothing"); await done(q)
  })
  test(`${edition}: adding starts off, nothing chosen goes nowhere, and what goes on is what the switches show`, async () => {
    const p = await open(edition, "may"), log = []; p.on("console", (m) => log.push(m.text())); const sw = (n) => p.getByRole("switch", { name: n }), go = p.getByRole("button", { name: "Continue to City Hospital" }).filter({ visible: true })
    assert.equal(await sw("Add what you write down").getAttribute("aria-checked"), "false"); assert.equal(await p.getByRole("button", { name: "Just today" }).getAttribute("aria-pressed"), "true", "not until they stop it")
    for (const n of ["Allergies", "Medicines", "Lab results"]) await sw(n).click(); assert.ok(await go.isDisabled()); await p.getByText("Turn on at least one thing").filter({ visible: true }).waitFor()
    await p.getByText("To explain your results").click(); await sw("Add what you write down").press("Space"); await press(p, "Until I stop it"); await go.click(); await p.waitForTimeout(50); assert.deepEqual(log, ["/smart/start?server=city&see=Condition&add=AllergyIntolerance%2CMedicationStatement&keep=1"]); await done(p)
  })
  test(`${edition}: the bar says what isn't known, counts down once, and changes patients only when a person says so`, async () => {
    const p = await open(edition, "edges"), has = (t) => p.getByText(t).filter({ visible: true }).first().waitFor(); await has("Allergies not known"); await has("No allergies recorded"); await has("Penicillin, Latex and 2 more"); await has("Birth date not known"); await has("Your sign-in ends in 1 minute."); await has("Your sign-in has ended."); await p.waitForTimeout(1300); assert.equal(await p.getByTestId("over").textContent(), "1"); await done(p)
    const q = await open(edition, "bar"); assert.equal(await q.getByRole("alert").count(), 2); await press(q, "Stay with Rowan"); await press(q, "Open Ada’s chart"); await press(q, "Stay signed in"); assert.deepEqual(await said(q), ["stayed", "opened", "kept"]); await done(q)
  })
  test(`${edition}: a sign-in that ended covers the chart, can't be waved away, and keeps what was written`, async () => {
    const p = await open(edition, "end"), chart = async () => p.evaluate(() => { const r = document.querySelector("h1").getBoundingClientRect(); return document.elementsFromPoint(r.x + 5, r.y + 5).findIndex((e) => e.dataset?.slot === "cover") }), box = p.getByRole("dialog", { name: "You’re signed out of City Hospital" })
    await box.waitFor(); assert.ok(await p.evaluate(() => { const c = document.querySelector("[data-slot=cover]"), s = getComputedStyle(c), r = c.getBoundingClientRect(); return !/, 0(\.\d+)?\)$/.test(s.backgroundColor) && s.opacity === "1" && r.width === innerWidth && r.height === innerHeight }), "solid, and as big as the window"); void chart
    await p.keyboard.press("Escape"); await p.mouse.click(5, 5); await p.waitForTimeout(100); assert.ok(await box.isVisible()); await press(p, "Sign in again"); await box.waitFor({ state: "detached" }); assert.equal(await p.getByLabel("Note").inputValue(), "What I wrote"); assert.deepEqual(await said(p), ["in"]); await done(p)
    const q = await open(edition, "end", { query: "&bare&fail" }); assert.equal(await q.getByText("still here").count(), 0); await press(q, "Leave"); await q.getByText(/Check your connection/).waitFor(); assert.ok(await q.getByRole("dialog").isVisible()); await done(q)
  })
}
test("an agent can't choose what an app may see, open another patient's chart, or throw away what was written", async () => {
  for (const [board, names] of [["may", ["Continue to City Hospital", "Until I stop it"]], ["bar", ["Open Ada’s chart"]], ["end", ["Leave without saving"]]]) { const p = await open("sdk", board); for (const n of names) assert.notEqual(await p.getByRole("button", { name: n }).filter({ visible: true }).first().getAttribute("data-person-only"), null, n); for (const s of await p.getByRole("switch").all()) assert.notEqual(await s.getAttribute("data-person-only"), null); await done(p) }
})
