// The components have to match the design. tests/design/*.json holds what was measured on the design boards; this measures the
// real components the same way and compares every box, border, shadow, word and shape. Positions may differ by one pixel.
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const DESIGN = Object.fromEntries(readdirSync("tests/design").filter((f) => f.endsWith(".json") && !f.startsWith("canvas-")).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`tests/design/${f}`, "utf8"))])), MEASURE = readFileSync("tests/design/measure.js", "utf8").replace("export function", "function")
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" }
let browser, server, url
before(async () => {
  server = createServer((q, r) => { const p = join("dist", new URL(q.url, "http://x").pathname), f = p.endsWith("/") ? p + "index.html" : p; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "text/plain" }).end(readFileSync(f)) }).listen(0)
  await new Promise((d) => server.once("listening", d)); url = `http://localhost:${server.address().port}`
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
})
after(async () => { await browser?.close(); server?.close() })

/** Different ways to write the same thing in CSS. */
const tidy = (v) => typeof v === "string" ? v.replace(/oklab\([^)]*\)/g, (c) => c).replace(/(\d+\.\d+)px/g, (_, n) => `${Math.round(n * 10) / 10}px`) : v
function compare(want, got) {
  const wrong = []
  for (let i = 0; i < Math.max(want.length, got.length); i++) {
    const w = want[i], g = got[i]
    if (!w || !g) { wrong.push(w ? `missing ${JSON.stringify(w)}` : `extra ${JSON.stringify(g)}`); continue }
    for (const k of new Set([...Object.keys(w), ...Object.keys(g)])) {
      const same = Array.isArray(w[k]) && Array.isArray(g[k]) ? w[k].every((v, j) => Math.abs(v - g[k][j]) <= 1) : k === "text" ? w[k]?.replace(/\s/g, "") === g[k]?.replace(/\s/g, "") : tidy(w[k]) === tidy(g[k])
      if (!same) wrong.push(`${w.kind} ${w.text ?? i} ${k}: design ${JSON.stringify(w[k])}, code ${JSON.stringify(g[k])}`)
    }
  }
  return wrong
}
const measure = (l) => l.evaluate((root, source) => new Function("root", `${source}\nreturn measure(root)`)(root), MEASURE)
const outline = (l) => l.evaluate((e) => { const c = getComputedStyle(e); return [c.outlineWidth, c.outlineStyle, c.outlineColor, c.outlineOffset] })

