// The docs site: every page opens, every example works, and no component cuts anything off when it gets less room than the window.
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const ROOT = "dist/docs", TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".woff2": "font/woff2" }, ITEMS = JSON.parse(readFileSync("registry/items.json", "utf8"))
const APPS = JSON.parse(readFileSync("registry/native-items.json", "utf8")).filter((i) => [i.entry].flat()[0].startsWith("apps/")).map((i) => i.name)
const NO_PICTURE = new Set(["clinical-agent", "data-mock", "data-server", "data-checks", "data-clinikehr"]), GUIDES = ["start", "coding-agents", "safety", "agents", "your-data", "phones", "theming", "accessibility"]
/** The headers opensal.dev sends with every page, so a page that needs something they refuse fails here first. */
const HEADERS = Object.fromEntries(readFileSync(`${ROOT}/_headers`, "utf8").split(/^(?=\/)/m)[0].trim().split("\n").slice(1).map((l) => l.trim().split(/: (.*)/).slice(0, 2)))
let browser, server, url
before(async () => {
  server = createServer((q, r) => { const p = join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)), f = p.endsWith("/") ? p + "index.html" : p; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { ...HEADERS, "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(0)
  await new Promise((d) => server.once("listening", d)); url = `http://localhost:${server.address().port}/`
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
})
after(async () => { await browser?.close(); server?.close() })
const open = async (route, options) => { const p = await browser.newPage({ viewport: { width: 1440, height: 1000 }, ...options }), errors = []; p.on("pageerror", (e) => errors.push(String(e))); p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()) }); p.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) }); await p.goto(`${url}#${route}`); return { p, errors } }

