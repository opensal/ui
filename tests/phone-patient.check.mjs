// The pieces of the apps for patients, on a phone and a tablet.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

const SCREENS = ["scene", "visitticket", "carepath", "bodyplaces", "freetimes", "doctorcard", "plainresult", "doselist", "whopays", "feelingscale", "goalwalk", "intropage", "choicecards", "visitlist", "donebanner", "insurancecard", "trendline", "signbox", "waitingroom", "videovisit"]
let app
before(async () => { app = await openApp() })
after(() => app?.close())
const open = async (name, options) => { const p = await app.page(`/?screen/${name}`, { viewport: { width: 390, height: 844 }, ...options }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); return p }
const sent = (p) => p.evaluate(() => globalThis.lastSent ?? ""), button = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" }), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }

for (const mode of ["light", "dark"]) test(`everything fits and can be pressed in ${mode} mode, from a small phone to a tablet on its side`, async () => {
  const wrong = []
  for (const name of SCREENS) { const p = await open(name, { viewport: { width: 320, height: 640 }, colorScheme: mode }); await p.locator("#root").getByText(/\S/).first().waitFor(); for (const [width, height] of [[320, 640], [390, 844], [820, 1180], [1180, 820]]) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(250)
    wrong.push(...(await p.evaluate(() => {
      const out = [], W = document.documentElement.clientWidth, slides = (e) => { for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowX) && q.scrollWidth > q.clientWidth + 1) return true; return false }; if (document.documentElement.scrollWidth > W + 1) out.push("scrolls sideways")
      for (const e of document.querySelectorAll("[role=button], [role=radio], [role=checkbox], button, input, textarea, [role=heading], [role=tab]")) { const r = e.getBoundingClientRect(), n = (e.getAttribute("aria-label") ?? e.textContent).trim(); if (!r.width) continue; if (!slides(e) && (r.left < -1 || r.right > W + 1)) out.push(`off the side: ${n}`); if (!n) out.push(`no name: ${e.outerHTML.slice(0, 80)}`); if (!e.matches("[role=heading]") && r.height < 40) out.push(`too small: ${n}, ${Math.round(r.height)}`) }
      return out
    })).map((w) => `${name} at ${width}: ${w}`))
  } await done(p) }
  assert.deepEqual(wrong, [])
})
test("a time and a feeling start empty", async () => {
  for (const [name, choice] of [["freetimes", "9:40 AM"], ["feelingscale", "Not good"]]) { const p = await open(name), on = p.locator("[role=radio][aria-checked=true]"); assert.equal(await on.count(), 0); await p.getByRole("radio", { name: choice }).click(); await on.waitFor(); assert.equal(await on.count(), 1); await done(p) }
})
test("they say what they took, and can take it back", async () => { const p = await open("doselist"), b = p.getByRole("checkbox", { name: /Lisinopril/ }); await p.getByText("1 of 2 taken").waitFor(); await b.click(); await p.getByText("2 of 2 taken").waitFor(); await b.click(); await p.getByText("1 of 2 taken").waitFor(); await done(p) })
test("a place on the body, a time and a step can be pressed", async () => { for (const [name, press, said] of [["bodyplaces", /Blood/, "blood"], ["doctorcard", /3:40 PM/, "15:40"], ["carepath", /Questions/, "questions"], ["intropage", "Skip", "skip"]]) { const p = await open(name); await button(p, press).click(); assert.equal(await sent(p), said); await done(p) } })