const rest = async (p) => { await p.mouse.move(0, 0); await p.evaluate(() => document.activeElement?.blur()) }
const pickIn = async (b, p, name, option) => { await b.getByRole("combobox", { name }).click(); await p.getByRole("option", { name: option }).click() }
const spec = (p, name) => p.locator(name === "Patient" ? "[data-screen] main > header" : `[data-spec="${name}"], [data-screen] [data-slot=card][aria-label="${name}"]`)
const open1 = (name, press) => async (p) => { await spec(p, name).getByRole("button").first()[press ?? "click"](); await p.mouse.move(0, 0) }
/** Pictures of a state the board doesn't start in: how to get there. The name is "<part>, <state>". */
const STATES = {
  ...Object.fromEntries([
    ["crown", ["Tooth chart", "Selected tooth"], (p) => p.getByRole("button", { name: /^Tooth 3,/ }).click()],
    ["two-digit", ["Tooth chart", "Selected tooth", "Gum depths, lower left", "Treatment plan"], (p) => p.getByRole("button", { name: "Two-digit" }).click()],
  ].flatMap(([state, cards, go]) => cards.map((c) => [`${c}, ${state}`, async (p) => { await go(p); await rest(p); return spec(p, c) }]))),
  "Dialog, open": async (p) => { await open1("Dialog")(p); return p.getByRole("dialog") },
  // The design's stage is 330 tall, so the sheet is measured in a window that tall.
  "Sheet and drawer, open": async (p) => { await open1("Sheet and drawer")(p); await p.setViewportSize({ width: 1440, height: 330 }); return p.getByRole("dialog") },
  "Popover, open": async (p) => { await open1("Popover")(p); return p.getByRole("dialog") },
  "Tooltip, open": async (p) => { await spec(p, "Tooltip").getByRole("button").hover(); const t = p.getByRole("tooltip"); await t.waitFor(); return t },
  "Dropdown menu, open": async (p) => { await open1("Dropdown menu")(p); const m = p.getByRole("menu"); await m.getByText("Edit draft").hover(); return m },
  "Sidebar, open": async (p) => spec(p, "Open").locator("aside"),
  "Sidebar, folded": async (p) => spec(p, "Folded").locator("aside"),
  "Sidebar, switching clinic": async (p) => { await spec(p, "Open").getByRole("button", { name: /Switch clinic/ }).click(); const m = p.getByRole("menu"); await m.waitFor(); await p.mouse.move(700, 900); return m },
  "Context menu, open": async (p) => { await spec(p, "Context menu").getByText("Potassium").click({ button: "right" }); const m = p.getByRole("menu"); await m.getByText("See the trend").hover(); return m },
  "Combobox, open": async (p) => { const i = spec(p, "Combobox").getByRole("combobox"); await i.fill("Lisin"); await p.getByRole("option", { name: "Lisinopril 20 mg" }).hover(); return p.locator("[data-slot=combobox-content]") },
  "Combobox, list": async (p) => { await spec(p, "Combobox").getByRole("combobox").click(); await p.getByRole("option", { name: "Lisinopril" }).hover(); return p.locator("[data-slot=combobox-content]") },
  "Toast, saved": async (p) => { await p.getByRole("button", { name: "Save draft" }).click(); return p.locator("[data-slot=toast]") },
  "Toast, offline": async (p) => { await p.getByRole("button", { name: "Go offline" }).click(); return p.locator("[data-slot=toast]") },
  "Date picker, open": async (p) => { await spec(p, "Date picker").getByRole("button", { name: /^Next visit/ }).click(); return p.getByRole("dialog", { name: "Next visit" }) },
  "Data table, selected": async (p) => { await p.getByRole("checkbox", { name: "Select Ada Example" }).click(); await p.mouse.move(0, 0); await p.evaluate(() => document.activeElement?.blur()) },
  "Data table, empty": async (p) => { await p.getByLabel("Search patients").fill("zzz"); await p.evaluate(() => document.activeElement?.blur()) },
  ...Object.fromEntries(Object.entries({
    "Booking, just taken": async (b, go) => { await b.getByRole("button", { name: "2:30 PM" }).click(); await go("Book visit"); await b.getByRole("alert").waitFor() },
    "Booking, booked": async (b, go) => { await b.getByRole("button", { name: "2:00 PM" }).click(); await go("Book visit"); await b.getByRole("button", { name: "Change" }).waitFor() },
    "Booking, cancelling": async (b, go) => { await b.getByRole("button", { name: "2:00 PM" }).click(); await go("Book visit"); await go("Cancel visit") },
    "Intake, no answer": async (b, go) => { await go("Next"); await go("Next") },
    "Intake, no allergy": async (b, go) => { await go("Next"); await go("Yes"); await go("Next") },
    "Intake, not sure": async (b, go) => { await go("Next"); await go("Not sure") },
    "Intake, medicines": async (b, go) => { for (const n of ["Next", "No", "Next", "Yes"]) await go(n) },
    "Intake, check": async (b, go) => { for (const n of ["Next", "No", "Next", "Yes", "Next"]) await go(n) },
    "Intake, sent": async (b, go) => { for (const n of ["Next", "No", "Next", "Yes", "Next", "Send to clinic"]) await go(n); await b.getByText("Sent to the clinic").waitFor() },
    "Note for Rowan Sample, AI not checked": async (b, go) => { await go("Add to note"); await go("Send to clinician to sign") },
    "Note for Rowan Sample, sent": async (b, go, p) => { await b.getByRole("combobox", { name: "Who signs it" }).click(); await p.getByRole("option", { name: "Dr. Test" }).click(); await go("Send to clinician to sign"); await b.getByText("has the note").waitFor() },
    "Vitals, critical": async (b, go) => { await b.getByLabel("Systolic").fill("192"); await b.getByLabel("Diastolic").fill("124"); await go("Save vitals") },
    "Vitals, wrong": async (b, go) => { await b.getByLabel("Systolic").fill("80"); await b.getByLabel("Pulse", { exact: true }).last().fill("740"); await b.getByRole("textbox", { name: "Weight" }).fill("195"); await go("Save vitals") },
    "Vitals, saved": async (b, go) => { await go("Save vitals"); await b.getByText("Saved 4 readings.").waitFor() },
    "Vitals trend, after a save": async (b, go, p) => { await p.getByRole("button", { name: "Save vitals" }).click(); await b.getByText(/, today$/).waitFor() },
    "Vitals trend, weight": async (b, go) => { await go("Weight") },
    "Lab results, needs a note": async (b, go) => { await go("Acknowledge chemistry"); await go("Acknowledge chemistry") },
    "Lab results, eGFR": async (b, go) => { await go("eGFR") },
    "Lab results, corrected": async (b, go) => { await go("Glucose") },
    "Lab results, lipids": async (b) => { await b.getByRole("button", { name: /^Lipids/ }).click() },
    "Lab results, preliminary": async (b) => { await b.getByRole("button", { name: /^Urine/ }).click() },
    "Immunizations, expired": async (b, go, p) => { await pickIn(b, p, "Vaccine", "Flu, 2026 to 2027"); await b.getByLabel("Lot number").fill("FX3310"); await b.getByLabel("Expiry").fill("11/2026"); await go("Save") },
    "Immunizations, elsewhere": async (b, go) => { await go("Elsewhere") },
    "Immunizations, not given": async (b, go, p) => { await go("Not given"); await pickIn(b, p, "Vaccine", "Hepatitis B"); await go("Save") },
    "Goals, adding": async (b, go) => { await go("Add goal"); await go("Add goal") },
    "Care plan, Rowan": async (b, go) => { await go("Rowan") },
    "Consent, wrong name": async (b, go) => { const w = b.getByRole("region", { name: "Consent wording" }); await w.evaluate((e) => { e.scrollTop = 9999 }); await go("Yes, I agree"); await b.getByLabel("Type your full name to sign").fill("Rowan"); await w.evaluate((e) => { e.scrollTop = 0 }) },
    "Consent, withdrawn": async (b, go) => { await go("Withdraw video visits"); await b.getByText("It stops now").waitFor() },
    "Consent, handed off": async (b, go) => { await go("On Example EHR") },
  }).map(([name, act]) => [name, async (p) => { const b = spec(p, name.split(", ")[0]); await act(b, (text) => b.getByRole("button", { name: text, exact: true }).click(), p); await rest(p) }])),
  "Allergies, sent": async (p) => { const s = spec(p, "Allergies"); await s.getByLabel("Allergic to").fill("Latex"); await s.getByRole("button", { name: "Send for review" }).click(); await s.getByRole("button", { name: "Add allergy" }).waitFor(); await rest(p) },
  "Reported medicine, wrong dose": async (p) => { const s = spec(p, "Reported medicine"); await s.getByLabel("Dose, mg").fill(".5"); await s.getByRole("button", { name: "Send for review" }).click(); await rest(p) },
  "Prescriptions, ended": async (p) => { await spec(p, "Prescriptions").getByRole("button", { name: "Ended" }).click(); await rest(p) },
  ...Object.fromEntries(Object.entries({ "Lab trend": 4, "Vitals trend": 5, "Blood pressure": 8, Line: 12, Bar: 2, Area: 5, "Pie and donut": 1, "Growth chart": 8 }).map(([name, times]) => [`${name}, readout`, async (p) => { await spec(p, name).getByRole("group").focus(); for (let i = 0; i < times; i++) await p.keyboard.press("ArrowRight") }])),
  ...Object.fromEntries(["Lab trend", "Line", "Medication timeline", "Growth chart"].map((name) => [`${name}, table`, async (p) => { await spec(p, name).getByRole("button", { name: /as a table$/ }).click(); await p.mouse.move(0, 0); await p.evaluate(() => document.activeElement?.blur()) }])),
}
const TITLES = new Set(["Form, label and text field", "Table, compact", "Gum depths, lower left", "Bladder diary, Sunday", "Gallbladder removal, keyhole"])
const base = (name) => (TITLES.has(name) ? name : name.split(", ")[0])

