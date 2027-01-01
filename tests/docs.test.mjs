// The docs site: every page has a real address, its own words for search engines and a working example, and no component cuts anything off when it gets less room than the window.
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const ROOT = "dist/docs", TYPES = { "": "text/html", ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" }, ITEMS = JSON.parse(readFileSync("registry/items.json", "utf8")), PHONES = JSON.parse(readFileSync("registry/native-items.json", "utf8"))
const NO_PICTURE = new Set(["clinical-agent", "data-mock", "data-server", "data-checks", "data-clinikapi", "data-fhir", "smart-auth"])
/** The headers opensal.dev sends with every page, so a page that needs something they refuse fails here first. */
const HEADERS = Object.fromEntries(readFileSync(`${ROOT}/_headers`, "utf8").split(/^(?=\/)/m)[0].trim().split("\n").slice(1).map((l) => l.trim().split(/: (.*)/).slice(0, 2)))
/** The file behind an address, the way the host finds it: /docs is docs.html. */
const fileOf = (path) => [path === "/" ? "/index.html" : path, `${path}.html`].map((x) => join(ROOT, x)).find((f) => existsSync(f) && statSync(f).isFile())
/** The coding tools with a page of their own. */
const TOOLS = readdirSync(`${ROOT}/docs/mcp`).filter((f) => f.endsWith(".html") && f !== "skills.html").map((f) => f.slice(0, -5))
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
    const whole = readFileSync(f, "utf8"), html = whole.replace(/id="(live-example|on-a-phone)"[\s\S]*?id="add-it"/, "").replace(/id="examples"[\s\S]*?id="(props|functions|where-it-is)"/, ""), get = (re) => text(re.exec(html)?.[1] ?? ""), title = get(/<title>([^<]*)<\/title>/), about = get(/<meta name="description" content="([^"]*)"/), picture = get(/<meta property="og:image" content="https:\/\/opensal\.dev([^"?]*)\?v=[0-9a-f]{8}"/), say = (ok, what) => { if (!ok) wrong.push(`${path}: ${what}`) }
    say(title.length >= 15 && title.length <= 65, `title of ${title.length}: ${title}`); say(about.length >= 70 && about.length <= 160, `description of ${about.length}: ${about}`); say(!titles.has(title), `same title as ${titles.get(title)}`); say(!abouts.has(about), `same description as ${abouts.get(about)}`); titles.set(title, path); abouts.set(about, path)
    say(get(/<link rel="canonical" href="([^"]*)"/) === `https://opensal.dev${path === "/" ? "/" : path}`, "canonical"); say(picture && existsSync(join(ROOT, picture)), `picture ${picture}`); say(get(/<meta property="og:title" content="([^"]*)"/) && /name="twitter:card" content="summary_large_image"/.test(html), "shared link")
    const tag = (name) => get(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`)); for (const [name, want] of Object.entries({ "og:type": path === "/" || !tag("article:section") ? "website" : "article", "og:site_name": "OpenSal UI", "og:locale": "en_US", "og:url": `https://opensal.dev${path}`, "og:title": path === "/" ? title : title.replace(/ \| OpenSal UI$/, ""), "og:description": about, "og:image:type": "image/jpeg", "og:image:width": "1200", "og:image:height": "630", "twitter:title": tag("og:title"), "twitter:description": about, "twitter:image": tag("og:image"), "twitter:image:alt": tag("og:image:alt") })) { say(tag(name) === want, `${name} is ${tag(name)}`); say(html.split(`="${name}"`).length === 2, `${name} once`) }
    say(tag("og:image:alt").length > 30 && !/undefined/.test(tag("og:image:alt")), "words for the picture"); if (picture) { const file = readFileSync(join(ROOT, picture)); say(file.length < 300_000, "the picture is too heavy for some apps"); say(file[0] === 0xff && file[1] === 0xd8, "a JPEG") }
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
  for (const t of TOOLS) { const own = readFileSync(`${ROOT}/docs/mcp/${t}.md`, "utf8"); assert.match(own, /@opensal\/ui@latest|mcp\.opensal\.dev/, `${t} has its setup`); assert.ok(index.includes(`/docs/mcp/${t}.md)`), t) }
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
  const { p, errors } = await open("/docs/build/ai-agents"), ask = p.getByRole("alertdialog")
  await p.getByRole("button", { name: "Acknowledge the result" }).click(); await p.getByText(/^Refused\. Only a person/).waitFor(); assert.equal(await ask.count(), 0)
  await p.getByRole("button", { name: "Fill in a latex allergy" }).click(); await p.getByText(/^Filled in/).waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), "Latex")
  await p.getByRole("button", { name: "Send it to the clinic" }).click(); await ask.getByText("Sends an allergy to Latex to the clinic for review").waitFor(); await ask.getByRole("button", { name: "No" }).click(); await p.getByText("Stopped, because you said no.").waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), "Latex")
  await p.getByRole("button", { name: "Send it to the clinic" }).click(); await ask.getByRole("button", { name: "Yes" }).click(); await p.getByText("Sent, because you said yes.").waitFor(); assert.equal(await p.getByLabel("Allergic to").inputValue(), ""); assert.deepEqual(errors, []); await p.close()
})
test("a coding agent page: the setup is right for each agent, the real tools answer, and an item can be copied whole", async () => {
  const { p, errors } = await open("/docs/mcp/claude-code"); await p.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: url })
  await p.getByLabel("Setup for Claude Code").getByText("claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp").waitFor(); assert.equal(TOOLS.length, 19)
  for (const [id, name, key] of [["claude", "Claude", "mcpServers"], ["cursor", "Cursor", "mcpServers"], ["vscode", "VS Code", "servers"], ["windsurf", "Windsurf", "mcpServers"], ["kiro", "Kiro", "mcpServers"], ["gemini-cli", "Gemini CLI", "mcpServers"], ["zed", "Zed", "context_servers"], ["jetbrains", "JetBrains", "mcpServers"], ["antigravity", "Antigravity", "mcpServers"]]) { await p.goto(`${url}/docs/mcp/${id}`); const set = JSON.parse(await p.getByLabel(`Setup for ${name}`, { exact: true }).innerText()); assert.equal(set[key]["opensal-ui"].command, "npx"); assert.deepEqual(set[key]["opensal-ui"].args, ["-y", "@opensal/ui@latest", "mcp"]) }
  for (const [id, name] of [["v0", "v0"], ["lovable", "Lovable"], ["replit", "Replit"], ["bolt", "Bolt"], ["base44", "Base44"]]) { await p.goto(`${url}/docs/mcp/${id}`); assert.equal((await p.getByLabel(`Setup for ${name}`, { exact: true }).innerText()).trim(), "https://mcp.opensal.dev") }
  await p.goto(`${url}/docs/mcp`)
  const said = p.getByLabel("What the agent reads"), pick = async (tool) => { await p.getByLabel("Tool", { exact: true }).click(); await p.getByRole("option", { name: tool }).click(); await p.getByRole("button", { name: "Run" }).click() }
  await p.getByRole("button", { name: "Run" }).click(); await said.getByText("`lab-results`").waitFor(); await pick("View an item"); await said.getByText("Only a person can acknowledge").first().waitFor(); await pick("Get the add command"); await said.getByText("npx @opensal/ui@latest add").first().waitFor(); await pick("Safety checklist"); await said.getByText("### Lab results").waitFor(); await pick("Choose a data connection"); await said.getByText("createClinicalHandler").waitFor(); await pick("Get a skill"); await said.getByText("tired nurse").waitFor()
  await p.goto(`${url}/components/allergies`); await p.getByRole("button", { name: "Copy for your agent" }).click(); await p.getByRole("button", { name: "Copied" }).waitFor(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), readFileSync(`${ROOT}/components/allergies.md`, "utf8"))
  // The prompt sign before a command is never copied with it.
  await p.getByLabel("Command", { exact: true }).locator("xpath=..").getByRole("button", { name: "Copy code" }).first().click(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), "npx @opensal/ui@latest add allergies"); assert.deepEqual(errors, []); await p.close()
})
test("the list of pages folds, opens where you are, and an old address is sent on", async () => {
  const { p, errors } = await open("/docs/mcp/kiro"), nav = p.getByRole("navigation", { name: "Pages" }), part = (name) => nav.getByRole("button", { name, exact: true })
  assert.equal(await part("MCP server").getAttribute("aria-expanded"), "true"); assert.equal(await part("Build").getAttribute("aria-expanded"), "false"); assert.equal(await nav.getByRole("link", { name: "Patient chart", exact: true }).count(), 0)
  await part("Build").focus(); await p.keyboard.press("Enter"); await nav.getByRole("link", { name: "Patient chart", exact: true }).click(); await p.getByRole("heading", { level: 1, name: "Patient chart" }).waitFor(); assert.equal(await nav.locator('[aria-current="page"]').innerText(), "Patient chart")
  await p.goto(`${url}/components/teeth`); assert.equal(await part("Specialties").getAttribute("aria-expanded"), "true"); assert.equal(await nav.locator('[aria-current="page"]').innerText(), "Tooth chart"); assert.deepEqual(errors, []); await p.close()
  const moves = [...readFileSync(`${ROOT}/_redirects`, "utf8").matchAll(/^(\/docs\/\S+|\/components\/data-\S+) (\S+) 301$/gm)]; assert.ok(moves.length >= 12); for (const [, from, to] of moves) { assert.ok(!fileOf(from), `${from} still has a page`); assert.ok(fileOf(to), to) }
})
test("search opens from the keyboard, knows everyday words and goes to a page", async () => {
  const { p } = await open("/"); const box = p.getByPlaceholder("Search everything"); await p.waitForFunction(() => Object.keys(document.querySelector("header") ?? {}).some((k) => k.startsWith("__reactFiber"))); await p.waitForTimeout(200); await p.keyboard.press("Control+k"); await box.fill("consent"); await p.keyboard.press("Enter"); await p.getByRole("heading", { level: 1, name: "Consent" }).waitFor(); assert.equal(new URL(p.url()).pathname, "/components/consent")
  await p.keyboard.press("Control+k"); await box.fill("appointment"); await p.getByRole("option", { name: /Booking/ }).first().waitFor(); await p.close()
})
for (const [width, height] of [[340, 700], [390, 844], [820, 1100], [1100, 800], [1440, 900]]) test(`at ${width} wide nothing scrolls sideways, and what can be pressed is big enough`, async () => {
  const touch = width < 1000, { p, errors } = await open("/", { viewport: { width, height }, hasTouch: touch, isMobile: touch, colorScheme: width === 390 ? "dark" : "light" }), wrong = []
  for (const path of ["/", "/docs", "/components", "/react-native", "/components/lab-results", "/components/cms-1500", "/components/data-table", "/components/data-clinikapi", "/components/site-footer", "/react-native/health-app", "/docs/installation/vite", "/docs/mcp", "/docs/mcp/claude-code", "/docs/build/cms-1500-claims", "/docs/data", "/docs/data/clinikapi", "/docs/theming", "/docs/build/ai-agents", "/templates/full-ehr", "/releases"]) {
    await p.goto(url + path); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); const wide = await p.evaluate(() => document.scrollingElement.scrollWidth); if (wide > width) wrong.push(`${path} is ${wide} wide`)
    if (touch) wrong.push(...await p.evaluate((at) => [...document.querySelectorAll("header a, header button, nav a, [data-page-text] > a")].filter((e) => { const r = e.getBoundingClientRect(), grown = parseFloat(getComputedStyle(e, "::after").height) || 0; return e.checkVisibility() && r.width > 1 && Math.max(r.height, grown) < 40 }).map((e) => `${at}: ${e.textContent.trim() || e.getAttribute("aria-label")} is small`), path))
  }
  assert.deepEqual(wrong, []); assert.deepEqual(errors, [])
  if (touch) { await p.goto(`${url}/docs`); await p.getByRole("button", { name: "Pages" }).click(); await p.getByRole("navigation", { name: "Pages" }).getByRole("button", { name: "Clinical components" }).click(); await p.getByRole("navigation", { name: "Pages" }).getByRole("link", { name: "Booking" }).click(); await p.getByRole("heading", { level: 1, name: "Booking" }).waitFor() }
  await p.close()
})
test("one choice of package manager changes every command on the site, and is there on the next visit", async () => {
  const { p } = await open("/docs/installation"), tab = (n) => p.getByRole("tablist", { name: "Set up" }).getByRole("tab", { name: n, exact: true }), box = p.locator("pre[aria-label='Add items']"); await p.waitForFunction(() => Object.keys(document.querySelector("header") ?? {}).some((k) => k.startsWith("__reactFiber")))
  assert.equal(await tab("npm").getAttribute("aria-selected"), "true"); assert.match(await box.textContent(), /npx @opensal/); await tab("pnpm").click(); assert.match(await box.textContent(), /pnpm dlx @opensal\/ui@latest add/); assert.ok(await p.getByText("pnpm dlx @opensal/ui@latest status", { exact: true }).count(), "in a sentence too")
  await p.goto(new URL("/docs/installation/vite", p.url()).href); await p.getByText("pnpm add tailwindcss @tailwindcss/vite").waitFor(); await p.goto(new URL("/", p.url()).href); const menu = p.getByRole("button", { name: "Package manager: pnpm" }); await menu.waitFor(); await menu.click(); await p.getByRole("menuitem", { name: "bun" }).click(); await p.getByText("bunx @opensal/ui@latest create").waitFor()
  await p.goto(new URL("/docs/build/full-ehr-app", p.url()).href); await p.getByText("bun run dev").waitFor(); await p.close()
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
  const button = JSON.parse(readFileSync(`${ROOT}/r/button.json`, "utf8")); assert.ok(button.registryDependencies.every((d) => d.startsWith("https://opensal.dev/r/")), "items point at the public address"); assert.match(HEADERS["Content-Security-Policy"], /default-src 'none'; script-src 'self';/); assert.doesNotMatch(HEADERS["Content-Security-Policy"], /script-src[^;]*(unsafe|https?:)/)
  // Two addresses outside, only to send analytics to after somebody accepts (tests/visits.test.mjs). Nothing else is asked, and nothing is loaded from there.
  assert.deepEqual(HEADERS["Content-Security-Policy"].match(/https?:[^\s;]+/g), ["https://eu.i.posthog.com", "https://eu-assets.i.posthog.com"]); assert.match(HEADERS["Content-Security-Policy"], /connect-src 'self' https:\/\/eu\.i\.posthog\.com https:\/\/eu-assets\.i\.posthog\.com;/)
  const page = await browser.newPage(), refused = []; page.on("console", (m) => { if (/Content Security Policy/i.test(m.text())) refused.push(m.text()) }); for (const at of ["/", "/components/lab-trend", "/components/chart-story-screen", "/components/dialog", "/docs/mcp", "/components/toast"]) { await page.goto(url + at); await page.getByRole("heading", { level: 1 }).first().waitFor(); await page.waitForTimeout(200) } assert.deepEqual(refused, []); await page.close()
})
test("the site is built from the library, not from parts of its own", () => {
  const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (["examples", "generated", "public"].includes(e.name) ? [] : e.isDirectory() ? files(`${d}/${e.name}`) : e.name.endsWith(".tsx") ? [`${d}/${e.name}`] : []))
  for (const f of files("docs")) assert.doesNotMatch(readFileSync(f, "utf8"), /<(button|input|select|textarea|dialog)[ >]/, `${f} draws its own control instead of using the library's`)
})

