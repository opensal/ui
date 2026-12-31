// Reading a chart: by mouse, by finger and by keyboard, on every width. And every block fills the room it has, wherever it is put.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { createServer } from "vite"
import { start } from "./server.mjs"

const GRAPHS = ["line-chart", "area-chart", "bar-chart", "donut-chart", "lab-trend", "blood-pressure", "vitals-trend", "growth-chart", "medication-timeline", "sparkline", "chart-readout", "range-plot", "cycle-chart", "bladder-diary", "flow-test", "result-trend", "scores", "gum-depths", "growth-track", "pregnancy", "day-plan", "problem-table", "lab-results", "vitals-history", "home-numbers-screen", "chart-story-screen", "chart-body-screen", "chart-visit-screen", "call-note-screen"]
/** These show their numbers as a list until there is room for the drawing. */
const LISTS = { "bladder-diary": 660, "day-plan": 640, "chart-body-screen": 1000, "chart-visit-screen": 1000, "call-note-screen": 1000 }
let app, vite, C, S
before(async () => { app = await start(); vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } }); C = await vite.ssrLoadModule(resolve("registry/shared/chart.ts")); S = await vite.ssrLoadModule(resolve("registry/shared/specialty/surgery.ts")) })
after(async () => { await app?.stop(); await vite?.close() })
const open = async (name, { width = 1280, height = 900, edition = "sdk", ...options } = {}) => { const p = await app.browser.newPage({ viewport: { width, height }, ...options }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); await p.goto(`${app.url}/${edition}/?board=one&name=${name}`); await p.locator("main > *").first().waitFor(); await p.evaluate(() => document.fonts.ready); return p }
const done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }, tip = (p) => p.locator("[data-slot=chart-readout]")
const middle = async (part) => { await part.scrollIntoViewIfNeeded(); const on = await part.evaluate((e) => { if (e.tagName !== "path") return null; const b = e.getBBox(), m = e.getScreenCTM(); for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) { const q = new DOMPoint(b.x + (b.width * i) / 20, b.y + (b.height * j) / 20); if (e.isPointInFill(q)) { const s = q.matrixTransform(m); return [s.x, s.y] } } return null }); if (on) return on; const r = await part.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }

for (const [width, height] of [[320, 640], [390, 844], [820, 1180], [1440, 900]]) test(`every graph can be read at ${width} wide, and what it says stays in the window`, async () => {
  const wrong = [], touch = width < 1024
  for (const name of GRAPHS) {
    if (width < (LISTS[name] ?? 0)) continue
    const p = await open(name, { width, height, hasTouch: touch, isMobile: touch, reducedMotion: "reduce" }), parts = p.locator("[data-reading]:visible"), n = await parts.count(); if (!n) { wrong.push(`${name}: nothing to read`); await done(p); continue }
    for (const i of new Set([0, Math.floor(n / 2), n - 1])) {
      const [x, y] = await middle(parts.nth(i)); if (touch) await p.touchscreen.tap(x, y); else await p.mouse.move(x, y)
      if (!(await tip(p).count())) { wrong.push(`${name}: part ${i} says nothing`); continue }
      const t = await tip(p).evaluate((e) => { const r = e.getBoundingClientRect(); return { inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, top: e.matches(":popover-open"), words: e.innerText, cut: e.scrollWidth > e.clientWidth + 1, wide: r.width } })
      if (!t.inside || !t.top || t.cut) wrong.push(`${name}: part ${i} is cut off`); if (/undefined|NaN|null|Infinity/.test(t.words) || t.words.split("\n").length < 2) wrong.push(`${name}: part ${i} says "${t.words}"`)
      // The point it is about is never under it.
      const hidden = await p.evaluate(() => { const t = document.querySelector("[data-slot=chart-readout]").getBoundingClientRect(); return [...document.querySelectorAll("[data-anchor=dot]")].some((d) => { const r = d.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return x > t.left && x < t.right && y > t.top && y < t.bottom }) }); if (hidden) wrong.push(`${name}: part ${i} hides its own point`)
    }
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) wrong.push(`${name}: scrolls sideways`)
    await done(p)
  }
  assert.deepEqual(wrong, [])
})
test("it says the values, what changed, and a level by shape and word", async () => {
  let p = await open("lab-results"); await p.mouse.move(...await middle(p.locator("[data-reading]").last())); let words = await tip(p).innerText(); assert.match(words, /6\.2/); assert.match(words, /critical/); assert.match(words, /Up 0\.9 since Nov/); assert.equal(await tip(p).locator("svg").count(), 1); await done(p)
  p = await open("line-chart"); await p.mouse.move(...await middle(p.locator("[data-reading]").nth(3))); words = await tip(p).innerText(); assert.match(words, /Oct[\s\S]*398[\s\S]*North[\s\S]*371[\s\S]*South/); assert.equal(await p.locator("[data-anchor=dot]").count(), 2); await done(p)
})
test("the keyboard reads each value in order, and Escape closes it", async () => {
  for (const [name, edition] of [["line-chart", "sdk"], ["line-chart", "base"], ["result-trend", "sdk"], ["home-numbers-screen", "sdk"], ["chart-readout", "sdk"]]) {
    const p = await open(name, { edition }), area = p.locator("[role=group][tabindex='0']:has([data-reading])").first(), label = () => tip(p).locator("span").first().innerText(); await area.focus(); assert.equal(await tip(p).count(), 0)
    await p.keyboard.press("ArrowRight"); const first = await label(); await p.keyboard.press("ArrowRight"); const second = await label(); assert.notEqual(first, second); await p.keyboard.press("ArrowLeft"); assert.equal(await label(), first); await p.keyboard.press("End"); const last = await label(); assert.notEqual(last, first); await p.keyboard.press("ArrowRight"); assert.equal(await label(), last); await p.keyboard.press("Home"); assert.equal(await label(), first)
    await p.keyboard.press("Escape"); assert.equal(await tip(p).count(), 0); await p.keyboard.press("ArrowRight"); await p.keyboard.press("Tab"); assert.equal(await tip(p).count(), 0, "it closes when the keyboard moves on"); await done(p)
  }
})
test("a mouse that leaves closes it, and so does Escape. A finger that lifts leaves it open until something else is touched", async () => {
  let p = await open("area-chart"); await p.mouse.move(...await middle(p.locator("[data-reading]").nth(1))); assert.equal(await tip(p).count(), 1); await p.keyboard.press("Escape"); assert.equal(await tip(p).count(), 0); await p.mouse.move(...await middle(p.locator("[data-reading]").nth(2))); await p.mouse.move(2, 2); assert.equal(await tip(p).count(), 0); await done(p)
  p = await open("area-chart", { width: 390, height: 844, hasTouch: true, isMobile: true }); await p.touchscreen.tap(...await middle(p.locator("[data-reading]").nth(1))); await p.waitForTimeout(500); assert.equal(await tip(p).count(), 1); await p.touchscreen.tap(5, 5); assert.equal(await tip(p).count(), 0)
  // A finger slides along the chart, and can still scroll the page up and down.
  const box = p.locator("[role=group][tabindex='0']"), cdp = await p.context().newCDPSession(p), a = await middle(p.locator("[data-reading]").nth(0)), b = await middle(p.locator("[data-reading]").last()), send = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] })
  await send("touchStart", ...a); const from = await tip(p).innerText(); for (let i = 1; i <= 8; i++) await send("touchMove", a[0] + ((b[0] - a[0]) * i) / 8, a[1]); assert.notEqual(await tip(p).innerText(), from); await send("touchEnd"); assert.equal(await tip(p).count(), 1); assert.equal(await box.evaluate((e) => getComputedStyle(e).touchAction), "pan-y"); await done(p)
})
test("it follows its point when the page scrolls, and glides only for people who are fine with motion", async () => {
  const p = await open("growth-chart", { height: 560 }); await p.evaluate(() => document.querySelector("main").style.setProperty("padding-block", "200px")); await p.mouse.move(...await middle(p.locator("[data-reading]").nth(1))); const gap = () => p.evaluate(() => document.querySelector("[data-anchor=dot]").getBoundingClientRect().top - document.querySelector("[data-slot=chart-readout]").getBoundingClientRect().top)
  assert.match(await tip(p).evaluate((e) => e.style.transition), /140ms/); const was = await gap(); await p.evaluate(() => scrollBy(0, -20)); await p.waitForTimeout(250); assert.ok(Math.abs((await gap()) - was) < 3); await done(p)
  const q = await open("growth-chart", { reducedMotion: "reduce" }); await q.mouse.move(...await middle(q.locator("[data-reading]").nth(1))); assert.match(await tip(q).evaluate((e) => e.style.transition), /^none/); await done(q)
})
test("every chart and specialty block fills the room it has, even in a page that centers it", async () => {
  const names = JSON.parse(readFileSync("registry/items.json", "utf8")).items?.filter((i) => /^(charts|specialty)\//.test(i.entry)) ?? JSON.parse(readFileSync("registry/items.json", "utf8")).filter((i) => /^(charts|specialty)\//.test(i.entry)), wrong = []; assert.ok(names.length > 30)
  for (const width of [320, 820, 1440]) for (const { name } of names) {
    // Small parts have a width of their own.
    if (["chart-readout", "sparkline"].includes(name)) continue
    const p = await open(name, { width }), r = await p.locator("main > *").first().evaluate((e) => { const R = e.getBoundingClientRect(); return { wide: Math.round(R.width), room: document.querySelector("main").clientWidth - 32, out: [...e.querySelectorAll("*")].filter((x) => { const r = x.getBoundingClientRect(); if (!r.width || r.right <= R.right + 2 || x.closest(".sr-only") || !x.checkVisibility()) return false; for (let q = x.parentElement; q && q !== e; q = q.parentElement) if (getComputedStyle(q).overflowX !== "visible") return false; return true }).map((x) => x.textContent.slice(0, 30)).slice(0, 2) } })
    if (r.wide < r.room - 2 && !["range-plot"].includes(name)) wrong.push(`${name} at ${width}: ${r.wide} of ${r.room}`); if (r.out.length) wrong.push(`${name} at ${width} hangs out: ${r.out}`); await done(p)
  }
  assert.deepEqual(wrong, [])
})
test("changes are said in the numbers as they were reported, and a day fits its line or stays a list", () => {
  assert.equal(C.change(5.6, 4, "Mar"), "Up 1.6 since Mar"); assert.equal(C.change(4, 4, "Mar"), "Same as Mar"); assert.equal(C.change(0.1 + 0.2, 0.3, "Mar", 1), "Same as Mar"); assert.equal(C.change(null, 4, "Mar"), undefined); assert.equal(C.change(4, undefined, "Mar"), undefined)
  const day = [{ name: "Arrive", from: "07:00", to: "07:45" }, { name: "Get ready", from: "07:45", to: "09:30" }, { name: "Home", from: "09:30", to: "14:00" }]; assert.equal(S.dayFits(day, 580), true); assert.equal(S.dayFits([...day, { name: "Waiting for a bed", from: "14:00", to: "14:15" }], 580), false)
})
