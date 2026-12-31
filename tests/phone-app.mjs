// Opens the example app in a browser for the phone checks, and compares what is on screen with the design.
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { chromium } from "playwright-core"

const ROOT = "apps/expo-example/dist-web", TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf" }
const show = (o) => JSON.stringify(o)

export async function openApp() {
  assert.ok(existsSync(join(ROOT, "index.html")), "Build the example app for the web first. The command is at the top of phone-blocks.check.mjs.")
  const server = createServer((q, r) => { const p = join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)), f = p.endsWith("/") ? p + "index.html" : p; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(0)
  await new Promise((d) => server.once("listening", d))
  const url = `http://localhost:${server.address().port}`, browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
  return {
    page: async (path, { still, ...options } = {}) => { const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", ...options }); p.setDefaultTimeout(15000); if (still) await p.addInitScript("window.setInterval = () => 0"); await p.goto(url + path); await p.evaluate(() => document.querySelector("noscript")?.remove()); await p.getByRole("heading").first().waitFor({ timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); return p },
    close: async () => { await browser.close(); server.close() },
    compare,
  }
}

/** Everything the design has and the code doesn't, or the other way round. */
export function compare(design, code) {
  // SVG text in a browser ignores fixed-width digits through React Native SVG, so chart numbers get 4 px of width.
  // The space at the end of a wrapped line counts in one build and not in the other. It can't be seen.
  // A radius is half a width that was rounded, so it can differ by the last digit.
  const same = (k, a, b) => a === b || (k === "radius" && Math.abs(parseFloat(a) - parseFloat(b)) < 0.11)
  const wrong = [], left = [...code], near = (a, b) => !a.at || (b.at && a.at.every((v, i) => Math.abs(v - b.at[i]) <= (i === 2 && a.kind === "text" && a.at[3] > 1.8 * parseFloat(a.size) ? Math.max(5, 0.27 * parseFloat(a.size)) : a.kind === "text" && a.size === "13px" && i === 2 ? 4 : 1)))
  for (const want of design) {
    let i = left.findIndex((g) => g.kind === want.kind && g.text === want.text && near(want, g) && Object.keys(want).every((k) => k === "at" || same(k, want[k], g[k])))
    if (i < 0) i = left.findIndex((g) => g.kind === want.kind && g.text === want.text && near(want, g))
    if (i < 0) { const close = left.find((g) => g.kind === want.kind && g.text === want.text && (want.text || want.kind === "value")); wrong.push(`missing or moved: ${show(want)}${close ? `, code has it at ${close.at}` : ""}`); continue }
    const [g] = left.splice(i, 1)
    for (const k of Object.keys(want)) if (k !== "at" && !same(k, want[k], g[k])) wrong.push(`${want.text ?? want.kind} at ${want.at} ${k}: design ${want[k]}, code ${g[k]}`)
  }
  for (const g of left) wrong.push(`extra: ${show(g)}`)
  return wrong
}
