// Pills on a phone, which is what you get with nothing set: the parts, the floating tab bar and every clinical screen. Then the same with small corners.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

let app
before(async () => { app = await openApp() })
after(() => app?.close())
const look = (l) => l.evaluate((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(), a = document.createElement("i"); return { round: parseFloat(c.borderTopLeftRadius) >= r.height / 2, height: Math.round(r.height), fill: c.backgroundColor, line: parseFloat(c.borderTopWidth) ? c.borderTopColor : "none", flat: !c.boxShadow.replace(/rgba\(0, 0, 0, 0\)( 0px){4},? ?/g, "").match(/rgb/), left: c.paddingLeft, right: c.paddingRight } })
const CLEAR = "rgba(0, 0, 0, 0)", COLORS = { light: { primary: "rgb(46, 106, 255)", muted: "rgb(236, 238, 242)", border: "rgb(220, 223, 230)", danger: "rgb(253, 236, 236)", accent: "rgb(234, 241, 255)" }, dark: { primary: "rgb(46, 106, 255)", muted: "rgb(44, 44, 44)", border: "rgb(56, 56, 56)", danger: "rgb(78, 37, 44)", accent: "rgb(30, 57, 112)" } }

for (const mode of ["light", "dark"]) test(`${mode}: flat buttons, round fields and a floating tab bar`, async () => {
  const p = await app.page("/?gallery/pill", { colorScheme: mode, hasTouch: true, viewport: { width: 390, height: 1900 } }), C = COLORS[mode], b = (name) => look(p.getByRole("button", { name, exact: true }).first())
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/phone-pill-${mode}.png` })
  for (const [name, fill, line, left, right] of [["Save note", C.primary, CLEAR, "18px", "18px"], ["Cancel", C.muted, CLEAR, "18px", "18px"], ["Skip", CLEAR, CLEAR, "18px", "18px"], ["Withdraw", C.danger, CLEAR, "18px", "18px"], ["Disabled", CLEAR, C.border, "18px", "18px"], ["Add allergy", C.muted, CLEAR, "14px", "18px"], ["Next", C.muted, CLEAR, "18px", "14px"], ["Acknowledge result", C.primary, CLEAR, "24px", "24px"]]) { const l = await b(name); assert.deepEqual([l.round, l.flat, l.fill, l.line, l.left, l.right], [true, true, fill, line, left, right], name) }
  for (const l of [p.getByLabel("Reaction"), p.getByRole("combobox"), p.getByRole("button", { name: /^Next visit/ }), p.getByRole("tab", { name: "All" }), p.getByRole("tab", { name: "Results, 3" }), p.getByRole("checkbox", { name: "Hives" }), p.getByRole("button", { name: "10:30 AM" }), p.getByRole("button", { name: /^Tuesday 5 January/ })]) assert.ok((await look(l)).round, String(l))
  const bar = p.getByRole("tablist").last(), box = await bar.boundingBox(), on = await look(bar.getByRole("tab", { name: "Pills" })); assert.deepEqual([box.x, box.width, box.height], [14, 362, 70]); assert.ok(!(await look(bar)).flat); assert.deepEqual([on.round, on.height, on.fill], [true, 56, C.accent]); assert.ok(1900 - box.y - box.height >= 12)
  const small = await p.getByTestId("gallery").evaluate((g) => [...g.querySelectorAll("[role=tab],[role=combobox],[role=checkbox]")].map((e) => [e.getAttribute("aria-label"), e.getBoundingClientRect().height]).filter(([, h]) => h < 44)); assert.deepEqual(small, []); await p.close()
})
test("answers turn on and off, and a tag can be taken away", async () => {
  const p = await app.page("/?gallery/pill", { hasTouch: true }), swelling = p.getByRole("checkbox", { name: "Swelling" }); await swelling.tap(); assert.equal(await swelling.getAttribute("aria-checked"), "true"); assert.equal(await p.getByRole("checkbox", { name: "Hives" }).getAttribute("aria-checked"), "true"); await swelling.tap(); assert.equal(await swelling.getAttribute("aria-checked"), "false")
  await p.getByRole("button", { name: "Remove Dr. Test" }).tap(); assert.equal(await p.getByText("Dr. Test").count(), 0)
  await p.getByRole("combobox").tap(); const row = p.getByRole("dialog").getByRole("radio", { name: "Severe" }); await row.waitFor(); assert.ok((await look(row)).round, "the list follows the field"); await p.close()
})
for (const screen of ["summary", "list", "result", "allergy", "problems", "meds", "book", "intake", "note", "vitals", "vaccines", "goals", "care", "consent"]) test(`${screen}: every control is a pill with nothing set, and nothing is cut off`, async () => {
  const p = await app.page(`/?screen/${screen}`); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/phone-pill-${screen}.png` })
  const wrong = await p.evaluate(() => [...document.querySelectorAll("[role=button], [role=combobox], input")].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.height >= 34 && r.height <= 52 && r.width && (c.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(c.borderTopWidth)) && c.borderTopColor && parseFloat(c.borderTopLeftRadius) < r.height / 2 - 1 }).map((e) => e.getAttribute("aria-label") || e.textContent)); assert.deepEqual(wrong, [])
  const cut = await p.evaluate(() => [...document.querySelectorAll("[role=button], [role=tab], [role=radio]")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > 391 || [...e.querySelectorAll("div")].some((t) => t.scrollWidth > t.clientWidth + 1 && t.clientWidth) }).map((e) => e.textContent)); assert.deepEqual(cut, []); assert.equal(await p.evaluate(() => document.scrollingElement.scrollWidth), 390); await p.close()
})
test("one setting gives the whole app small corners, and nothing is cut off", async () => {
  for (const screen of ["summary", "allergy", "meds", "vitals", "consent"]) {
    const p = await app.page(`/?screen/${screen}&shape=rounded`); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/phone-rounded-${screen}.png` })
    const round = await p.evaluate(() => [...document.querySelectorAll("[role=button], [role=tab], [role=combobox], input")].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.height >= 34 && r.height <= 52 && r.width && parseFloat(c.borderTopLeftRadius) >= r.height / 2 }).map((e) => e.getAttribute("aria-label") || e.textContent)); assert.deepEqual(round, [], screen)
    assert.equal(await p.evaluate(() => document.scrollingElement.scrollWidth), 390); await p.close()
  }
})