test("every coding tool has its own logo, on the home page, in the list and on its page, and none is stretched or lost in the dark", async () => {
  const { p, errors } = await open("/docs/mcp"); for (const id of TOOLS) assert.ok(existsSync(`docs/public/logos/${id}.svg`), id)
  for (const path of ["/docs/mcp", "/"]) for (const dark of [false, true]) {
    await p.goto(url + path); await p.evaluate((d) => { document.documentElement.classList.toggle("dark", d); document.querySelectorAll("img[src*='/logos/']").forEach((i) => { i.loading = "eager" }) }, dark); await p.waitForFunction(() => [...document.querySelectorAll("img[src*='/logos/']")].every((i) => i.complete))
    const seen = await p.evaluate(() => [...document.querySelectorAll("main a img[src*='/logos/'], main li img[src*='/logos/']")].map((i) => { const r = i.getBoundingClientRect(); return { id: /logos\/([^.]+)/.exec(i.src)[1], ok: i.naturalWidth > 0 && Math.abs(r.width - r.height) < 1, turned: getComputedStyle(i).filter !== "none", one: null } }))
    for (const id of TOOLS) assert.ok(seen.some((s) => s.id === id && s.ok), `${id} on ${path}`)
    // A logo drawn in one dark color has to turn light on a dark page.
    if (dark) for (const s of seen) { const file = readFileSync(`docs/public/logos/${s.id}.svg`, "utf8"); assert.equal(s.turned, !/fill="#(?!000)|url\(|stop-color/.test(file), `${s.id} in the dark`) }
  }
  assert.deepEqual(errors, []); await p.close()
})
test("an example alone in its window keeps its own size at every width: nothing is stretched, pulled apart, cut off or too wide", { timeout: 600_000 }, async () => {
  const { p, errors } = await open("/preview#status", { viewport: { width: 390, height: 844 } }), wrong = []
  for (const { name } of ITEMS.filter((i) => existsSync(`docs/examples/${i.name}.tsx`))) {
    await p.evaluate((n) => { location.hash = `#${n}` }, name); await p.waitForTimeout(120); await p.locator("main > *").first().waitFor()
    for (const width of [320, 390, 600, 820, 1024, 1440]) {
      await p.setViewportSize({ width, height: 900 }); await p.evaluate(() => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))))
      wrong.push(...(await p.evaluate(() => {
        const out = [], root = document.querySelector("main > *"); if (document.scrollingElement.scrollWidth > innerWidth) out.push(`the page is ${document.scrollingElement.scrollWidth} wide`)
        for (const e of root.querySelectorAll("[data-slot=status], [data-slot=tag]")) { if (!e.checkVisibility()) continue; const r = e.getBoundingClientRect(), box = e.parentElement.getBoundingClientRect(); if (r.height > 30) out.push(`"${e.textContent}" is ${Math.round(r.height)} high`); if (r.right > box.right + 1 || r.left < box.left - 1) out.push(`"${e.textContent}" is outside its box`) }
        return out
      })).map((w) => `${name} at ${width}: ${w}`))
    }
  }
  assert.deepEqual(wrong, [])
  // Seven statuses on a phone are rows close together, in the middle. Long words go on to a second line, whole.
  await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { location.hash = "#status" }); await p.waitForTimeout(200)
  const all = p.locator("[data-slot=status]"), tops = [...new Set(await all.evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top))))]; assert.equal(await all.count(), 7); for (let i = 1; i < tops.length; i++) assert.ok(tops[i] - tops[i - 1] <= 40, tops.join(" "))
  const long = await all.nth(4).evaluate((e) => { e.lastChild.textContent = "Waiting for the clinician who ordered it to read and accept it"; const r = e.getBoundingClientRect(), t = e.lastChild.getBoundingClientRect(); return { inside: r.right <= innerWidth && t.bottom <= r.bottom && t.right <= r.right, lines: Math.round(t.height / 18) } }); assert.deepEqual(long, { inside: true, lines: 2 })
  assert.deepEqual(errors, []); await p.close()
})
test("Colors: every pair can be read in every theme, the numbers follow the theme, and a press copies the class", async () => {
  const { p, errors } = await open("/docs/colors"); await p.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: url })
  const low = () => p.evaluate(() => [...document.querySelectorAll("main [role=group] button")].map((b) => /^Copy (\S+), (\w+)$/.exec(b.getAttribute("aria-label") ?? "") && [b.getAttribute("aria-label"), parseFloat(/, ([\d.]+) to 1/.exec(b.textContent)?.[1] ?? "21")]).filter((x) => x && x[1] < 4.5)), first = p.getByRole("button", { name: "Copy bg-primary, light" }), themes = p.getByRole("group", { name: "See them in" }).getByRole("button")
  assert.equal(await themes.count(), 7); const mains = new Set()
  for (let i = 0; i < 7; i++) { await themes.nth(i).click(); assert.equal(await themes.nth(i).getAttribute("aria-pressed"), "true"); mains.add(await first.locator("span").first().evaluate((e) => getComputedStyle(e).backgroundColor)); assert.deepEqual(await low(), []) }
  assert.equal(mains.size, 7); await first.click(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), "bg-primary"); assert.deepEqual(errors, []); await p.close()
})
test("the design pages work: one card in two modes, a list that arrives or doesn't, and a component made from parts", async () => {
  const { p, errors } = await open("/docs/dark-mode"), card = p.getByRole("region", { name: "One card, two modes" }); const ground = () => card.getByText("Potassium, 7:40 AM").locator("..").evaluate((e) => getComputedStyle(e).backgroundColor)
  assert.equal(await ground(), "rgb(33, 33, 33)"); await card.getByRole("button", { name: "Light" }).click(); await p.waitForTimeout(400); assert.equal(await ground(), "rgb(255, 255, 255)")
  await p.goto(`${url}/docs/animation`); const list = p.getByRole("region", { name: "A list arriving" }), row = list.getByRole("listitem").last(), opacity = () => row.evaluate((e) => Number(getComputedStyle(e).opacity)); await list.getByRole("button", { name: "Play it again" }).click(); assert.ok((await opacity()) < 1); await p.waitForTimeout(900); assert.equal(await opacity(), 1)
  await list.getByRole("switch").click(); await list.getByRole("button", { name: "Play it again" }).click(); assert.equal(await opacity(), 1)
  await p.goto(`${url}/docs/composition`); const mine = p.getByRole("region", { name: "A refill request" }); await mine.getByRole("button", { name: "Approve and send" }).click(); await mine.getByText("Sent", { exact: true }).waitFor(); assert.equal(await mine.getByRole("button", { name: "Approve and send" }).count(), 0); assert.deepEqual(errors, []); await p.close()
})
test("a picture in the gallery is the same size on a phone, a tablet and a computer, in the middle of its tile", async () => {
  const { p, errors } = await open("/components"), sizes = {}
  for (const width of [320, 390, 600, 680, 820, 1100, 1440]) {
    await p.setViewportSize({ width, height: 900 }); await p.waitForTimeout(60)
    sizes[width] = await p.evaluate(() => { const all = [...document.querySelectorAll("main img[src*='/tiles/']")].filter((i) => i.checkVisibility()).map((i) => { const r = i.getBoundingClientRect(), t = i.parentElement.getBoundingClientRect(); return [Math.round(r.width), Math.abs(r.left + r.width / 2 - t.left - t.width / 2), Math.abs(r.top + r.height / 2 - t.top - t.height / 2)] }); return { count: all.length, least: Math.min(...all.map((a) => a[0])), most: Math.max(...all.map((a) => a[0])), off: Math.max(...all.flatMap((a) => a.slice(1))) } })
  }
  for (const [width, s] of Object.entries(sizes)) assert.ok(s.count > 100 && s.least >= 180 && s.most <= 252 && s.off <= 1, `${width}: ${JSON.stringify(s)}`); assert.deepEqual(errors, []); await p.close()
})

