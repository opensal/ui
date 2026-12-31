// Uses the phone components the way a person does, in a browser through React Native Web.
// The same screens run on real phone systems in .github/workflows/phones.yml.
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const ROOT = "apps/expo-example/dist-web", TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf" }
let browser, server, url
before(async () => {
  server = createServer((q, r) => { const p = join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)), f = p.endsWith("/") ? p + "index.html" : p; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(0)
  await new Promise((d) => server.once("listening", d)); url = `http://localhost:${server.address().port}`
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
})
after(async () => { await browser?.close(); server?.close() })
const on = (name, screen, use, height = 844) => test(name, async () => {
  const p = await browser.newPage({ viewport: { width: 390, height }, hasTouch: true }), errors = []
  p.on("pageerror", (e) => errors.push(String(e))); await p.goto(`${url}/?gallery/${screen}`); await p.getByTestId("gallery").waitFor(); await use(p); assert.deepEqual(errors, []); await p.close()
})

on("everything to press is at least 44 points, or has the touch area for it", "controls", async (p) => {
  const small = await p.getByTestId("gallery").evaluate((g) => [...g.querySelectorAll("[role=radio],[role=switch],[role=tab],[role=combobox],[role=slider]")].map((e) => [e.getAttribute("aria-label"), e.getBoundingClientRect().height]).filter(([, h]) => h < 44)); assert.deepEqual(small, [])
}, 2300)
on("choices, switches and the select answer a touch", "controls", async (p) => {
  await p.getByRole("radio", { name: "Every day" }).tap(); assert.equal(await p.getByRole("radio", { name: "Every day" }).getAttribute("aria-checked"), "true"); assert.equal(await p.getByRole("radio", { checked: true }).count(), 1)
  const s = p.getByRole("switch", { name: "Compact rows" }); await s.tap(); assert.equal(await s.getAttribute("aria-checked"), "true"); const off = p.getByRole("switch", { name: "Share with family" }); await off.tap({ force: true }); assert.equal(await off.getAttribute("aria-checked"), "false")
  await p.getByRole("combobox", { name: "Severity, Moderate" }).tap(); const sheet = p.getByRole("dialog", { name: "Severity" }); await sheet.waitFor(); assert.equal(await sheet.getByRole("radio").count(), 4); await sheet.getByRole("radio", { name: "Severe" }).tap(); await sheet.waitFor({ state: "detached" }); await p.getByRole("combobox", { name: "Severity, Severe" }).waitFor()
  const b = await p.getByRole("slider", { name: "Pain now" }).boundingBox(); await p.touchscreen.tap(b.x + b.width - 6, b.y + 20); await p.getByTestId("pain").getByText("10 out of 10").waitFor(); await p.touchscreen.tap(b.x + b.width / 2, b.y + 20); await p.getByTestId("pain").getByText("5 out of 10").waitFor()
}, 2300)
on("dialog, sheet, menu and toast open, act and close", "overlays", async (p) => {
  const log = (t) => p.getByTestId("log").getByText(t, { exact: true }).waitFor()
  await p.getByRole("button", { name: "Open dialog" }).tap(); const d = p.getByRole("dialog", { name: "Leave without saving?" }); await d.waitFor(); await p.touchscreen.tap(195, 40); await d.waitFor({ state: "detached" }); await log("nothing yet"); await p.getByRole("button", { name: "Open dialog" }).tap(); await d.getByRole("button", { name: "Leave" }).tap(); await log("left")
  await p.getByRole("button", { name: "Open sheet" }).tap(); const s = p.getByRole("dialog", { name: "Record allergy" }); await s.waitFor(); await s.getByRole("button", { name: "Close" }).tap(); await s.waitFor({ state: "detached" }); await log("left")
  await p.getByRole("button", { name: "Open menu" }).tap(); await p.getByRole("menuitem", { name: "Print" }).tap({ force: true }); await p.getByRole("menuitem", { name: "Edit draft" }).tap(); await log("edit")
  await p.getByRole("button", { name: "Save draft" }).tap(); await p.getByText("A clinician still has to sign it").waitFor(); await p.getByRole("button", { name: "Undo" }).tap(); await log("undo"); await p.getByText("A clinician still has to sign it").waitFor({ state: "detached" })
  await p.getByRole("tab", { name: "Medicines" }).tap(); await p.getByText("Metformin was raised in September.").waitFor(); await p.getByRole("button", { name: "Who can acknowledge it?" }).tap(); await p.getByText("A clinician at this clinic.").waitFor(); assert.equal(await p.getByText("far enough outside its range").count(), 0)
})
on("calendar, date picker, date of birth and times", "dates", async (p) => {
  await p.getByRole("button", { name: "Thursday 24 December 2026, today, visit booked" }).waitFor(); await p.getByRole("button", { name: "Next month" }).tap(); await p.getByText("January 2027").waitFor()
  await p.getByRole("button", { name: "Next visit, 5 Jan 2027" }).tap(); const d = p.getByRole("dialog", { name: "Next visit" }); await d.waitFor(); await d.getByRole("button", { name: "Previous month" }).tap(); assert.equal(await d.getByRole("button", { name: /^Wednesday 23 December/ }).getAttribute("aria-disabled"), "true"); await d.getByRole("button", { name: /^Tuesday 29 December/ }).tap(); await p.getByRole("button", { name: "Next visit, 29 Dec 2026" }).waitFor()
  // In a browser a sheet keeps the keyboard until it has closed. Typing before that goes nowhere.
  await d.waitFor({ state: "detached" })
  const born = p.getByLabel("Date of birth", { exact: true }), says = (t) => p.getByText(t).waitFor(); await says("14 March 1968, 58 years old"); await born.fill(""); await born.pressSequentially("3142025"); assert.equal(await born.inputValue(), "03/14/2025"); await says("14 March 2025, 21 months old"); await born.fill("12/25/2026"); await says("This day has not come yet"); await born.fill("14/03/1968"); await says("There is no month 14. The month comes first."); await born.fill("")
  await p.getByRole("button", { name: "Date of birth, open the calendar" }).tap(); const b = p.getByRole("dialog", { name: "Date of birth" }); await b.waitFor(); await b.getByRole("button", { name: "1986", exact: true }).tap(); await b.getByRole("button", { name: "Back to the years" }).tap(); await b.getByRole("button", { name: "1970", exact: true }).tap(); await b.getByRole("button", { name: "May 1970" }).tap(); await b.getByRole("button", { name: /^Sunday 3 May 1970/ }).tap(); await says("3 May 1970, 56 years old")
  await p.getByRole("button", { name: "2:00 PM, taken" }).tap({ force: true }); await p.getByText("10:30 AM").waitFor(); await p.getByRole("button", { name: "1:30 PM" }).tap(); await p.getByText("1:30 PM").waitFor()
}, 1500)
on("charts read out under a finger and turn into tables", "charts", async (p) => {
  const c = p.getByRole("img", { name: /^Blood pressure chart/ }), b = await c.boundingBox(); await p.touchscreen.tap(b.x + b.width - 16, b.y + 100); await p.getByText("Dec 2026").waitFor(); await p.getByText("systolic", { exact: true }).waitFor(); await p.touchscreen.tap(b.x + 54, b.y + 100); await p.getByText("May 2026").waitFor(); assert.equal(await p.getByText("Dec 2026").count(), 0)
  await p.getByRole("button", { name: "Show blood pressure as a table" }).tap(); await p.getByLabel("May 2026, Systolic 152, Diastolic 94").waitFor(); assert.equal(await p.getByLabel(/, Systolic /).count(), 8); await p.getByRole("button", { name: "Show blood pressure as a chart" }).tap(); await c.waitFor()
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390))
}, 5200)
