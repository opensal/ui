// The docs site: every page has a real address, its own words for search engines and a working example, and no component cuts anything off when it gets less room than the window.
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const ROOT = "dist/docs", TYPES = { "": "text/html", ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" }, ITEMS = JSON.parse(readFileSync("registry/items.json", "utf8")), PHONES = JSON.parse(readFileSync("registry/native-items.json", "utf8"))
const NO_PICTURE = new Set(["clinical-agent", "data-mock", "data-server", "data-checks", "data-clinikehr"])
/** The headers opensal.dev sends with every page, so a page that needs something they refuse fails here first. */
const HEADERS = Object.fromEntries(readFileSync(`${ROOT}/_headers`, "utf8").split(/^(?=\/)/m)[0].trim().split("\n").slice(1).map((l) => l.trim().split(/: (.*)/).slice(0, 2)))
/** The file behind an address, the way the host finds it: /docs is docs.html. */
const fileOf = (path) => [path === "/" ? "/index.html" : path, `${path}.html`].map((x) => join(ROOT, x)).find((f) => existsSync(f) && statSync(f).isFile())
const PATHS = [...readFileSync(`${ROOT}/sitemap.xml`, "utf8").matchAll(/<loc>https:\/\/opensal\.dev([^<]*)<\/loc>/g)].map((m) => m[1] || "/")
let browser, server, url
before(async () => {
  server = createServer((q, r) => { const f = fileOf(decodeURIComponent(new URL(q.url, "http://x").pathname)); r.writeHead(f ? 200 : 404, { ...HEADERS, "content-type": TYPES[f ? extname(f) : ""] ?? "application/octet-stream" }).end(readFileSync(f ?? `${ROOT}/404.html`)) }).listen(0)
  await new Promise((d) => server.once("listening", d)); url = `http://localhost:${server.address().port}`
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
})
after(async () => { await browser?.close(); server?.close() })
const open = async (path, options) => { const p = await browser.newPage({ viewport: { width: 1440, height: 1000 }, ...options }), errors = []; p.on("pageerror", (e) => errors.push(String(e))); p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()) }); p.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) }); await p.goto(url + path); return { p, errors } }
const text = (t) => t.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">")