test("Design system: the numbers on the page are the numbers in the components", async () => {
  const { p, errors } = await open("/docs/design-system"), read = (sel) => p.locator(sel)
  const type = await read("main li").evaluateAll((l) => l.map((li) => { const m = /^(\d+) \/ (\d+)/.exec(li.querySelector("b")?.textContent ?? ""); if (!m) return null; const s = getComputedStyle(li.firstElementChild); return [m[1], m[2], s.fontSize, s.lineHeight] }).filter(Boolean)); assert.equal(type.length, 9); for (const [size, leading, real, line] of type) assert.deepEqual([real, line], [`${size}px`, `${leading}px`])
  const shapes = await read("main li").evaluateAll((l) => l.map((li) => { const m = /, (\d+) px/.exec(li.textContent), box = li.querySelector(":scope > span[aria-hidden]"); return m && box?.className.includes("h-20") ? [Number(m[1]), parseFloat(getComputedStyle(box).borderTopLeftRadius)] : null }).filter(Boolean)); assert.equal(shapes.length, 6); for (const [said, real] of shapes) assert.equal(said, real)
  const said = Object.fromEntries(await Promise.all(["Status", "Small button", "Button", "Field", "Large button"].map(async (n) => [n, await p.locator("dl > div").evaluateAll((l, n) => Number(/(\d+) px/.exec(l.find((d) => d.querySelector("dt").textContent === n).querySelector("dd").textContent)[1]), n)])))
  await p.setViewportSize({ width: 1440, height: 900 }); await p.goto(`${url}/preview#status`); const high = (l) => l.first().evaluate((e) => e.getBoundingClientRect().height); await p.locator("[data-slot=status]").first().waitFor(); assert.equal(await high(p.locator("[data-slot=status]")), said.Status)
  await p.goto(`${url}/preview#button`); await p.getByRole("button", { name: "Save note" }).waitFor(); assert.equal(await high(p.getByRole("button", { name: "Save note" })), said.Button); const css = readFileSync("registry/web/ui/button.tsx", "utf8"); assert.equal(Number(/sm: "h-([\d.]+)/.exec(css)[1]) * 4, said["Small button"]); assert.equal(Number(/lg: "h-([\d.]+)/.exec(css)[1]) * 4, said["Large button"])
  await p.goto(`${url}/preview#field`); await p.getByRole("textbox").first().waitFor(); assert.equal(await high(p.getByRole("textbox")), said.Field); assert.deepEqual(errors, []); await p.close()
})
test("the logo gets smaller on a phone and a tablet, in the bar and in the drawing of the server", async () => {
  const { p, errors } = await open("/docs/mcp"), size = async (path, width) => { await p.setViewportSize({ width, height: 900 }); await p.goto(url + path); await p.waitForTimeout(250); return p.evaluate(() => ({ bar: Math.round([...document.querySelectorAll("a[href='/'] svg")].find((s) => s.checkVisibility()).getBoundingClientRect().height), tile: Math.round(document.querySelector("[role=img][aria-label^='OpenSal UI reaches'] > div.bg-blue-surface")?.getBoundingClientRect().height ?? 0) })) }
  const phone = await size("/docs/mcp", 390), tablet = await size("/docs/mcp", 820), computer = await size("/docs/mcp", 1440); assert.deepEqual([phone.bar, tablet.bar, computer.bar], [22, 22, 28]); assert.deepEqual([phone.tile, tablet.tile, computer.tile], [84, 104, 104]); assert.equal((await size("/", 390)).bar, 22); assert.equal((await size("/", 1440)).tile, 132)
  assert.deepEqual(errors, []); await p.close()
})

