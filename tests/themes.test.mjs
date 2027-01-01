// The color themes: every text stays readable in all of them, what is clinical never changes, and somebody can choose one.
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const ROOT = "dist/docs", TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png" }, { themes } = JSON.parse(readFileSync("tokens/tokens.json", "utf8")), ITEMS = JSON.parse(readFileSync("registry/items.json", "utf8"))
let browser, server, url
before(async () => {
  server = createServer((q, r) => { const path = decodeURIComponent(new URL(q.url, "http://x").pathname), f = [path === "/" ? "/index.html" : path, `${path}.html`].map((x) => join(ROOT, x)).find((x) => existsSync(x) && extname(x)); r.writeHead(f ? 200 : 404, { "content-type": TYPES[extname(f ?? "")] ?? "text/html" }).end(readFileSync(f ?? `${ROOT}/404.html`)) }).listen(0)
  await new Promise((d) => server.once("listening", d)); url = `http://localhost:${server.address().port}`
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
})
after(async () => { await browser?.close(); server?.close() })

test("every text in every component can be read in every theme, light and dark", { timeout: 900_000 }, async () => {
  const p = await browser.newPage({ viewport: { width: 1280, height: 1000 }, reducedMotion: "reduce" }), wrong = []
  await p.goto(`${url}/preview?light#button`); await p.locator("main > *").first().waitFor(); await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}" })
  await p.evaluate(() => {
    const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const [r, g, b, a = "1"] = m[1].split(/[ ,/]+/); return [+r, +g, +b, +a] }, over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1)
    const lum = (c) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0), ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
    /** What is behind an element, or null when it is a picture, so nobody can say. */
    const behind = (e) => { const stack = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c?.[3]) { stack.push(c); if (c[3] === 1) break } } return stack.reverse().reduce((under, c) => over(c, under), [255, 255, 255, 1]) }
    globalThis.unreadable = () => {
      const out = {}, walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT); let i = -1
      while (walk.nextNode()) {
        i++; const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest("svg, [disabled], [aria-disabled=true], .sr-only") || !e.checkVisibility({ opacityProperty: true })) continue
        const s = getComputedStyle(e), color = rgb(s.color), ground = behind(e); if (!color || !ground) continue
        // Something lying over a picture or another box can't be judged from its parents alone.
        const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700), r = ratio(over(color, ground), ground); if (r < (big ? 3 : 4.5) - 0.02) out[i] = `"${n.data.trim().slice(0, 30)}" is ${r.toFixed(2)}`
      }
      // A line icon takes the color of the words around it.
      document.querySelectorAll("main svg[fill=none]").forEach((e, n) => { if (e.closest("[disabled], [aria-disabled=true]") || !e.checkVisibility({ opacityProperty: true })) return; const color = rgb(getComputedStyle(e).color), ground = behind(e); if (!color || !ground) return; const r = ratio(over(color, ground), ground); if (r < 2.95) out[`icon ${n}`] = `an icon in ${e.closest("button, a, [role], section")?.textContent.trim().slice(0, 30)} is ${r.toFixed(2)}` })
      return out
    }
  })
  for (const { name } of ITEMS.filter((i) => existsSync(`docs/examples/${i.name}.tsx`) && i.name !== "customize")) {
    await p.evaluate((n) => { location.hash = `#${n}` }, name); await p.waitForTimeout(180)
    const found = await p.evaluate((ids) => {
      const root = document.documentElement, out = []
      for (const dark of [false, true]) { root.classList.toggle("dark", dark); delete root.dataset.theme; const usual = globalThis.unreadable(); for (const id of ids) { root.dataset.theme = id; const now = globalThis.unreadable(); for (const [i, what] of Object.entries(now)) if (!usual[i]) out.push(`${id}${dark ? ", dark" : ""}: ${what}`) } }
      delete root.dataset.theme; root.classList.remove("dark"); return out
    }, Object.keys(themes))
    if (found.length) wrong.push(`${name}\n    ${[...new Set(found)].slice(0, 6).join("\n    ")}`)
  }
  assert.deepEqual(wrong, [], wrong.join("\n")); await p.close()
})

