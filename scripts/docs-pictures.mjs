// Makes the pictures the docs keep: one of every item for the gallery, and one for every page to show when its link is shared.
// Run `npm run docs:build` first. Name some items or pages to make only those: `npm run docs:pictures -- allergies /docs`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright-core"

const ROOT = "dist/docs", TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" }, ONLY = process.argv.slice(2)
const server = createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, "http://x").pathname), kept = join("docs/public", p), f = extname(p) ? (existsSync(kept) ? kept : join(ROOT, p)) : `${ROOT}/index.html`; if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(0)
await new Promise((d) => server.once("listening", d))
const url = `http://localhost:${server.address().port}`, browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
const { docAt, headline, PATHS, seo } = await import(pathToFileURL(resolve("dist/docs-server/server.js"))), items = JSON.parse(readFileSync("registry/items.json", "utf8"))
for (const d of ["tiles", "og"]) mkdirSync(`docs/public/${d}`, { recursive: true })

// ---- The gallery ----
const W = 640, H = 488, OPEN = { menu: "button", popover: "button", select: "[role=combobox]", combobox: "input", tooltip: "button", toast: "button", "lock-screen": "button", "confirm-identity": "button", inbox: "[data-thread=ada]" }, SMALL = new Set(["ui"]), WHOLE = new Set(["data-table", "opening-cards", "slider"])
const widthOf = (entry) => (/^staff\/(inbox|dictation|schedule)|^patient\/(intro|waiting|video)/.test(entry) ? 920 : /^(main|screens|signin)\//.test(entry) ? 1200 : /^(blocks|specialty|site|staff)\//.test(entry) ? 680 : /cms-1500|insurance(?!-maps)|enrollment|data-table|navigation/.test(entry) ? 980 : 460)
for (const { name, entry } of items.filter((i) => (!ONLY.length || ONLY.includes(i.name)) && existsSync(`docs/examples/${i.name}.tsx`))) for (const colorScheme of ["light", "dark"]) {
  const small = SMALL.has([entry].flat()[0].split("/")[0]) && !WHOLE.has(name), width = widthOf([entry].flat()[0]), page = await browser.newPage({ viewport: { width, height: Math.round(width * 1.1) }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  await page.goto(`${url}/preview?${colorScheme}#${name}`); await page.locator("main > *").first().waitFor(); await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: "html,body{background:transparent!important} main{align-items:flex-start!important}" + (small ? " main>*{width:auto!important}" : "") })
  if (OPEN[name]) { await page.locator(OPEN[name]).first()[name === "tooltip" ? "hover" : "click"]().catch(() => undefined); await page.waitForTimeout(350) }
  await page.waitForTimeout(name === "data" ? 2500 : 350); const png = (await page.screenshot({ omitBackground: true })).toString("base64")
  const webp = await page.evaluate(async ({ data, W, H, small }) => {
    const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode()
    const c = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }), g = c.getContext("2d"); g.drawImage(image, 0, 0)
    // The part with something on it.
    const px = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (px[(y * c.width + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 2); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 2) }
    const w = x1 - x0, h = y1 - y0, scale = Math.min(1.25, (W * 0.84) / w, small ? Math.max(0.8, (H * 0.86) / h) : 9), dw = w * scale, dh = h * scale, tall = dh > H * 0.8, o = Object.assign(document.createElement("canvas"), { width: W, height: H }), k = o.getContext("2d")
    k.imageSmoothingQuality = "high"; k.drawImage(c, x0, y0, w, h, (W - dw) / 2, tall ? 44 : (H - dh) / 2, dw, dh)
    return o.toDataURL("image/webp", 0.82).split(",")[1]
  }, { data: png, W, H, small })
  writeFileSync(`docs/public/tiles/${name}-${colorScheme}.webp`, Buffer.from(webp, "base64")); await page.close()
}