for (const edition of ["sdk", "base"]) for (const [board, modes] of Object.entries(DESIGN)) for (const mode of ["light", "dark"]) {
  const want = modes[mode]
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: Object.values(want).length && "Patient" in want ? 1600 : 1440, height: 1500 } })
    page.on("pageerror", (e) => console.error(String(e)))
    await page.goto(`${url}/${edition}/?board=${board}${mode === "dark" ? "&dark" : ""}`); await page.addStyleTag({ content: "*, ::backdrop { transition: none !important; animation-duration: 0s !important }" })
    if (["wave1", "rounded", "pill"].includes(board)) await page.getByRole("button", { name: "Saving" }).click()
    await page.mouse.move(0, 0); await page.evaluate(() => { document.activeElement?.blur(); return document.fonts.ready })
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${board}-${edition}-${mode}.png`, fullPage: true })
    return page
  }
  test(`${edition}, ${mode}: ${board} matches the design`, async (t) => {
    const p = await open()
    for (const name of Object.keys(want).filter((n) => n === base(n))) await t.test(name, async () => assert.deepEqual(compare(want[name], await measure(spec(p, name))), []))
    for (const name of Object.keys(want).filter((n) => STATES[n])) await t.test(name, async () => { const q = await open(); const at = (await STATES[name](q)) ?? spec(q, base(name)); await q.waitForTimeout(150)
      // The owner asked for a better readout than the one on the design boards. It still says every word and number they have. How it looks and behaves is in chart-readout.test.mjs.
      if (name.endsWith(", readout")) { const texts = (all) => all.filter((o) => o.kind === "text").map((o) => o.text), has = texts(await measure(at)); assert.deepEqual(texts(want[name]).filter((x) => !has.includes(x)), []); return q.close() }
      assert.deepEqual(compare(want[name], await measure(at)), []); await q.close() })
    if (board === "wave1") await t.test("pointer over and focus", async () => {
      const wrong = []
      for (const b of ["Save note", "Cancel", "Skip", "Withdraw"]) { const l = spec(p, "Button").getByRole("button", { name: b, exact: true }); await l.hover(); wrong.push(...compare(want[`Button ${b}, pointer over`], await measure(l)).map((w) => `${b}: ${w}`)) }
      const input = p.getByLabel("Dose in mg"); await input.focus(); assert.deepEqual(await outline(input), want["Input, focused"])
      const box = p.getByRole("checkbox").nth(1); await box.focus(); await p.keyboard.press("Tab"); await p.keyboard.press("Shift+Tab"); assert.deepEqual(await outline(box), want["Checkbox, focused"])
      assert.deepEqual(wrong, [])
    })
    await p.close()
  })
}
test("every measured state is checked", () => {
  const seen = Object.values(DESIGN).flatMap((d) => Object.keys(d.light)).filter((n) => n !== base(n) && !STATES[n] && !/pointer over|focused/.test(n))
  assert.deepEqual(seen, [])
})

test("a disabled primary button keeps none of the primary look", async () => {
  for (const edition of ["sdk", "base"]) {
    const p = await browser.newPage(); await p.goto(`${url}/${edition}/?board=wave1`); const b = p.getByRole("button", { name: "Save note" })
    await b.evaluate((e) => { e.disabled = true; e.style.transition = "none" })
    const plain = p.getByRole("button", { name: "Disabled" }), look = (l) => l.evaluate((e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.borderColor, c.boxShadow.replace(/rgba\(0, 0, 0, 0\)( 0px){4},? ?/g, "")] })
    assert.deepEqual(await look(b), await look(plain)); await p.close()
  }
})
