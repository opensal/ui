// The pieces of the apps for patients: they fit everywhere, can be pressed, and choose nothing for the person.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { createServer } from "vite"
import { start } from "./server.mjs"

const NAMES = ["scene", "visit-ticket", "care-path", "body-places", "free-times", "doctor-card", "plain-result", "dose-list", "who-pays", "feeling-scale", "goal-walk", "intro-page", "choice-cards", "visit-list", "done-banner", "insurance-card", "trend-line", "sign-box", "waiting-room", "video-visit"]
let app, vite, P
before(async () => { app = await start(); vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } }); P = await vite.ssrLoadModule(resolve("registry/shared/patient.ts")) })
after(async () => { await vite?.close(); await app?.stop() })
const open = async (edition, name, { width = 390, dark = false } = {}) => { const p = await app.browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce", hasTouch: width < 1024 }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) p.wrong.push(m.text()) }); await p.goto(`${app.url}/${edition}/?board=one&name=${name}${dark ? "&dark" : ""}`); await p.locator("h1, h2, h3, p, button").first().waitFor(); return p }
const done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }

for (const edition of ["sdk", "base"]) for (const dark of [false, true]) test(`${edition}: all of them fit and can be pressed in ${dark ? "dark" : "light"} mode, from a small phone to a computer`, async () => {
  const wrong = []
  for (const width of [320, 390, 820, 1440]) for (const name of NAMES) {
    const p = await open(edition, name, { width, dark })
    wrong.push(...(await p.evaluate(() => {
      const out = [], W = innerWidth, slides = (e) => { for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowX) && q.scrollWidth > q.clientWidth + 1) return true; return false }; if (document.documentElement.scrollWidth > W) out.push("the page scrolls sideways")
      for (const e of document.querySelectorAll("button, [role=radio]")) { const r = e.getBoundingClientRect(), n = (e.getAttribute("aria-label") ?? e.textContent).trim(); if (!r.width) continue; /* A box to tick is small, and its whole row can be pressed. */ if (e.matches("[role=checkbox]")) { if (!n && !e.labels?.length) out.push("a box without a name"); if (e.parentElement.getBoundingClientRect().height < 43.5) out.push("a low row"); continue } if (r.height < 43.5 || r.width < 43.5) out.push(`"${n}" is ${r.width.toFixed()} by ${r.height.toFixed()}`); if ((r.left < 0 || r.right > W) && !slides(e)) out.push(`"${n}" leaves the page`); if (!n) out.push("a button without a name") }
      return out
    })).map((w) => `${name} at ${width}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong, [])
})
for (const edition of ["sdk", "base"]) {
  test(`${edition}: no time is chosen until they choose, also with the arrow keys`, async () => {
    const p = await open(edition, "free-times"), on = p.locator("[role=radio][aria-checked=true]"); assert.equal(await on.count(), 0)
    await p.getByRole("radio", { name: "9:40 AM" }).click(); assert.equal(await on.getAttribute("aria-label"), "9:40 AM"); await p.keyboard.press("ArrowRight"); await p.waitForFunction(() => document.querySelector("[role=radio][aria-checked=true]")?.getAttribute("aria-label") === "10:20 AM"); await done(p)
  })
  test(`${edition}: a feeling starts empty, and every face has a word`, async () => {
    const p = await open(edition, "feeling-scale"), on = p.locator("[role=radio][aria-checked=true]"); assert.equal(await on.count(), 0); assert.deepEqual(await p.getByRole("radio").allInnerTexts(), ["Good", "Okay", "Not good", "Bad"]); assert.equal(await p.locator("[data-person-only]").count(), 4)
    await p.getByRole("radio", { name: "Not good" }).click(); assert.equal(await on.innerText(), "Not good"); await done(p)
  })
  test(`${edition}: only a person says what they took, and can take it back`, async () => {
    const p = await open(edition, "dose-list"), b = p.getByRole("button", { name: /Lisinopril/ }); assert.equal(await b.getAttribute("aria-pressed"), "false"); assert.equal(await p.locator("[data-person-only]").count(), 2); await b.click(); await p.getByText("2 of 2 taken").waitFor(); await b.click(); await p.getByText("1 of 2 taken").waitFor(); await done(p)
  })
}
test("a path says its state in words", async () => { const p = await open("sdk", "care-path"); assert.match((await p.getByRole("listitem").allTextContents()).join("|"), /Booked, done.*\|Questions, next.*\|Visit, later/); await done(p) })
test("times are kept as they came, and an empty part of the day is left out", () => { assert.deepEqual(P.byPart(["17:00", "09:40", "09:00"]).map((p) => [p.part, p.times]), [["morning", ["09:00", "09:40"]], ["evening", ["17:00"]]]); assert.deepEqual(P.byPart([]), []) })
test("the usual range is said as the lab gave it", () => { assert.equal(P.usualWords(undefined, 130, "mg/dL").toLowerCase(), "under 130 mg/dl"); assert.equal(P.usualWords(20, 50), "20 to 50") })
test("a result off the scale stays on the arc", () => { for (const value of [-40, 900]) { const a = P.resultArc({ value, low: 20, high: 50, from: 0, to: 100 }); assert.ok(a.x > 10 && a.x < 290 && a.y > 10 && a.y <= 150, `${a.x} ${a.y}`) } })
test("nobody walks past the flag", () => { assert.deepEqual(P.walkAt(4), P.walkAt(1)); assert.deepEqual(P.walkAt(-1), P.walkAt(0)) })
