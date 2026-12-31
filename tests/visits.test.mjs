// Whether a visit is counted: nothing is loaded, sent or stored before a yes, a no is a no, and what is typed never leaves the browser.
// The browser has no way out: opensal.dev is played by the built site, with the headers it really has. PostHog is played by this file, so no test is ever counted.
import assert from "node:assert/strict"
import { existsSync, readFileSync, statSync } from "node:fs"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { gunzipSync } from "node:zlib"
import { chromium } from "playwright-core"

const ROOT = "dist/docs", HOME = "https://opensal.dev", TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" }
const HEADERS = Object.fromEntries(readFileSync(`${ROOT}/_headers`, "utf8").split(/^(?=\/)/m)[0].trim().split("\n").slice(1).map((l) => l.trim().split(/: (.*)/).slice(0, 2)))
const fileOf = (path) => [path === "/" ? "/index.html" : path, `${path}.html`].map((x) => join(ROOT, x)).find((f) => existsSync(f) && statSync(f).isFile())
let browser
before(async () => { browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"], proxy: { server: "http://127.0.0.1:9" } }) })
after(() => browser?.close())
async function visit(path, { signal, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36", ...options }), sent = [], loaded = [], errors = [], others = []
  // The counting tool leaves out robots by itself, and this is one.
  await context.addInitScript((s) => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); if (s) Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true }) }, signal)
  await context.route("**/*", async (route) => {
    const q = route.request(), u = new URL(q.url())
    if (u.origin === HOME) { const f = fileOf(decodeURIComponent(u.pathname)); loaded.push(u.pathname); return route.fulfill({ status: f ? 200 : 404, headers: { ...HEADERS, "content-type": TYPES[extname(f ?? "404.html")] ?? "application/octet-stream" }, body: readFileSync(f ?? `${ROOT}/404.html`) }) }
    if (!/^eu(-assets)?\.i\.posthog\.com$/.test(u.hostname)) { others.push(q.url()); return route.abort() }
    const raw = q.postDataBuffer(); let body = ""; try { body = raw ? (raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw).toString() : raw.toString()) : "" } catch { body = raw.toString() }
    if (/^data=/.test(body)) body = Buffer.from(decodeURIComponent(body.slice(5)), "base64").toString()
    // Parts of a recording are packed again inside it.
    const open = (x) => (typeof x === "string" && x.startsWith("\u001f\u008b") ? gunzipSync(Buffer.from(x, "latin1")).toString() : Array.isArray(x) ? x.map(open) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, open(y)])) : x)
    try { body = JSON.stringify(open(JSON.parse(body))) } catch { /* Not JSON. */ }
    sent.push({ path: u.pathname, body })
    return route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "content-type": "application/json" }, body: JSON.stringify(/config/.test(u.pathname) ? { sessionRecording: { endpoint: "/s/", recorderVersion: "v2", consoleLogRecordingEnabled: true, networkPayloadCapture: null }, supportedCompression: ["gzip-js"], autocapture_opt_out: false, hasFeatureFlags: false, surveys: false, heatmaps: false, capturePerformance: false } : { status: 1 }) })
  })
  const p = await context.newPage(); p.on("pageerror", (e) => errors.push(String(e))); p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()) })
  await p.goto(HOME + path); await p.waitForFunction(() => document.querySelector("main")); await p.waitForTimeout(700)
  const events = () => sent.map((s) => s.body).join("\n"), kept = async () => ({ cookies: (await context.cookies()).map((c) => c.name), storage: await p.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]) })
  return { p, context, sent, loaded, errors, others, events, kept, ask: p.getByRole("region", { name: "May we count this visit?" }) }
}
const until = async (what, ok, most = 20_000) => { const end = Date.now() + most; while (!ok()) { if (Date.now() > end) assert.fail(`never: ${what}`); await new Promise((d) => setTimeout(d, 100)) } }
const isCounting = (files) => files.filter((f) => /\/counting-/.test(f))

