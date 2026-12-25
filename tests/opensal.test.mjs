import assert from "node:assert/strict"
import { createServer } from "node:http"
import { readFileSync, existsSync } from "node:fs"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

let browser, server, url
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }
before(async () => {
  server = createServer((q, r) => { const p = join("dist", new URL(q.url, "http://x").pathname); const f = p.endsWith("/") ? p + "index.html" : p; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "text/plain" }).end(readFileSync(f)) }).listen(0)
  await new Promise((d) => server.once("listening", d)); url = `http://localhost:${server.address().port}`
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
})
after(async () => { await browser?.close(); server?.close() })
const open = async (edition, query = "", viewport = { width: 1440, height: 900 }) => { const page = await browser.newPage({ viewport }); page.errors = []; page.on("pageerror", (e) => page.errors.push(String(e))); await page.goto(`${url}/${edition}/?${query}`); await page.waitForSelector("h1"); return page }
const log = (p) => p.getByTestId("log").innerText()
const act = (p, steps) => p.evaluate((s) => window.agent.act({ steps: s }), steps)

for (const edition of ["sdk", "base"]) {
  test(`${edition}: a person can fill, tick and send with the keyboard only`, async () => {
    const p = await open(edition)
    await p.getByLabel("Allergic to").focus(); await p.keyboard.type("Penicillin")
    await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Space")
    assert.equal(await p.getByRole("checkbox").getAttribute("aria-checked"), "true")
    await p.keyboard.press("Tab"); await p.keyboard.press("Enter")
    assert.match(await log(p), /sent/); assert.deepEqual(p.errors, [])
  })
  test(`${edition}: a person can acknowledge a critical result`, async () => { const p = await open(edition); await p.getByRole("button", { name: "Acknowledge result" }).click(); assert.match(await log(p), /acknowledged/) })
  test(`${edition}: the help text is tied to its field`, async () => { const p = await open(edition); const id = await p.getByLabel("Allergic to").getAttribute("aria-describedby"); assert.match(await p.locator(`[id="${id.split(" ")[0]}"]`).innerText(), /clinician reviews/) })
  for (const width of [390, 820, 1440]) test(`${edition}: no sideways scroll at ${width}`, async () => { const p = await open(edition, "dark", { width, height: 844 }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)) })
}

test("agent: off unless the app switches it on", async () => { const p = await open("sdk"); assert.equal(await p.evaluate(() => typeof window.agent), "undefined") })
test("agent: fills a field without asking", async () => { const p = await open("sdk", "agent"); const r = await act(p, [{ ref: "Allergic to", action: "setValue", args: ["Penicillin"] }]); assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(await p.getByLabel("Allergic to").inputValue(), "Penicillin"); assert.deepEqual(await p.evaluate(() => window.asked), []) })
test("agent: a save waits for a person, and no means no", async () => { const p = await open("sdk", "agent"); const r = await act(p, [{ ref: "Send for review", action: "press" }]); assert.equal(r.ok, false); assert.deepEqual(await p.evaluate(() => window.asked), ["Sends this allergy to the clinic for review"]); assert.doesNotMatch(await log(p), /sent/) })
test("agent: a save runs after a person says yes", async () => { const p = await open("sdk", "agent"); await p.evaluate(() => { window.answer = true }); const r = await act(p, [{ ref: "Send for review", action: "press" }]); assert.equal(r.ok, true, JSON.stringify(r)); assert.match(await log(p), /sent/) })
test("agent: an unmarked button still asks first", async () => { const p = await open("sdk", "agent"); const r = await act(p, [{ ref: "Cancel", action: "press" }]); assert.equal(r.ok, false); assert.equal((await p.evaluate(() => window.asked)).length, 1) })
test("agent: never acknowledges a critical result, even with a yes", async () => { const p = await open("sdk", "agent"); await p.evaluate(() => { window.answer = true }); const r = await act(p, [{ ref: "Acknowledge result", action: "press" }]); assert.equal(r.ok, false); assert.doesNotMatch(await log(p), /acknowledged/); assert.deepEqual(await p.evaluate(() => window.asked), []) })
test("agent: still cannot acknowledge when an app uses its own loose rules", async () => { const p = await open("sdk", "loose"); await act(p, [{ ref: "Cancel", action: "press" }]); assert.match(await log(p), /cancelled/, "control: loose rules do press buttons"); await act(p, [{ ref: "Acknowledge result", action: "press" }]).catch(() => {}); assert.doesNotMatch(await log(p), /acknowledged/) })
test("agent: never reads the record number", async () => { const p = await open("sdk", "agent"); const s = JSON.stringify(await p.evaluate(() => window.agent.snapshot())); assert.match(s, /Record number/); assert.doesNotMatch(s, /DEMO-0042/) })

test("registry: the Base UI edition never installs UI SDK", () => { const { items } = JSON.parse(readFileSync("public/r/registry.json", "utf8")); for (const { name } of items.filter((i) => i.name.endsWith("-base"))) { const it = JSON.parse(readFileSync(`public/r/${name}.json`, "utf8")); assert.doesNotMatch(JSON.stringify([it.dependencies, it.files]), /@ui-sdk/) } })
test("the Base UI bundle holds no UI SDK or agent code", () => { const html = readFileSync("dist/base/index.html", "utf8"); const js = readFileSync(join("dist/base", /src="([^"]+)"/.exec(html)[1]), "utf8"); assert.doesNotMatch(js, /data-agent-secret="\[redacted\]"|createAgent|\[redacted\]/) })
