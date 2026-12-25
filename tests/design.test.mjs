// The components have to match the design. canvas.json holds what was measured on the design boards; this measures the
// real components the same way and compares every box, border, shadow, word and shape. Positions may differ by one pixel.
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { existsSync, readFileSync } from "node:fs"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const CANVAS = JSON.parse(readFileSync("tests/design/canvas.json", "utf8")), MEASURE = readFileSync("tests/design/measure.js", "utf8").replace("export function", "function")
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
      const same = Array.isArray(w[k]) && Array.isArray(g[k]) ? w[k].every((v, j) => Math.abs(v - g[k][j]) <= 1) : tidy(w[k]) === tidy(g[k])
      if (!same) wrong.push(`${w.kind} ${w.text ?? i} ${k}: design ${JSON.stringify(w[k])}, code ${JSON.stringify(g[k])}`)
    }
  }
  return wrong
}
const measure = (l) => l.evaluate((root, source) => new Function("root", `${source}\nreturn measure(root)`)(root), MEASURE)
const outline = (l) => l.evaluate((e) => { const c = getComputedStyle(e); return [c.outlineWidth, c.outlineStyle, c.outlineColor, c.outlineOffset] })

for (const edition of ["sdk", "base"]) for (const mode of ["light", "dark"]) {
  const want = CANVAS[mode]
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })
    await page.goto(`${url}/${edition}/?boards${mode === "dark" ? "&dark" : ""}`); await page.addStyleTag({ content: "* { transition: none !important }" })
    await page.getByRole("button", { name: "Saving" }).click(); await page.mouse.move(0, 0); await page.evaluate(() => { document.activeElement?.blur(); return document.fonts.ready })
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/code-${edition}-${mode}.png`, fullPage: true })
    return page
  }
  const spec = (p, name) => p.locator(`[data-spec="${name}"]`)
  for (const name of ["Button", "Form, label and text field", "Checkbox", "Badge", "Status", "Lab trend"])
    test(`${edition}, ${mode}: ${name} matches the design`, async () => { const p = await open(); assert.deepEqual(compare(want[name], await measure(spec(p, name))), []); await p.close() })
  test(`${edition}, ${mode}: pointer-over and focus match the design`, async () => {
    const p = await open(), wrong = []
    for (const b of ["Save note", "Cancel", "Skip", "Withdraw"]) { const l = spec(p, "Button").getByRole("button", { name: b, exact: true }); await l.hover(); wrong.push(...compare(want[`Button ${b}, pointer over`], await measure(l)).map((w) => `${b}: ${w}`)) }
    const input = p.getByLabel("Dose in mg"); await input.focus(); assert.deepEqual(await outline(input), want["Input, focused"])
    const box = p.getByRole("checkbox").nth(1); await box.focus(); await p.keyboard.press("Tab"); await p.keyboard.press("Shift+Tab"); assert.deepEqual(await outline(box), want["Checkbox, focused"])
    assert.deepEqual(wrong, []); await p.close()
  })
  test(`${edition}, ${mode}: Lab trend reads out by arrow keys and turns into a table, as designed`, async () => {
    const p = await open(), l = spec(p, "Lab trend"); await l.getByRole("group").focus()
    for (let i = 0; i < 4; i++) await p.keyboard.press("ArrowRight")
    assert.deepEqual(compare(want["Lab trend, readout"], await measure(l)), [])
    await p.keyboard.press("Escape"); assert.equal(await l.getByRole("status").count(), 0)
    await l.getByRole("button", { name: "Show lab trend as a table" }).click(); await p.mouse.move(0, 0); await p.evaluate(() => document.activeElement?.blur())
    assert.deepEqual(compare(want["Lab trend, table"], await measure(l)), []); await p.close()
  })
}

test("a disabled primary button keeps none of the primary look", async () => {
  for (const edition of ["sdk", "base"]) {
    const p = await browser.newPage(); await p.goto(`${url}/${edition}/?boards`); const b = p.getByRole("button", { name: "Save note" })
    await b.evaluate((e) => { e.disabled = true; e.style.transition = "none" })
    const plain = p.getByRole("button", { name: "Disabled" }), look = (l) => l.evaluate((e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.borderColor, c.boxShadow.replace(/rgba\(0, 0, 0, 0\)( 0px){4},? ?/g, "")] })
    assert.deepEqual(await look(b), await look(plain)); await p.close()
  }
})