test("a clinical status is small on a phone and a tablet, full size on a computer, and one word is never cut in two", async () => {
  const { p, errors } = await open("/preview#status"), look = () => p.locator("[data-slot=status]").evaluateAll((l) => l.map((e) => [Math.round(e.getBoundingClientRect().height), getComputedStyle(e).fontSize, e.querySelector("svg").getBoundingClientRect().width]))
  for (const [width, ...want] of [[320, 22, "12px", 12], [390, 22, "12px", 12], [820, 22, "12px", 12], [1023, 22, "12px", 12], [1024, 26, "13px", 14], [1440, 26, "13px", 14]]) { await p.setViewportSize({ width, height: 900 }); await p.waitForTimeout(60); for (const one of await look()) assert.deepEqual(one, want, String(width)) }
  // In a box that is far too narrow the word stays whole.
  assert.equal(await p.locator("[data-kind=critical]").evaluate((e) => { const box = document.createElement("div"); box.style.width = "50px"; e.replaceWith(box); box.append(e); return Math.round(e.getBoundingClientRect().height) }), 26)
  for (const width of [320, 390, 640, 820, 1024, 1440]) {
    await p.setViewportSize({ width, height: 900 }); await p.goto(url); await p.locator("[inert] [data-slot=status]").first().waitFor({ state: "attached" })
    const all = await p.locator("[inert] [data-slot=status]").evaluateAll((l) => l.filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(), t = e.parentElement.parentElement.getBoundingClientRect(), text = e.lastElementChild.getClientRects(); return { word: e.textContent, high: Math.round(r.height), inside: r.right <= t.right - 6, lines: Math.round(e.lastElementChild.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)), some: text.length } }))
    assert.ok(all.length >= 2); for (const s of all) assert.ok(s.high <= 26 && s.inside && s.lines === 1, `${width}: ${JSON.stringify(s)}`)
  }
  assert.deepEqual(errors, []); await p.close()
})

