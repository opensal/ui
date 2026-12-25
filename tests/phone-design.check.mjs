// The phone result screen, built from the React Native components, has to match the design's phone board.
// It runs in a browser through React Native Web. .github/workflows/phones.yml runs the same screen on real phone systems.
//   cd apps/expo-example && npm ci && npm run sync && npx expo export --platform web --output-dir dist-web
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const ROOT = "apps/expo-example/dist-web", CANVAS = JSON.parse(readFileSync("tests/design/canvas-phone.json", "utf8")), MEASURE = readFileSync("tests/design/measure.js", "utf8").replace("export function", "function")
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf" }
let browser, server, url
before(async () => {
  assert.ok(existsSync(join(ROOT, "index.html")), "Build the example app for the web first. The command is at the top of this file.")
  server = createServer((q, r) => { const p = join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)), f = p.endsWith("/") ? p + "index.html" : p; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(0)
  await new Promise((d) => server.once("listening", d)); url = `http://localhost:${server.address().port}`
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
})
after(async () => { await browser?.close(); server?.close() })
const near = (a, b, by = 1) => a.at.every((v, i) => Math.abs(v - b.at[i]) <= by)

for (const mode of ["light", "dark"]) test(`phone result screen, ${mode}, matches the design`, async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: mode })
  await page.goto(url); await page.getByTestId("screen").waitFor(); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
  const got = await page.getByTestId("screen").evaluate((root, source) => new Function("root", `${source}\nreturn measure(root)`)(root), MEASURE), wrong = [], left = [...got]
  for (const want of CANVAS[mode]) {
    // SVG text in a browser ignores fixed-width digits through React Native SVG, so chart numbers get 4 px of width.
    const i = left.findIndex((g) => g.kind === want.kind && g.text === want.text && near(want, g, want.size === "13px" ? 4 : 1))
    if (i < 0) { wrong.push(`missing or moved: ${JSON.stringify(want)}`); continue }
    const [g] = left.splice(i, 1)
    for (const k of Object.keys(want)) if (k !== "at" && want[k] !== g[k]) wrong.push(`${want.text ?? want.kind} at ${want.at} ${k}: design ${want[k]}, code ${g[k]}`)
  }
  for (const g of left) wrong.push(`extra: ${JSON.stringify(g)}`)
  assert.deepEqual(wrong, [])
  await page.getByRole("button", { name: "Acknowledge result" }).click(); const off = page.getByRole("button", { name: "Acknowledged" }); await off.waitFor()
  assert.doesNotMatch(await off.evaluate((e) => getComputedStyle(e).boxShadow), /inset/, "a disabled button has no highlight")
  await page.close()
})
