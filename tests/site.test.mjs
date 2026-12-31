// The website parts: menus, tabs that move by themselves, and code to copy. In both editions, by pointer and by keyboard.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { start } from "./server.mjs"

let app
before(async () => { app = await start() })
after(() => app?.stop())
function both(name, use, options = {}) {
  for (const edition of ["sdk", "base"]) test(`${edition}: ${name}`, async () => {
    const context = await app.browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"], ...options }), page = await context.newPage(), errors = []
    page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (m) => { if (m.type() === "error" && !m.location().url.endsWith("favicon.ico")) errors.push(m.text()) })
    await page.goto(`${app.url}/${edition}/?board=site`); await page.locator("[data-spec]").first().waitFor()
    await use(page, (n) => page.locator(`[data-spec="${n}"]`)); assert.deepEqual(errors, []); await context.close()
  })
}
const still = { reducedMotion: "reduce" }, moving = (p) => p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)

both("code copies exactly what its tab shows, and says so", async (p, spec) => {
  const s = spec("code-block"), clip = () => p.evaluate(() => navigator.clipboard.readText())
  await s.getByRole("button", { name: "Copy code" }).click(); await s.getByRole("button", { name: "Copied" }).waitFor(); assert.match(await clip(), /^import \{ Status \}[\s\S]+\}$/); assert.ok(!/^\s*\d/m.test(await clip()), "the line numbers stay behind")
  await s.getByRole("tab", { name: "potassium.tsx" }).focus(); await p.keyboard.press("ArrowRight"); assert.equal(await s.getByRole("tab", { name: "sample.ts" }).getAttribute("aria-selected"), "true"); assert.equal(await s.getByRole("tab", { name: "sample.ts" }).evaluate((e) => e === document.activeElement), true)
  await s.getByRole("button", { name: "Copy the command" }).click(); await p.waitForFunction(async () => (await navigator.clipboard.readText()) === "npx @opensal/ui@latest add status")
})
both("an example frame changes the width of what is in it", async (p, spec) => {
  const s = spec("example-frame"), wide = () => s.getByRole("region").locator(":scope > div").nth(1).locator("> div > div").first().evaluate((e) => e.getBoundingClientRect().width)
  await s.getByRole("button", { name: "Phone width" }).click(); assert.equal(await s.getByRole("button", { name: "Phone width" }).getAttribute("aria-pressed"), "true"); assert.equal(Math.round(await wide()), 390)
})
both("the site bar opens its panel by pointer and by keyboard, closes on Escape, and gives the focus back", async (p, spec) => {
  const s = spec("site-bar"), care = s.getByRole("button", { name: "Care" }), link = s.getByRole("link", { name: /^Results/ })
  await s.scrollIntoViewIfNeeded(); await care.focus(); await p.keyboard.press("ArrowDown"); await s.getByRole("link", { name: /^Visits/ }).waitFor(); await p.waitForFunction(() => document.activeElement?.textContent?.startsWith("Visits")); assert.equal(await care.getAttribute("aria-expanded"), "true")
  await p.keyboard.press("Escape"); await link.waitFor({ state: "hidden" }); assert.equal(await care.evaluate((e) => e === document.activeElement), true); assert.equal(await care.getAttribute("aria-expanded"), "false")
  await care.click(); await link.waitFor(); await care.click(); await link.waitFor({ state: "hidden" })
})
both("on a phone the site bar is one menu with every link in it, and nothing hidden can be reached", async (p, spec) => {
  const s = spec("site-bar"); await s.scrollIntoViewIfNeeded(); const menu = s.getByRole("button", { name: "Menu" }), link = s.getByRole("link", { name: "Results" })
  assert.equal(await link.count(), 0); await menu.click(); await link.waitFor(); assert.equal(await s.getByRole("link", { name: "Prices" }).count(), 1)
  assert.ok(await s.getByRole("button", { name: "Close the menu" }).evaluate((e) => e.getBoundingClientRect().height >= 44)); await p.keyboard.press("Escape"); await p.waitForFunction(() => !document.querySelector('[data-spec="site-bar"] [aria-expanded="true"]'))
}, { viewport: { width: 390, height: 844 }, hasTouch: true })
both("opening cards move on by themselves, wait for a pointer, and open the one you press", async (p, spec) => {
  const s = spec("opening-cards"), open = () => s.getByRole("button", { expanded: true }).innerText()
  await s.scrollIntoViewIfNeeded(); assert.equal(await open(), "Results"); await p.waitForFunction(() => document.querySelector('[data-spec="opening-cards"] [aria-expanded="true"]').textContent === "Visits", null, { timeout: 12000 })
  await s.getByRole("button", { name: "Help" }).click(); assert.equal(await open(), "Help"); await p.waitForTimeout(7200); assert.equal(await open(), "Help", "it waits while the pointer is on it")
})
both("timed tabs move on by themselves, pause, and answer to the arrow keys", async (p, spec) => {
  const s = spec("timed-tabs"), on = () => s.getByRole("tab", { selected: true }).innerText()
  await s.scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('[data-spec="timed-tabs"] [aria-selected="true"]').textContent.startsWith("Noon"), null, { timeout: 12000 })
  await s.getByRole("button", { name: "Pause" }).click(); await p.waitForTimeout(5600); assert.match(await on(), /^Noon/); await s.getByRole("tab", { name: /^Noon/ }).focus(); await p.keyboard.press("ArrowRight"); assert.match(await on(), /^Evening/); await s.getByText("Two notes to finish").waitFor(); await p.waitForTimeout(1200); assert.equal(await s.getByRole("tabpanel").count(), 1, "the one that slid away is gone")
})
both("nothing moves by itself for somebody who asked for less motion", async (p, spec) => {
  for (const n of ["opening-cards", "timed-tabs", "flow-lines", "site-footer"]) { await spec(n).scrollIntoViewIfNeeded(); await p.waitForTimeout(300); assert.equal(await moving(p), 0, n) }
  await spec("timed-tabs").scrollIntoViewIfNeeded(); await p.waitForTimeout(6000); assert.match(await spec("timed-tabs").getByRole("tab", { selected: true }).innerText(), /^Morning/); assert.match(await spec("opening-cards").getByRole("button", { expanded: true }).innerText(), /^Results/)
}, still)
both("the split button does its main thing, and its menu does the others", async (p, spec) => {
  const s = spec("split-button"); await s.getByRole("button", { name: "Copy the summary" }).click(); await s.getByText("Copied", { exact: true }).waitFor(); await s.getByRole("button", { name: "More ways to share" }).click(); await p.getByRole("menuitem", { name: "Print" }).click(); await s.getByText("Sent to the printer").waitFor()
})
both("the look bar changes the typeface, the shape and the colors", async (p, spec) => {
  const s = spec("look-bar"), b = s.getByRole("button", { name: "Add allergy" }); await s.getByRole("button", { name: "Rounded" }).click(); assert.ok(await b.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) < 20))
  await s.getByRole("button", { name: /^Typeface/ }).click(); await p.getByRole("menuitem", { name: /^Geist/ }).click(); assert.match(await b.evaluate((e) => getComputedStyle(e).fontFamily), /^"?Geist/); await s.getByRole("button", { name: "Use dark colors" }).click(); await s.getByRole("button", { name: "Use light colors" }).waitFor()
})
both("nothing is wider than the window at any size", async (p) => { for (const width of [340, 390, 620, 820, 1100, 1440]) { await p.setViewportSize({ width, height: 900 }); await p.waitForTimeout(250); const over = await p.evaluate(() => [...document.querySelectorAll("[data-spec]")].filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => s.dataset.spec)); assert.deepEqual(over, [], String(width)) } })
both("the cookie choice waits without getting in the way, both answers look the same, and an agent can't answer", async (p, spec) => {
  const s = spec("cookie-choice"), bar = s.getByRole("region", { name: "Analytics" }); await s.scrollIntoViewIfNeeded(); await bar.waitFor(); assert.equal(await bar.evaluate((e) => e.contains(document.activeElement)), false, "it doesn't take the focus")
  const look = (name) => bar.getByRole("button", { name }).evaluate((e) => { const c = getComputedStyle(e), b = e.getBoundingClientRect(); return [c.backgroundColor, c.color, c.fontWeight, Math.round(b.width), Math.round(b.height)] }); assert.deepEqual(await look("Accept"), await look("Decline")); assert.ok((await look("Accept"))[4] >= 44)
  for (const name of ["Accept", "Decline"]) assert.equal(await bar.getByRole("button", { name }).getAttribute("data-person-only"), "", "only a person can answer")
  await bar.getByRole("button", { name: "Decline" }).click(); await s.getByText("Nothing is loaded.").waitFor(); await s.getByRole("button", { name: "Ask again" }).click(); await bar.getByRole("button", { name: "Accept" }).focus(); await p.keyboard.press("Enter"); await s.getByText("Analytics can start now.").waitFor()
})