test("the MCP server has the MCP logo and the license has the open source mark, linked, credited and not stretched, light and dark", async () => {
  const { p, errors } = await open("/")
  for (const dark of [false, true]) for (const [path, ids] of [["/", ["mcp", "osi"]], ["/docs", ["mcp", "osi"]], ["/docs/mcp", ["mcp", "osi"]], ["/components/button", ["osi"]]]) {
    await p.goto(url + path); await p.evaluate((d) => { document.documentElement.classList.toggle("dark", d); document.querySelectorAll("img[src*='/logos/']").forEach((i) => { i.loading = "eager" }) }, dark)
    for (const id of ids) { const logo = p.locator(`img[src$="/logos/${id}.svg"]`).filter({ visible: true }).first(); await logo.waitFor(); await p.waitForFunction((n) => [...document.querySelectorAll(`img[src$="/logos/${n}.svg"]`)].every((i) => i.complete && i.naturalWidth > 0), id); assert.equal(await logo.evaluate((e) => getComputedStyle(e).filter !== "none"), dark && id === "mcp", `${id} on ${path}`); assert.equal(await logo.evaluate((e) => getComputedStyle(e).objectFit), "contain") }
    assert.equal(await p.locator('a:has(img[src$="/logos/osi.svg"])').filter({ visible: true }).first().getAttribute("href"), "https://opensource.org/license/mit"); assert.ok(await p.getByText("The OSI logo trademark is the trademark of Open Source Initiative.").first().isVisible())
  }
  assert.deepEqual(errors, []); await p.close()
})

test("the front page names the newest three releases, and the changelog has each one", async () => {
  const newest = [...readFileSync("CHANGELOG.md", "utf8").matchAll(/^## (\d+\.\d+\.\d+) \(/gm)].slice(0, 3).map((m) => m[1]), titles = JSON.parse(readFileSync("docs/release-titles.json", "utf8")), news = JSON.parse(readFileSync("docs/generated/news.json", "utf8"))
  assert.deepEqual(news.map((n) => n.version), newest); for (const n of news) assert.equal(n.title, titles[n.version]); assert.match(readFileSync("docs/home/home.tsx", "utf8"), /generated\/news\.json/)
})