test("what is clinical looks the same in every theme, and only the listed colors change", async () => {
  const p = await browser.newPage(); await p.goto(`${url}/preview?light#status`); await p.locator("main > *").first().waitFor()
  const read = (id, dark) => p.evaluate(([t, d]) => { const r = document.documentElement; r.classList.toggle("dark", d); if (t) r.dataset.theme = t; else delete r.dataset.theme; const s = getComputedStyle(r); return Object.fromEntries(["status-critical", "status-critical-surface", "status-high", "status-high-surface", "status-low", "status-low-surface", "status-normal", "status-pending", "destructive", "primary"].map((n) => [n, s.getPropertyValue(`--${n}`)])) }, [id, dark])
  for (const dark of [false, true]) { const { primary, ...usual } = await read(null, dark), mains = new Set([primary]); for (const id of Object.keys(themes)) { const { primary: main, ...own } = await read(id, dark); assert.deepEqual(own, usual, id); assert.equal(main.toUpperCase(), themes[id].color.primary[dark ? 1 : 0]); mains.add(main) } assert.equal(mains.size, 7) }
  await p.close()
})
test("a second press while the colors are still changing works, and the panel stays open", async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } }); await p.goto(`${url}/docs/theming`); await p.waitForTimeout(400)
  const panel = p.getByRole("dialog"), theme = () => p.evaluate(() => document.documentElement.dataset.theme ?? null), middle = async (it) => { const b = await it.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  await p.getByRole("button", { name: "Customize", exact: true }).locator("visible=true").first().click(); await panel.waitFor(); await p.waitForTimeout(400)
  const one = await middle(panel.getByRole("button", { name: "Forest" })), two = await middle(panel.getByRole("button", { name: "Grape" }))
  await p.mouse.click(...one); await p.waitForFunction(() => document.documentElement.classList.contains("circle")); await p.waitForTimeout(150)
  assert.ok(await p.evaluate(() => document.getAnimations().some((a) => a.effect?.pseudoElement?.startsWith("::view-transition"))), "the colors are still changing"); await p.mouse.click(...two)
  await p.waitForFunction(() => document.documentElement.dataset.theme === "grape", null, { timeout: 3000 }); await p.waitForTimeout(900); assert.equal(await theme(), "grape"); assert.ok(await panel.isVisible(), "the panel is still open")
  // A press outside still closes it, also in the middle of a change.
  await p.mouse.click(...one); await p.waitForTimeout(200); await p.mouse.click(300, 980); await p.waitForTimeout(900); await p.mouse.click(300, 980); await panel.waitFor({ state: "hidden" }); await p.close()
})
test("somebody chooses a look: from the keyboard, on a phone too, and the page remembers it", async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } }), errors = []; p.on("pageerror", (e) => errors.push(String(e))); await p.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: url })
  const html = () => p.evaluate(() => { const r = document.documentElement; return [r.dataset.theme, r.classList.contains("dark"), r.dataset.typeface, r.dataset.shape].map((x) => x ?? null) }), bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await p.goto(`${url}/docs/theming`); await p.waitForTimeout(400); const before = await bg(), panel = p.getByRole("dialog")
  const open = p.getByRole("button", { name: "Customize", exact: true }).locator("visible=true").first(); await open.focus(); await p.keyboard.press("Enter"); await panel.getByRole("button", { name: "Forest" }).focus(); await p.keyboard.press("Enter")
  await p.waitForFunction(() => document.documentElement.dataset.theme === "forest"); assert.deepEqual(await html(), ["forest", true, null, null], "a theme made for the dark opens dark"); assert.notEqual(await bg(), before); assert.equal(await panel.getByRole("button", { name: "Forest" }).getAttribute("aria-pressed"), "true")
  // A picture of the page lies on top while the colors change, so each press waits for the end of it.
  const still = () => p.waitForFunction(() => !document.getAnimations().some((a) => a.effect?.pseudoElement?.startsWith("::view-transition"))), press = async (it) => { await p.waitForTimeout(60); await still(); await it.click() }
  await press(panel.getByRole("group", { name: "Appearance" }).getByRole("button", { name: "Light" })); await press(panel.getByRole("group", { name: "Shape" }).getByRole("button", { name: "Rounded" })); await press(panel.getByRole("button", { name: "Geist" })); await p.waitForFunction(() => document.documentElement.dataset.typeface === "geist"); assert.deepEqual(await html(), ["forest", false, "geist", "rounded"])
  await press(panel.getByRole("button", { name: "Copy the theme" })); await p.waitForFunction(() => { const r = document.querySelector("[role=dialog]").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight }); assert.equal(await p.evaluate(() => scrollY), 0, "the panel stays inside the window, and the page where it was"); await panel.getByText("Copied").waitFor(); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'npx @opensal/ui@latest init --theme forest --typeface geist\n\nSmall corners, around your app:\n<ShapeProvider shape="rounded">')
  await p.goto(`${url}/components/button`); assert.deepEqual((await html()).slice(0, 3), ["forest", false, "geist"], "it is remembered on another page"); await p.getByRole("button", { name: "Customize", exact: true }).locator("visible=true").first().click(); await panel.getByRole("button", { name: "Reset" }).click(); await p.waitForFunction(() => !document.documentElement.dataset.theme); assert.deepEqual(await html(), [null, false, null, null]); assert.deepEqual(errors, []); await p.close()
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await phone.goto(`${url}/docs`); await phone.waitForTimeout(400); await phone.getByRole("button", { name: "Customize", exact: true }).locator("visible=true").first().tap(); const sheet = phone.getByRole("dialog"); await sheet.waitFor(); await phone.waitForTimeout(400)
  const box = await sheet.boundingBox(); assert.ok(Math.round(box.y + box.height) >= 843 && box.width >= 389, "it comes from the bottom"); await sheet.getByRole("button", { name: "Grape" }).tap(); await phone.waitForFunction(() => document.documentElement.dataset.theme === "grape"); assert.equal(await phone.evaluate(() => document.scrollingElement.scrollWidth), 390)
  const small = await sheet.getByRole("button").evaluateAll((all) => all.filter((b) => { const r = b.getBoundingClientRect(), grown = parseFloat(getComputedStyle(b, "::after").height) || 0; return Math.max(r.height, grown) < 36 }).map((b) => b.textContent)); assert.deepEqual(small, []); await phone.close()
})
test("the preview shows every theme in turn, stops when it is pressed, and starts nothing by itself", async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } }); await p.clock.install(); await p.goto(`${url}/docs/theming`); await p.clock.runFor(500); const now = () => p.evaluate(() => document.documentElement.dataset.theme ?? "default"), b = await p.getByRole("button", { name: "Preview themes" }).elementHandle()
  await p.clock.runFor(8000); assert.equal(await now(), "default"); await b.click(); const seen = new Set(); let was = await now(); for (let i = 0; i < 9; i++) { await p.clock.runFor(1750); for (let n = 0; n < 60 && (await now()) === was; n++) await p.waitForTimeout(50); seen.add((was = await now())) } assert.equal(seen.size, 7, [...seen].join(", "))
  // A theme that was on its way when they pressed is still drawn. After that, nothing moves.
  await b.click(); let last = await now(); for (let same = 0; same < 8;) { await p.waitForTimeout(60); const next = await now(); same = next === last ? same + 1 : 0; last = next }
  await p.clock.runFor(8000); await p.waitForTimeout(300); assert.equal(await now(), last); await p.close()
})