test("before an answer nothing is loaded, sent or stored, and both answers look the same", async () => {
  const v = await visit("/docs"); await v.ask.waitFor(); await v.p.getByRole("link", { name: "Safety rules" }).first().click(); await v.p.getByRole("heading", { level: 1, name: "Safety rules" }).waitFor(); assert.equal(await v.ask.count(), 1, "it doesn't stand in the way")
  assert.deepEqual([v.sent, isCounting(v.loaded), v.others], [[], [], []]); assert.deepEqual(await v.kept(), { cookies: [], storage: [] })
  const look = (name) => v.ask.getByRole("button", { name }).evaluate((e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return [s.backgroundColor, s.color, s.fontWeight, s.fontSize, Math.round(b.width), Math.round(b.height), Math.round(b.top)] }); assert.deepEqual(await look("Allow"), await look("No thanks"))
  assert.equal(await v.p.evaluate(() => document.activeElement?.closest("section")?.textContent?.includes("May we count") ?? false), false, "it doesn't take the focus"); assert.deepEqual(v.errors, []); await v.context.close()
})
test("a no is kept as a no", async () => {
  const v = await visit("/"); await v.ask.getByRole("button", { name: "No thanks" }).click(); await v.ask.waitFor({ state: "detached" }); await v.p.reload(); await v.p.waitForTimeout(1500)
  assert.equal(await v.ask.count(), 0); assert.deepEqual([v.sent, isCounting(v.loaded)], [[], []]); assert.deepEqual(await v.kept(), { cookies: [], storage: ["cookies"] })
  await v.p.evaluate(() => localStorage.setItem("cookies", "no 2025-01-01")); await v.p.reload(); await v.ask.waitFor(); assert.deepEqual(v.errors, []); await v.context.close()
})
test("a browser that refuses for every site is never asked, and never counted", async () => {
  const v = await visit("/privacy", { signal: true }); await v.p.getByText("Your browser asks sites not to track you").waitFor(); assert.equal(await v.ask.count(), 0)
  await v.p.evaluate(() => localStorage.setItem("cookies", `yes ${new Date().toISOString().slice(0, 10)}`)); await v.p.reload(); await v.p.waitForTimeout(1500); assert.deepEqual([v.sent, isCounting(v.loaded)], [[], []]); await v.context.close()
})
test("after a yes, pages, clicks and a recording are counted, typed words are not in any of it, and a later no takes it all away", async () => {
  const v = await visit("/docs"); await v.ask.getByRole("button", { name: "Allow" }).click(); await v.ask.waitFor({ state: "detached" })
  await until("the first page", () => /"\$pageview"/.test(v.events()) && /"\/docs"/.test(v.events()))
  // A recording starts to leave once somebody does something on the page.
  await v.p.mouse.move(400, 400); await v.p.mouse.move(500, 300); await v.p.mouse.wheel(0, 300); await until("a recording", () => /"\$snapshot"/.test(v.events()))
  await v.p.goto(`${HOME}/components/field`); await until("a second page", () => v.events().includes("/components/field")); await v.p.mouse.wheel(0, 200)
  await v.p.locator("[data-testid=example] input").first().fill("Tell nobody 4711"); await v.p.keyboard.press("ControlOrMeta+k"); await v.p.getByRole("dialog").waitFor(); await v.p.keyboard.type("quiet words 0815"); await v.p.waitForTimeout(400); await v.p.keyboard.press("Escape")
  // Places that say typed words back.
  await v.p.goto(`${HOME}/components`); await v.p.getByRole("textbox", { name: "Find a component" }).pressSequentially("Tell nobody 4712"); await v.p.getByText("Nothing here is called").waitFor(); await v.p.mouse.wheel(0, 200); await v.p.waitForTimeout(2500)
  await v.p.goto(`${HOME}/docs/build/ai-agents`); await v.p.getByRole("textbox", { name: "Allergic to" }).pressSequentially("Tell nobody 4713"); await v.p.getByRole("button", { name: "Send for review" }).click(); await v.p.getByRole("status").filter({ hasText: "4713" }).waitFor(); await v.p.waitForTimeout(2500)
  await v.p.goto(`${HOME}/components/signature`); const sign = v.p.locator("[data-testid=example]"); await sign.getByText("Type", { exact: false }).first().click(); await sign.getByRole("textbox").first().pressSequentially("Tell nobody 4714"); await v.p.mouse.wheel(0, 200); await v.p.waitForTimeout(2500)
  await v.p.locator("a[href=\"/releases\"]:visible").first().click(); await until("a page opened from a link", () => v.events().includes('"/releases"')); await until("a click", () => /"\$autocapture"/.test(v.events()), 25_000); await v.p.waitForTimeout(3000)
  const leaks = [...v.events().matchAll(/.{0,160}(?:Tell nob|quiet wor).{0,60}/g)].map((m) => m[0]); assert.deepEqual(leaks.slice(0, 3), [], "typed words were sent"); assert.deepEqual(v.others, [], "nobody else is asked for anything"); assert.ok(v.loaded.some((f) => /\/counting-/.test(f)))
  const had = await v.kept(); assert.ok(had.cookies.some((c) => c.startsWith("ph_"))); const [cookie] = (await v.context.cookies()).filter((c) => c.name.startsWith("ph_")); assert.ok(cookie.expires * 1000 < Date.now() + 181 * 86_400_000 && cookie.secure && cookie.domain.replace(/^\./, "") === "opensal.dev")
  await v.p.goto(`${HOME}/privacy`); await v.p.getByText("Your visits are counted on this device.").waitFor(); await v.p.waitForTimeout(1500); await v.p.getByRole("button", { name: "Don’t count" }).click(); await v.p.getByText("Your visits are not counted on this device.").waitFor(); await v.p.waitForTimeout(3500)
  const before = v.sent.length; await v.p.locator("a[href=\"/releases\"]:visible").first().click(); await v.p.mouse.move(300, 300); await v.p.waitForTimeout(4000); assert.deepEqual(v.sent.slice(before).map((s) => `${s.path} ${s.body.slice(0, 400)}`), [], "something was sent after a no")
  assert.deepEqual(await v.kept(), { cookies: [], storage: ["cookies"] }); await v.p.reload(); await v.p.waitForTimeout(1500); assert.equal(v.sent.length, before); assert.deepEqual(v.errors, []); await v.context.close()
})
for (const [name, viewport] of [["phone", { width: 390, height: 844 }], ["small phone", { width: 320, height: 640 }], ["tablet", { width: 820, height: 1180 }], ["desktop", { width: 1440, height: 900 }]]) test(`on a ${name} the question fits, and the privacy page never scrolls sideways`, async () => {
  const v = await visit("/privacy", { viewport }); const b = await v.ask.evaluate((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, bottom: r.bottom, height: r.height } })
  assert.ok(b.left >= 0 && b.right <= viewport.width && b.bottom <= viewport.height && b.height <= viewport.height * 0.45, JSON.stringify(b)); for (const n of ["Allow", "No thanks"]) assert.ok((await v.ask.getByRole("button", { name: n }).boundingBox()).height >= 44)
  assert.equal(await v.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); if (process.env.PICTURES) await v.p.screenshot({ path: `/tmp/visits-${name.replace(" ", "-")}.png` }); await v.context.close()
})