// ---- Shared links ----
/** A screen as big as the space, without its side menu, so a small preview still shows something. */
const screen = (name) => `<div style="position:absolute;left:44px;top:72px;width:456px;height:558px;border-radius:22px 0 0 0;overflow:hidden;background:var(--card)"><img src="/home/${name}-light.webp" style="display:block;max-width:none;width:1180px;margin-left:-${name === "chart" ? 88 : 226}px"></div>`
const logo = (id, y) => `<div style="position:absolute;left:160px;top:${y}px;width:180px;height:180px;border-radius:48px;background:#fff;display:grid;place-items:center"><img src="/logos/${id}.svg" style="width:96px;height:96px;object-fit:contain"></div>`
const swatches = () => `<div style="position:absolute;left:70px;top:75px;display:grid;grid-template-columns:repeat(3,108px);gap:16px">${["primary", "foreground", "muted-foreground", "status-critical-surface", "status-high", "status-normal", "chart-2", "chart-3", "chart-4", "blue-surface", "green-surface", "amber-surface"].map((c) => `<i style="height:108px;border-radius:30px;background:var(--${c})"></i>`).join("")}</div>`
/** What stands beside the words on a page that isn't an item: a screen of the template, or a tile. */
const BESIDE = { "/": "chart", "/templates/full-ehr": "dash", "/docs/build/full-ehr-app": "calendar", "/docs/installation/nextjs": "dash", "/components": "telehealth", "/docs/build/patient-chart": "chart", "/docs/build/video-visits": "telehealth", "/docs/data/fhir": "chart", "/docs/data/smart-on-fhir": "chart", "/docs/data/clinikapi": "chart", "/docs/data/clinikapi-nextjs": "chart", "/docs/build/esignature": "tile:signature", "/docs/build/intake-forms": "tile:fill-page-screen", "/docs/build/cms-1500-claims": "tile:cms-1500", "/docs/data/stedi": "tile:patient-insurance", "/docs/data/fhir": "tile:lab-results", "/docs/data": "tile:allergies", "/docs/safety-rules": "tile:status", "/docs/accessibility": "tile:lab-trend", "/docs/theming": "tile:button", "/docs/mcp/skills": "tile:care-plan", "/docs/dark-mode": "dash", "/docs/design-system": "tile:tabs", "/docs/composition": "tile:card", "/docs/animation": "tile:lab-trend", "/releases": "telehealth", "/docs": "chart" }
const CYCLE = ["lab-results", "allergies", "teeth", "growth-chart", "patient-insurance", "booking", "vitals-history", "care-plan", "consent"], beside = (path) => BESIDE[path] ?? (path.startsWith("/docs/mcp") ? `tile:${CYCLE[PATHS.filter((p) => p.startsWith("/docs/mcp")).indexOf(path) % CYCLE.length]}` : "billing")
const TONES = ["blue", "rose", "teal", "green", "amber", "violet"], css = /href="(\/assets\/[^"]+\.css)"/.exec(readFileSync(`${ROOT}/index.html`, "utf8"))[1]
const MARK = '<svg width="43" height="56" viewBox="5.75 0 36.5 48" fill="var(--primary)"><path d="M13.24 32.36A18.8 18.8 0 0 1 25.25 1.68L25.60 10.75A9.8 9.8 0 0 0 19.65 25.95ZM34.76 15.64A18.8 18.8 0 0 1 8.29 42.12L14.70 35.70A9.8 9.8 0 0 0 28.35 22.05ZM28.81 7.82a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0 -11.6 0Z"/></svg>'
const safe = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;"), page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(`${url}/preview#none`)
for (const path of PATHS.filter((p) => !ONLY.length || ONLY.includes(p))) {
  const doc = docAt(path), tool = existsSync(`docs/public/logos/${path.split("/docs/mcp/")[1]}.svg`) && path.split("/docs/mcp/")[1], shot = doc?.kind === "native" ? doc.screens?.[0].picture ?? doc.phone : null, web = doc && (doc.kind === "web" ? doc.name : doc.twin?.split("/").pop()), tile = web && existsSync(`docs/public/tiles/${web}-light.webp`) ? web : !doc && !tool && path !== "/docs/mcp" && beside(path).startsWith("tile:") ? beside(path).slice(5) : null
  const tone = TONES[[...path].reduce((n, c) => n + c.charCodeAt(0), 0) % 6], phone = (n, x, y) => `<div style="position:absolute;left:${x}px;top:${y}px;width:264px;border:9px solid var(--device);border-radius:46px;overflow:hidden;background:var(--background)"><img src="/${n.includes("/") ? n : `phones/${n}`}-light.webp" style="display:block;width:100%"></div>`
  const picture = shot ? phone(shot, 118, 70) : tile ? `<img src="/tiles/${tile}-light.webp" style="position:absolute;left:-28px;top:103px;max-width:none;width:556px">` : ["/react-native", "/docs/installation/expo"].includes(path) ? phone("healthtoday", 26, 70) + phone("cycletoday", 262, 130) : path === "/docs/build/provider-app" ? phone("provider-app/today", 26, 70) + phone("provider-app/chart", 262, 130) : path === "/docs/build/book-a-doctor" ? phone("book-a-doctor/home", 26, 70) + phone("book-a-doctor/doctor", 262, 130) : path === "/docs/build/patient-portal" ? phone("patient-portal/home", 26, 70) + phone("patient-portal/health", 262, 130) : path === "/docs/mcp" ? logo("mcp", 225) : tool ? `<i style="position:absolute;left:248px;top:300px;width:4px;height:60px;background:var(--border-strong)"></i>${logo("mcp", 105)}${logo(tool, 345)}` : path === "/docs/colors" ? swatches() : screen(beside(path))
  const kind = !doc ? path.startsWith("/docs") ? "Docs" : "Open source" : doc.kind === "web" ? "React" : "React Native"
  await page.setContent(`<html class="light"><link rel="stylesheet" href="${css}"><body style="margin:0;font-family:Figtree;background:var(--background);color:var(--foreground)"><div style="position:relative;width:1200px;height:630px;overflow:hidden"><div style="position:absolute;left:64px;top:60px;display:flex;align-items:center;gap:18px;font-size:32px;font-weight:600;letter-spacing:-.5px">${MARK}OpenSal UI</div><h1 style="position:absolute;left:64px;bottom:136px;width:560px;margin:0;font-size:62px;line-height:68px;font-weight:600;letter-spacing:-2px;text-wrap:balance">${safe(headline(path))}</h1><p style="position:absolute;left:64px;bottom:62px;margin:0;font-size:27px;color:var(--muted-foreground)">${kind} · MIT license · opensal.dev</p><div style="position:absolute;right:0;top:0;width:500px;height:630px;overflow:hidden;background:var(--${tone}-surface)">${picture}</div></div></body></html>`, { waitUntil: "load" })
  await page.evaluate(async () => { await document.fonts.load("600 62px Figtree"); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())) })
  writeFileSync(`docs/public${seo(path).picture}`, await page.screenshot({ type: "jpeg", quality: 72 }))
}
// ---- The picture at the top of the README ----
if (!ONLY.length || ONLY.includes("readme")) for (const look of ["light", "dark"]) {
  const wide = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); await wide.goto(`${url}/preview#none`)
  const phone = (n, x, y) => `<div style="position:absolute;left:${x}px;top:${y}px;width:232px;border:8px solid var(--device);border-radius:42px;overflow:hidden;background:var(--background)"><img src="/phones/${n}-${look}.webp" style="display:block;width:100%"></div>`
  const tile = (n, x, y, w, h, tone) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:30px;overflow:hidden;background:var(--${tone}-surface);display:grid;grid-template-rows:100%;place-items:center"><img src="/tiles/${n}-${look}.webp" style="display:block;max-width:none;width:${Math.round(Math.max(w, h * 1.31))}px"></div>`
  await wide.setContent(`<html class="${look}"><link rel="stylesheet" href="${css}"><body style="margin:0;font-family:Figtree;background:var(--background)"><div style="position:relative;width:1280px;height:720px;overflow:hidden">${tile("lab-trend", 24, 24, 330, 252, "blue")}${tile("button", 24, 292, 330, 180, "violet")}${tile("booking", 24, 488, 330, 252, "amber")}${tile("vitals-entry", 926, 24, 330, 252, "teal")}${tile("status", 926, 292, 330, 180, "rose")}${tile("patient-insurance", 926, 488, 330, 252, "green")}<div style="position:absolute;left:370px;top:24px;width:540px;height:720px;border-radius:30px;overflow:hidden;background:var(--accent)">${phone("gymtoday", 28, 200)}${phone("healthtoday", 280, 60)}</div></div></body>`)
  await wide.evaluate(async () => { await Promise.all([...document.images].map((i) => i.decode())) }); writeFileSync(`.github/assets/preview-${look}.png`, await wide.screenshot()); await wide.close()
}
for (const [file, size] of [["favicon.png", 96], ["touch-icon.png", 180]]) { await page.setViewportSize({ width: size, height: size }); await page.setContent(`<body style="margin:0;background:${file === "touch-icon.png" ? "#2E6AFF" : "transparent"};display:grid;place-items:center;height:100vh"><img src="/favicon.svg" style="display:block;width:${file === "touch-icon.png" ? size * 0.66 : size}px${file === "touch-icon.png" ? ";filter:brightness(0) invert(1)" : ""}">`); await page.locator("img").evaluate((i) => i.decode()); writeFileSync(`docs/public/${file}`, await page.screenshot({ omitBackground: true })) }
await browser.close(); server.close(); console.log(`pictures: ${ONLY.length ? ONLY.join(", ") : `${items.length} items and ${PATHS.length} pages`}`)