test("every page is a real address with its own title, description, picture and facts, before any script runs", () => {
  assert.equal(PATHS.length, new Set(PATHS).size); for (const i of ITEMS) assert.ok(PATHS.includes(`/components/${i.name}`), i.name); for (const i of PHONES) assert.ok(PATHS.includes(`/react-native/${i.name}`), i.name)
  // An example can be a whole screen with a heading and links of its own, so those are left out.
  const titles = new Map(), abouts = new Map(), wrong = []
  for (const path of PATHS) {
    const f = fileOf(path); if (!f) { wrong.push(`${path} has no page`); continue }
    const whole = readFileSync(f, "utf8"), html = whole.replace(/id="(live-example|on-a-phone)"[\s\S]*?id="add-it"/, "").replace(/id="examples"[\s\S]*?id="(props|functions|where-it-is)"/, ""), get = (re) => text(re.exec(html)?.[1] ?? ""), title = get(/<title>([^<]*)<\/title>/), about = get(/<meta name="description" content="([^"]*)"/), picture = get(/<meta property="og:image" content="https:\/\/opensal\.dev([^"]*)"/), say = (ok, what) => { if (!ok) wrong.push(`${path}: ${what}`) }
    say(title.length >= 15 && title.length <= 65, `title of ${title.length}: ${title}`); say(about.length >= 70 && about.length <= 160, `description of ${about.length}: ${about}`); say(!titles.has(title), `same title as ${titles.get(title)}`); say(!abouts.has(about), `same description as ${abouts.get(about)}`); titles.set(title, path); abouts.set(about, path)
    say(get(/<link rel="canonical" href="([^"]*)"/) === `https://opensal.dev${path === "/" ? "/" : path}`, "canonical"); say(picture && existsSync(join(ROOT, picture)), `picture ${picture}`); say(get(/<meta property="og:title" content="([^"]*)"/) && /name="twitter:card" content="summary_large_image"/.test(html), "shared link")
    const facts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])); say(facts.length, "facts"); say(!/noindex/.test(html), "hidden from search")
    say((html.match(/<h1[ >]/g) ?? []).length === 1, "one main heading"); say(/<main[\s\S]{600,}<\/main>/.test(whole), "words in the page itself")
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"]*)"/g)) { if (/^https?:|^mailto:/.test(href)) continue; const [to, part] = text(href).split("#"); if (!to) { say(part === "main" || html.includes(`id="${part}"`), `links to #${part}`); continue } say(fileOf(to), `links to ${href}`) }
  }
  assert.deepEqual(wrong, []); assert.match(readFileSync(`${ROOT}/robots.txt`, "utf8"), /Sitemap: https:\/\/opensal\.dev\/sitemap\.xml/); assert.match(readFileSync(`${ROOT}/404.html`, "utf8"), /noindex/); assert.match(readFileSync(`${ROOT}/preview.html`, "utf8"), /noindex/)
})
test("every page has a Markdown version for agents, whole and with links that open, and llms.txt lists them all", () => {
  const md = (path) => `${ROOT}${path === "/" ? "/index" : path}.md`, wrong = [], index = readFileSync(`${ROOT}/llms.txt`, "utf8"), all = readFileSync(`${ROOT}/llms-full.txt`, "utf8"), opens = (href) => { const to = href.replace("https://opensal.dev", "").split("#")[0]; return existsSync(join(ROOT, to)) || !!fileOf(to || "/") }
  for (const path of PATHS) {
    if (!existsSync(md(path))) { wrong.push(`${path} has no Markdown`); continue }
    const t = readFileSync(md(path), "utf8"), html = readFileSync(fileOf(path), "utf8"), address = `https://opensal.dev${md(path).slice(ROOT.length)}`, say = (ok, what) => { if (!ok) wrong.push(`${path}: ${what}`) }, prose = t.replace(/```[\s\S]*?\n```/g, "").replace(/`[^`\n]*`/g, "")
    say(/^---\ntitle: "[^\n]+"\ndescription: "[^\n]+"\nurl: "https:\/\/opensal\.dev/.test(t), "what it is, at the top"); say((prose.match(/^# /gm) ?? []).length === 1, "one main heading"); say((t.match(/^```/gm) ?? []).length % 2 === 0, "code that never closes")
    say(!/undefined|\[object |className=|<\/?(div|span|p|b|code)\b/.test(prose), "leftovers of the page's code"); say(prose.length > 300, "too few words"); say(html.includes(`<link rel="alternate" type="text/markdown" title="This page as Markdown" href="${address.slice(19)}"`), "the page doesn't point to it"); say(index.includes(`](${address})`), "not in llms.txt")
    // Every heading a person sees on a docs page is there for an agent too.
    if (path.startsWith("/docs")) for (const [, h] of html.matchAll(/<h2 id="[^"]*"[^>]*>([^<]*)<\/h2>/g)) say(t.includes(`## ${text(h)}`), `no "${h}"`)
    for (const [, href] of prose.matchAll(/\]\((https:\/\/opensal\.dev[^)]*)\)/g)) say(opens(href), `links to ${href}`)
  }
  assert.deepEqual(wrong, []); for (const [, href] of index.matchAll(/\]\((https:\/\/opensal\.dev[^)]*)\)/g)) assert.ok(opens(href), href)
  const agents = readFileSync(`${ROOT}/docs/coding-agents.md`, "utf8"); for (const who of ["Claude Code", "Claude", "Grok Build", "VS Code", "Codex"]) assert.ok(agents.includes(`### ${who}\n`), `${who}'s setup, though its tab is closed on the page`)
  for (const i of ITEMS) assert.ok(all.includes(`Page: https://opensal.dev/components/${i.name}.md`), i.name); assert.match(readFileSync(`${ROOT}/robots.txt`, "utf8"), /llms\.txt/); assert.match(readFileSync(`${ROOT}/_redirects`, "utf8"), /^\/items\/:file \/components\/:file 301$/m)
})
test("an old address with a # still arrives, and a wrong one says so", async () => {
  const { p, errors } = await open("/#lab-results"); await p.waitForURL(`${url}/components/lab-results`); await p.goto(`${url}/#start`); await p.waitForURL(`${url}/docs`); await p.goto(`${url}/#safety`); await p.waitForURL(`${url}/docs/safety-rules`); assert.deepEqual(errors, [])
  const gone = await p.goto(`${url}/components/nothing`); assert.equal(gone.status(), 404); await p.getByRole("heading", { level: 1 }).waitFor(); await p.close()
})
test("every item has a page with a working example, its props and its rules", { timeout: 900_000 }, async () => {
  const { p, errors } = await open("/docs")
  for (const path of PATHS) {
    // The page changes in place, the way a pressed link does it.
    await p.evaluate((to) => { const a = Object.assign(document.createElement("a"), { href: to }); document.body.append(a); a.click(); a.remove() }, path)
    const name = path.split("/").pop(), heading = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(readFileSync(fileOf(path), "utf8"))[1].replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim()
    await p.waitForFunction(([to, h]) => location.pathname === to && document.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim() === h, [path, heading], { timeout: 15_000 }).catch(() => assert.fail(`${path} didn't open`))
    const words = await p.locator("#main").innerText(); assert.ok(!words.includes("\\`"), `${path} shows a stray backslash`); assert.ok(!words.includes("This example could not be shown."), path)
    if (path.startsWith("/react-native/")) { const pictures = p.getByTestId("example").locator("img:visible"); if (await pictures.count()) assert.ok(await pictures.evaluateAll(async (all) => { all.forEach((i) => { i.loading = "eager" }); await Promise.all(all.map((i) => i.decode())); return all.every((i) => i.naturalWidth === 780) }), `${path} shows its screens`) }
    else if (path.startsWith("/components/") && !NO_PICTURE.has(name)) await p.waitForFunction(() => document.querySelector('[data-testid="example"] > *')?.getBoundingClientRect().height > 0).catch(() => assert.fail(`${path} shows nothing`))
  }
  assert.deepEqual(errors, []); await p.close()
})
test("the gallery has a picture of every item, light and dark, and finds one by an everyday word", async () => {
  for (const i of ITEMS) if (existsSync(`docs/examples/${i.name}.tsx`)) for (const t of ["light", "dark"]) assert.ok(existsSync(`${ROOT}/tiles/${i.name}-${t}.webp`), `${i.name} ${t}: run npm run docs:pictures -- ${i.name}`)
  const { p, errors } = await open("/components"); await p.getByRole("searchbox").or(p.getByPlaceholder("Find a component")).first().fill("claim"); await p.locator("#main").getByRole("link", { name: /CMS-1500/ }).first().waitFor(); assert.equal(await p.locator("#main").getByRole("link", { name: /^Accordion/ }).count(), 0); assert.deepEqual(errors, []); await p.close()
})
const TIGHT = ITEMS.filter((i) => /^(blocks|charts)\//.test([i.entry].flat()[0]) || ["data-table", "date-range-picker", "lab-trend"].includes(i.name)).map((i) => i.name)
for (const [shape, face, how] of [["", "", ""], ["rounded-", "", "with small corners, "], ["", "sn-pro", "in SN Pro, "], ["", "geist", "in Geist, "], ["", "figtree", "in Figtree, "]]) test(`${how}a component answers to the room it has, not to the window`, async () => {
  const wrong = []
  const { p, errors } = await open("/preview#allergies", { viewport: { width: 1440, height: 1200 } })
  if (face) await p.evaluate((id) => { document.documentElement.dataset.typeface = id }, face)
  for (const name of TIGHT) {
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate((n) => { location.hash = `#${n}` }, shape + name); await p.waitForTimeout(150); await p.locator("main > *").first().waitFor()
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
  const { p, errors } = await open("/docs/theming"), used = (l) => l.evaluate((e) => getComputedStyle(e).fontFamily.split(",")[0].replace(/"/g, "")), loaded = () => p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, "")) })
  const title = p.getByRole("heading", { level: 1 }), sample = (name) => p.getByRole("region", { name, exact: true }).getByText("Il1 O0 5S 8B")
  assert.equal(await used(title), "Figtree"); for (const name of ["Hanken Grotesk", "SN Pro", "Geist", "Figtree"]) assert.equal(await used(sample(name)), name)
  // Four different widths prove four different typefaces, not one name that fell back.
  await loaded(); const widths = await Promise.all(["Hanken Grotesk", "SN Pro", "Geist", "Figtree"].map((n) => sample(n).evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().width * 10) }))); assert.equal(new Set(widths).size, 4)
  await p.getByRole("group", { name: "Typeface" }).getByRole("button", { name: "Geist" }).click(); assert.equal(await used(title), "Geist"); await p.reload(); assert.equal(await used(title), "Geist", "it is remembered"); await p.goto(`${url}/components/card`); assert.equal(await used(p.getByTestId("example").locator("h2, h3, p").first()), "Geist")
  await p.reload(); assert.ok(!(await loaded()).some((f) => ["SN Pro", "Hanken Grotesk"].includes(f)), "a page downloads only what it shows"); assert.deepEqual(errors, []); await p.close()
})
test("an example is pills until the shape switch says otherwise, and a fixed width keeps it", async () => {
  const { p, errors } = await open("/components/allergies"), b = p.getByTestId("example").getByRole("button", { name: "Add allergy" }), round = (l) => l.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) >= e.offsetHeight / 2)
  assert.equal(await round(b), true); await p.getByRole("group", { name: "Shape" }).getByRole("button", { name: "Rounded" }).click(); assert.equal(await round(b), false); await p.getByRole("button", { name: "Phone width" }).click(); const inside = p.frameLocator("iframe").getByRole("button", { name: "Add allergy" }); await inside.waitFor(); assert.equal(await round(inside), false)
  await p.getByRole("group", { name: "Shape" }).getByRole("button", { name: "Pill" }).click(); await p.getByRole("button", { name: "Computer width" }).click(); assert.equal(await round(b), true); assert.deepEqual(errors, []); await p.close()
})
test("dark is remembered and there before the page is drawn, and everything can be held still", async () => {
  const { p, errors } = await open("/"), dark = () => p.evaluate(() => document.documentElement.classList.contains("dark")); assert.equal(await dark(), false); await p.getByRole("button", { name: "Use dark colors" }).first().click(); await p.waitForFunction(() => document.documentElement.classList.contains("dark")); await p.goto(`${url}/docs`, { waitUntil: "commit" }); await p.waitForFunction(() => document.body); assert.equal(await dark(), true)
  await p.goto(url); await p.getByRole("button", { name: "Hold everything still" }).click(); const word = p.getByRole("img", { name: "OpenSal UI", exact: true }), shot = async () => (await word.innerHTML()).length + (await word.innerHTML()); await p.waitForTimeout(200); const one = await shot(); await p.waitForTimeout(600); assert.equal(await shot(), one, "the name at the end stops"); assert.deepEqual(errors, []); await p.close()
  const calm = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" }); await calm.goto(url); await calm.waitForTimeout(400); assert.equal(await calm.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length), 0, "nothing moves for somebody who asked for less"); assert.ok(await calm.getByRole("heading", { level: 1 }).evaluate((h) => [...h.querySelectorAll("*")].every((e) => getComputedStyle(e).opacity === "1"))); await calm.close()
})
test("the pretend agent fills in freely, asks before it sends, and is refused the acknowledgement", async () => {
  const { p, errors } = await open("/docs/agents-in-your-app"), ask = p.getByRole("alertdialog")
  await p.getByRole("button", { name: "Acknowledge the result" }).click(); await p.getByText(/^Refused\. Only a person/).waitFor(); assert.equal(await ask.count(), 0)
  await p.getByRole("button", { name: "Fill in a latex allergy" }).click(); await p.getByText(/^Filled in/).waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), "Latex")
  await p.getByRole("button", { name: "Send it to the clinic" }).click(); await ask.getByText("Sends an allergy to Latex to the clinic for review").waitFor(); await ask.getByRole("button", { name: "No" }).click(); await p.getByText("Stopped, because you said no.").waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), "Latex")
  await p.getByRole("button", { name: "Send it to the clinic" }).click(); await ask.getByRole("button", { name: "Yes" }).click(); await p.getByText("Sent, because you said yes.").waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), ""); assert.deepEqual(errors, []); await p.close()
})
test("a coding agent page: the setup is right for each agent, the real tools answer, and an item can be copied whole", async () => {
  const { p, errors } = await open("/docs/coding-agents"); await p.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: url })
  await p.getByLabel("Setup for Claude Code").getByText("claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp").waitFor()
  for (const [name, key] of [["Claude", "mcpServers"], ["Grok Build", "mcpServers"], ["VS Code", "servers"]]) { await p.getByRole("tab", { name, exact: true }).click(); const set = JSON.parse(await p.getByLabel(`Setup for ${name}`, { exact: true }).innerText()); assert.equal(set[key]["opensal-ui"].command, "npx"); assert.deepEqual(set[key]["opensal-ui"].args, ["-y", "@opensal/ui@latest", "mcp"]) }
  const said = p.getByLabel("What the agent reads"), pick = async (tool) => { await p.getByLabel("Tool", { exact: true }).click(); await p.getByRole("option", { name: tool }).click(); await p.getByRole("button", { name: "Run" }).click() }
  await p.getByRole("button", { name: "Run" }).click(); await said.getByText("`lab-results`").waitFor(); await pick("View an item"); await said.getByText("Only a person can acknowledge").first().waitFor(); await pick("Get the add command"); await said.getByText("npx @opensal/ui@latest add").first().waitFor(); await pick("Safety checklist"); await said.getByText("### Lab results").waitFor(); await pick("Choose a data connection"); await said.getByText("createClinicalHandler").waitFor(); await pick("Get a skill"); await said.getByText("tired nurse").waitFor()
  await p.goto(`${url}/components/allergies`); await p.getByRole("button", { name: "Copy for your agent" }).click(); await p.getByRole("button", { name: "Copied" }).waitFor(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), readFileSync(`${ROOT}/components/allergies.md`, "utf8"))
  // The prompt sign before a command is never copied with it.
  await p.getByLabel("Command", { exact: true }).locator("xpath=..").getByRole("button", { name: "Copy code" }).first().click(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), "npx @opensal/ui@latest add allergies"); assert.deepEqual(errors, []); await p.close()
})
test("search opens from the keyboard, knows everyday words and goes to a page", async () => {
  const { p } = await open("/"); const box = p.getByPlaceholder("Search everything"); await p.waitForFunction(() => Object.keys(document.querySelector("header") ?? {}).some((k) => k.startsWith("__reactFiber"))); await p.waitForTimeout(200); await p.keyboard.press("Control+k"); await box.fill("consent"); await p.keyboard.press("Enter"); await p.getByRole("heading", { level: 1, name: "Consent" }).waitFor(); assert.equal(new URL(p.url()).pathname, "/components/consent")
  await p.keyboard.press("Control+k"); await box.fill("appointment"); await p.getByRole("option", { name: /Booking/ }).first().waitFor(); await p.close()
})
for (const [width, height] of [[340, 700], [390, 844], [820, 1100], [1100, 800], [1440, 900]]) test(`at ${width} wide nothing scrolls sideways, and what can be pressed is big enough`, async () => {
  const touch = width < 1000, { p, errors } = await open("/", { viewport: { width, height }, hasTouch: touch, isMobile: touch, colorScheme: width === 390 ? "dark" : "light" }), wrong = []
  for (const path of ["/", "/docs", "/components", "/react-native", "/components/lab-results", "/components/cms-1500", "/components/data-table", "/components/data-clinikehr", "/components/site-footer", "/react-native/health-app", "/docs/coding-agents", "/docs/your-data", "/docs/theming", "/docs/agents-in-your-app", "/templates/full-ehr", "/releases"]) {
    await p.goto(url + path); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); const wide = await p.evaluate(() => document.scrollingElement.scrollWidth); if (wide > width) wrong.push(`${path} is ${wide} wide`)
    if (touch) wrong.push(...await p.evaluate((at) => [...document.querySelectorAll("header a, header button, nav a, [data-page-text] > a")].filter((e) => { const r = e.getBoundingClientRect(), grown = parseFloat(getComputedStyle(e, "::after").height) || 0; return e.checkVisibility() && r.width > 1 && Math.max(r.height, grown) < 40 }).map((e) => `${at}: ${e.textContent.trim() || e.getAttribute("aria-label")} is small`), path))
  }
  assert.deepEqual(wrong, []); assert.deepEqual(errors, [])
  if (touch) { await p.goto(`${url}/docs`); await p.getByRole("button", { name: "Pages" }).click(); await p.getByRole("navigation", { name: "Pages" }).getByRole("link", { name: "Booking" }).click(); await p.getByRole("heading", { level: 1, name: "Booking" }).waitFor() }
  await p.close()
})
test("before its script has run, every page already fits a phone", async () => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, isMobile: true, hasTouch: true }), p = await c.newPage(), wrong = []
  for (const path of PATHS) { await p.goto(url + path); const wide = await p.evaluate(() => document.scrollingElement.scrollWidth); if (wide > 390) wrong.push(`${path} is ${wide} wide`) }
  assert.deepEqual(wrong, []); await c.close()
})
test("the menus open from the keyboard, and Escape gives the place back", async () => {
  const { p, errors } = await open("/"), library = p.getByRole("button", { name: "Library" }); await library.focus(); await p.keyboard.press("Enter"); await p.getByRole("link", { name: /^Charts/ }).first().waitFor(); await p.keyboard.press("Escape"); await p.waitForFunction(() => document.activeElement?.textContent === "Library"); assert.equal(await library.getAttribute("aria-expanded"), "false")
  await library.click(); await p.getByRole("link", { name: /^Health apps/ }).first().click(); await p.waitForURL(/\/react-native#health-apps/); assert.deepEqual(errors, []); await p.close()
})
test("the site serves the registry for its own address, and its headers let only our own scripts run", async () => {
  const button = JSON.parse(readFileSync(`${ROOT}/r/button.json`, "utf8")); assert.ok(button.registryDependencies.every((d) => d.startsWith("https://opensal.dev/r/")), "items point at the public address"); assert.match(HEADERS["Content-Security-Policy"], /default-src 'none'; script-src 'self';/); assert.doesNotMatch(HEADERS["Content-Security-Policy"], /script-src[^;]*unsafe|https?:/)
  const page = await browser.newPage(), refused = []; page.on("console", (m) => { if (/Content Security Policy/i.test(m.text())) refused.push(m.text()) }); for (const at of ["/", "/components/lab-trend", "/components/chart-story-screen", "/components/dialog", "/docs/coding-agents", "/components/toast"]) { await page.goto(url + at); await page.getByRole("heading", { level: 1 }).first().waitFor(); await page.waitForTimeout(200) } assert.deepEqual(refused, []); await page.close()
})
test("the site is built from the library, not from parts of its own", () => {
  const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (["examples", "generated", "public"].includes(e.name) ? [] : e.isDirectory() ? files(`${d}/${e.name}`) : e.name.endsWith(".tsx") ? [`${d}/${e.name}`] : []))
  for (const f of files("docs")) assert.doesNotMatch(readFileSync(f, "utf8"), /<(button|input|select|textarea|dialog)[ >]/, `${f} draws its own control instead of using the library's`)
})