test("every item has a page with a working example, its props and its rules, and every link inside the site goes somewhere", async () => {
  const { p, errors } = await open(""), routes = new Set(["", ...GUIDES, ...ITEMS.map((i) => i.name), ...APPS])
  for (const route of routes) {
    // The last page can still be there for a moment, so wait for the title to change.
    await p.evaluate((r) => { const before = document.title, moved = location.hash.slice(1) !== r; window.arrived = () => (r ? document.title !== "OpenSal UI" : document.title === "OpenSal UI") && (!moved || document.title !== before || !r); location.hash = `#${r}` }, route); await p.waitForFunction(() => window.arrived()); await p.getByRole("heading", { level: 1 }).waitFor()
    assert.equal(await p.getByRole("heading", { level: 1 }).count(), 1, route); assert.ok(!(await p.locator("main").innerText()).includes("isn’t here"), route); assert.ok(!(await p.locator("main").innerText()).includes("\\`"), `${route} shows a stray backslash`)
    if (APPS.includes(route)) {
      const pictures = p.getByTestId("example").locator("img"); assert.equal(await pictures.count(), 3, route); assert.ok(await pictures.evaluateAll(async (all) => { await Promise.all(all.map((i) => i.decode())); return all.every((i) => i.naturalWidth === 780) }), `${route} shows its screens`)
      assert.ok(await p.getByRole("heading", { name: "Props" }).count(), `${route} lists its props`); await p.getByRole("tab", { name: "Code" }).click(); await p.getByText("What the screen gets around it").first().waitFor()
    }
    if (ITEMS.some((i) => i.name === route) && !NO_PICTURE.has(route)) { const shown = p.getByTestId("example"); await shown.locator(":scope > *").first().waitFor(); assert.equal(await p.getByText("This example could not be shown.").count(), 0, route); await p.waitForFunction(() => document.querySelector('[data-testid="example"] > *')?.getBoundingClientRect().height > 0).catch(() => assert.fail(`${route} shows nothing`)) }
    const links = await p.locator('main a[href^="#"]').evaluateAll((a) => a.map((x) => x.getAttribute("href").slice(1))); for (const l of links) assert.ok(routes.has(l), `${route} links to ${l}`)
  }
  assert.deepEqual(errors, []); await p.close()
})
const TIGHT = ITEMS.filter((i) => /^(blocks|charts)\//.test([i.entry].flat()[0]) || ["data-table", "date-range-picker", "lab-trend"].includes(i.name)).map((i) => i.name)
for (const [shape, face, how] of [["", "", ""], ["rounded-", "", "with small corners, "], ["", "sn-pro", "in SN Pro, "], ["", "geist", "in Geist, "], ["", "figtree", "in Figtree, "]]) test(`${how}a component answers to the room it has, not to the window`, async () => {
  const wrong = []
  const { p, errors } = await open("only-allergies", { viewport: { width: 1440, height: 1200 } })
  if (face) await p.evaluate((id) => { document.documentElement.dataset.typeface = id }, face)
  for (const name of TIGHT) {
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate((n) => { location.hash = `#only-${n}` }, shape + name); await p.waitForTimeout(150); await p.locator("main > *").first().waitFor()
    for (const width of [340, 480, 620, 760, 900, 1040, 1180]) {
      const cut = await p.evaluate(async (w) => {
        const main = document.querySelector("main"); main.style.width = `${w + 32}px`; await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
        const root = main.firstElementChild, edge = root.getBoundingClientRect().right + 1, scrolls = (e) => { for (let x = e.parentElement; x && x !== root.parentElement; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowX)) return true; return false }
        // Something past the edge is cut off, and so are words that run into the next cell.
        const out = [...root.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.right > edge && s.visibility !== "hidden" && s.position !== "absolute" && !e.closest("svg svg") && !scrolls(e) })
        const over = [...root.querySelectorAll("td, th, button, [data-slot=status], [data-slot=tag]")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== "ellipsis" && !scrolls(e) && e.clientWidth > 1)
        const spill = [...root.querySelectorAll("td, th")].filter((c) => c.checkVisibility() && !scrolls(c) && [...c.querySelectorAll("*")].some((e) => e.checkVisibility() && getComputedStyle(e).position !== "absolute" && e.getBoundingClientRect().right > c.getBoundingClientRect().right + 1))
        return [...out, ...over, ...spill].slice(0, 3).map((e) => `${e.tagName} ${e.textContent.trim().slice(0, 40)}`)
      }, width)
      if (cut.length) wrong.push(`${name} at ${width}: ${cut.join(" | ")}`)
    }
  }
  assert.deepEqual(wrong, []); assert.deepEqual(errors, []); await p.close()
})
test("the site is in Figtree, one switch changes all of it, and only the typefaces in use are downloaded", async () => {
  const { p, errors } = await open("theming"), used = (l) => l.evaluate((e) => getComputedStyle(e).fontFamily.split(",")[0].replace(/"/g, "")), loaded = () => p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, "")).sort() })
  const title = p.getByRole("heading", { level: 1 }), sample = (name) => p.getByRole("region", { name, exact: true }).getByText("Il1 O0 5S 8B")
  assert.equal(await used(title), "Figtree"); for (const name of ["Hanken Grotesk", "SN Pro", "Geist", "Figtree"]) assert.equal(await used(sample(name)), name)
  // Four different widths prove four different typefaces, not one name that fell back.
  await loaded(); const widths = await Promise.all(["Hanken Grotesk", "SN Pro", "Geist", "Figtree"].map((n) => sample(n).evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().width * 10) }))); assert.equal(new Set(widths).size, 4)
  await p.getByRole("group", { name: "Typeface" }).getByRole("button", { name: "Geist" }).click(); assert.equal(await used(title), "Geist"); await p.reload(); assert.equal(await used(title), "Geist", "it is remembered"); await p.evaluate(() => { location.hash = "#card" }); await p.getByRole("heading", { level: 1, name: "Card" }).waitFor(); assert.equal(await used(p.getByTestId("example").locator("h2, h3, p").first()), "Geist")
  await p.reload(); assert.ok(!(await loaded()).some((f) => ["SN Pro", "Hanken Grotesk"].includes(f)), "a page downloads only what it shows"); assert.deepEqual(errors, []); await p.close()
})
test("an example is pills until the shape switch says otherwise, and a fixed width keeps it", async () => {
  const { p, errors } = await open("allergies"), b = p.getByTestId("example").getByRole("button", { name: "Add allergy" }), round = (l) => l.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) >= e.offsetHeight / 2)
  assert.equal(await round(b), true); await p.getByRole("group", { name: "Shape" }).getByRole("button", { name: "Rounded" }).click(); assert.equal(await round(b), false); await p.getByRole("button", { name: "Phone", exact: true }).click(); const inside = p.frameLocator("iframe").getByRole("button", { name: "Add allergy" }); await inside.waitFor(); assert.equal(await round(inside), false)
  await p.getByRole("group", { name: "Shape" }).getByRole("button", { name: "Pill" }).click(); await p.getByRole("button", { name: "Full", exact: true }).click(); assert.equal(await round(b), true); await p.evaluate(() => { location.hash = "#card" }); await p.getByRole("heading", { level: 1, name: "Card" }).waitFor(); assert.deepEqual(errors, []); await p.close()
})
test("the pretend agent fills in freely, asks before it sends, and is refused the acknowledgement", async () => {
  const { p, errors } = await open(""), ask = p.getByRole("alertdialog")
  await p.getByRole("button", { name: "Acknowledge the result" }).click(); await p.getByText(/^Refused\. Only a person/).waitFor(); assert.equal(await ask.count(), 0)
  await p.getByRole("button", { name: "Fill in a latex allergy" }).click(); await p.getByText(/^Filled in/).waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), "Latex")
  await p.getByRole("button", { name: "Send it to the clinic" }).click(); await ask.getByText("Sends an allergy to Latex to the clinic for review").waitFor(); await ask.getByRole("button", { name: "No" }).click(); await p.getByText("Stopped, because you said no.").waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), "Latex")
  await p.getByRole("button", { name: "Send it to the clinic" }).click(); await ask.getByRole("button", { name: "Yes" }).click(); await p.getByText("Sent, because you said yes.").waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), ""); assert.deepEqual(errors, []); await p.close()
})
test("a coding agent page: the setup is right for each agent, the real tools answer, and an item can be copied whole", async () => {
  const { p, errors } = await open("coding-agents", { permissions: undefined }); await p.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: url })
  await p.getByLabel("Setup for Claude Code").getByText("claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp").waitFor()
  for (const [name, key] of [["Claude", "mcpServers"], ["Cursor", "mcpServers"], ["VS Code", "servers"]]) { await p.getByRole("tab", { name, exact: true }).click(); const set = JSON.parse(await p.getByLabel(`Setup for ${name}`, { exact: true }).innerText()); assert.equal(set[key]["opensal-ui"].command, "npx"); assert.deepEqual(set[key]["opensal-ui"].args, ["-y", "@opensal/ui@latest", "mcp"]) }
  const said = p.getByLabel("What the agent reads"), pick = async (tool) => { await p.getByLabel("Tool", { exact: true }).click(); await p.getByRole("option", { name: tool }).click(); await p.getByRole("button", { name: "Run" }).click() }
  await p.getByRole("button", { name: "Run" }).click(); await said.getByText("`lab-results`").waitFor(); await pick("View an item"); await said.getByText("Only a person can acknowledge").waitFor(); await pick("Get the add command"); await said.getByText("npx @opensal/ui@latest add").first().waitFor(); await pick("Safety checklist"); await said.getByText("### Lab results").waitFor(); await pick("Choose a data connection"); await said.getByText("createClinicalHandler").waitFor(); await pick("Get a skill"); await said.getByText("tired nurse").waitFor()
  for (const href of await p.locator('main a:not([href^="#"]):not([href^="http"])').evaluateAll((a) => a.map((x) => x.getAttribute("href")))) assert.equal((await p.request.get(url + href)).status(), 200, href)
  await p.evaluate(() => { location.hash = "#allergies" }); await p.getByRole("button", { name: "Copy for your agent" }).click(); await p.getByRole("button", { name: "Copied" }).waitFor(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), readFileSync("docs/public/items/allergies.md", "utf8")); assert.deepEqual(errors, []); await p.close()
})
test("search opens from the keyboard and goes to a page", async () => { const { p } = await open(""); await p.getByRole("heading", { level: 1 }).waitFor(); await p.keyboard.press("Control+k"); await p.getByPlaceholder("Search the docs").fill("consent"); await p.keyboard.press("Enter"); await p.getByRole("heading", { level: 1, name: "Consent" }).waitFor(); await p.close() })
test("on a phone nothing scrolls sideways, and the menu opens every page", async () => {
  const { p } = await open("", { viewport: { width: 390, height: 844 } })
  for (const route of ["", ...GUIDES, "lab-results", "button", "data-clinikehr", "vitals-trend"]) { await p.evaluate((r) => { location.hash = `#${r}` }, route); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => document.scrollingElement.scrollWidth), 390, route) }
  await p.getByRole("button", { name: "Pages" }).click(); await p.getByRole("navigation", { name: "Pages" }).getByRole("link", { name: "Booking" }).click(); await p.getByRole("heading", { level: 1, name: "Booking" }).waitFor(); await p.close()
})
test("the site serves the registry for its own address, and its headers let only our own scripts run", async () => {
  const button = JSON.parse(readFileSync(`${ROOT}/r/button.json`, "utf8")); assert.ok(button.registryDependencies.every((d) => d.startsWith("https://opensal.dev/r/")), "items point at the public address"); assert.match(HEADERS["Content-Security-Policy"], /default-src 'none'; script-src 'self';/); assert.doesNotMatch(HEADERS["Content-Security-Policy"], /script-src[^;]*unsafe|https?:/)
  const page = await browser.newPage(), refused = []; page.on("console", (m) => { if (/Content Security Policy/i.test(m.text())) refused.push(m.text()) }); for (const at of ["", "#lab-trend", "#chart-story-screen", "#dialog", "#coding-agents", "#toast"]) { await page.goto(url + at); await page.reload(); await page.getByRole("heading", { level: 1 }).first().waitFor() } assert.deepEqual(refused, []); await page.close()
})
