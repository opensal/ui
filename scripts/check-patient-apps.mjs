// Makes Book a doctor and the Patient portal the way anybody would, presses every button on every screen at four sizes, and bundles them for iPhone and Android.
//   npm run templates && npm run check:patient-apps
import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { extname, join, resolve } from "node:path"
import { chromium } from "playwright-core"
import { run } from "./new-app.mjs"
import { nothingWrong, pressEverything } from "./press-everything.mjs"

const PORT = 4396, U = `http://localhost:${PORT}`, SIZES = { small: [320, 640], phone: [390, 844], tablet: [820, 1180], wide: [1280, 800] }, TODAY = "2027-01-11"
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".ttf": "font/ttf" }
const button = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" }).filter({ visible: true }).last(), press = (p, name) => button(p, name).click(), sees = (p, text) => p.getByText(text).last().waitFor(), fill = (p, label, text) => p.getByLabel(label).last().fill(text), radio = (p, name) => p.getByRole("radio", { name }).last().click()

const portalCode = async (p) => { await fill(p, "Code", "RIVER-4821"); await p.getByRole("textbox", { name: /date of birth/ }).last().fill("03/04/1988"); await press(p, "Continue"); await sees(p, "Is this you?") }
const portalEmail = async (p) => { await portalCode(p); await fill(p, "Email to sign in with", "rowan@example.com"); await press(p, "Yes, this is me"); await sees(p, "Sign in with your face") }
const at = (...paths) => paths.map((path) => ({ at: path }))
const APPS = {
  "patient-portal": {
    start: async (p, seed) => { await button(p, "Next").waitFor(); if (seed.out) return; await press(p, "Skip"); await fill(p, "Email", "rowan@example.com"); await press(p, "Email me 6 numbers"); await fill(p, "6 numbers", "123456"); await press(p, "Sign in"); await sees(p, "New for you") },
    seeds: [{ name: "first pages", out: true }, { name: "the numbers", out: true, go: async (p) => { await press(p, "Skip"); await fill(p, "Email", "rowan@example.com"); await press(p, "Email me 6 numbers"); await sees(p, "6 numbers") } }, { name: "is this you", out: true, at: "/start/code", go: portalCode }, { name: "passkey", out: true, at: "/start/code", go: portalEmail },
      ...at("/", "/notices", "/visits", "/visit/v1", "/visit/v2", "/visit/p1", "/visit/p1/summary", "/visit/v2/camera", "/visit/v2/waiting", "/visit/v2/call", "/visit/v2/ended", "/way", "/request", "/check-in/1", "/check-in/2", "/check-in/3", "/check-in/4", "/check-in/5", "/check-in/done", "/messages", "/thread/ada", "/new-message", "/health", "/health/results", "/result/chol", "/health/medicines", "/medicine/lis", "/medicine/lis/refill", "/health/allergies", "/health/conditions", "/health/vaccines", "/health/measurements", "/health/plan", "/health/documents", "/bills", "/bill/b1", "/bill/b1/pay", "/bill/b2", "/bill/b2/receipt", "/insurance", "/forms", "/form/mood", "/form/mood-check", "/form/pharmacy", "/you", "/you/details", "/you/family", "/you/opened", "/you/sharing", "/you/copy", "/you/correct", "/you/notifications", "/you/devices", "/you/look", "/you/language", "/you/help"),
      { name: "a child's record", go: async (p) => { await press(p, /record is open/); await press(p, /^Milo Sample/); await sees(p, "Milo’s care") } }, { name: "a child's health", go: async (p) => { await press(p, /record is open/); await press(p, /^Milo Sample/); await sees(p, "Milo’s care"); await p.getByRole("tab", { name: "Health" }).click(); await sees(p, "Growing") } }],
  },
  "book-a-doctor": {
    start: async (p, seed) => { await button(p, "Get started").waitFor(); if (seed.out) return; await press(p, "Get started"); await press(p, "Skip"); await sees(p, "When can you go?"); if (seed.guest) return; await p.getByRole("tab", { name: "Account" }).click(); await press(p, "Sign in"); await fill(p, "Email", "rowan@example.com"); await press(p, "Send the numbers"); await fill(p, "6 numbers", "123456"); await press(p, "Continue"); await sees(p, "People you book for") },
    seeds: [{ name: "first pages", out: true }, ...[2, 3, 4, 5, 6, 7].map((n) => ({ at: `/welcome/${n}`, out: true })), { at: "/sign-in", out: true }, { name: "the numbers", out: true, at: "/sign-in", go: async (p) => { await fill(p, "Email", "rowan@example.com"); await press(p, "Send the numbers"); await sees(p, "6 numbers") } }, { at: "/", guest: true }, { at: "/visits", guest: true }, { at: "/account", guest: true },
      ...at("/", "/find", "/doctor/ada", "/doctor/ben", "/visits", "/visit/v1", "/visit/v2", "/visit/p1", "/visit/p1/summary", "/visit/p1/receipt", "/visit/v2/questions", "/visit/v1/camera", "/visit/v1/waiting", "/visit/v1/call", "/visit/v1/ended", "/way/ada", "/ask", "/saved", "/notices", "/account", "/account/details", "/account/people", "/account/insurance", "/account/notifications", "/account/look", "/account/language", "/account/data", "/account/help"),
      ...["who", "reason", "pay", "review", "taken", "booked"].map((to, n) => ({ name: `booking: ${to}`, at: "/doctor/ada", go: (p) => book(p, n) }))],
  },
}
async function book(p, upTo) {
  await press(p, "See all free times"); await p.getByRole("radio", { name: /12/ }).first().click(); await radio(p, "10:20 AM"); await press(p, /^Continue with/); if (!upTo) return
  await sees(p, "Step 2 of 5"); await press(p, "Continue"); await sees(p, "Step 3 of 5"); if (upTo < 2) return; await radio(p, "Pain"); await radio(p, "A lot"); await press(p, "Continue"); await sees(p, "Step 4 of 5"); if (upTo < 3) return; await press(p, "Continue"); await button(p, "Book this visit").waitFor(); if (upTo < 4) return; await press(p, "Book this visit"); await button(p, "9:00 AM").waitFor(); if (upTo < 5) return; await press(p, "9:00 AM"); await press(p, "Book this visit"); await sees(p, "You are booked")
}
/** May change nothing: they are already there, or what they do can't be seen in a browser. */
const SAME = [[/^\/intro: Page \d$/, "the page they are on"]]

/** Every address gives the one page back, as a web server for a single-page app does. */
const serve = async (root) => {
  const server = createServer((q, r) => { let f = join(root, decodeURIComponent(new URL(q.url, U).pathname)); if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) f = join(root, "index.html"); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(PORT)
  await new Promise((done, fail) => server.once("listening", done).once("error", fail)); return () => new Promise((done) => { server.close(done); server.closeAllConnections() })
}
/** A busy browser goes back late, after the next page is already there. They still have to end up where they went, and so does what they pressed since. */
async function slowly(name) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" }); await p.addInitScript(() => { const go = history.go.bind(history); history.go = (n) => { setTimeout(() => go(n), 600) } })
  const stays = async (path) => { await p.waitForTimeout(2000); assert.equal(new URL(p.url()).pathname, path, `${name}: a slow browser leaves them where they went`) }
  await p.goto(U); if (name === "book-a-doctor") { await press(p, "Get started"); await press(p, "Skip"); await sees(p, "When can you go?"); await stays("/"); await sees(p, "When can you go?"); await p.reload() }
  await APPS[name].start(p, {}); await stays(name === "book-a-doctor" ? "/account" : "/")
  if (name === "book-a-doctor") { await p.evaluate(() => { history.pushState({}, "", "/doctor/ada"); dispatchEvent(new PopStateEvent("popstate", { state: {} })) }); await book(p, 5); await p.waitForTimeout(2000); assert.match(new URL(p.url()).pathname, /^\/booked\//, "the booking they just made stays on the screen") }
  await p.close()
}
/** The pictures of the guides: PICTURES=yes writes them to docs/public. On a phone there is room on top for its clock. */
const SHOTS = { "patient-portal": { home: "/", health: "/health", result: "/result/chol", tablet: "/" }, "book-a-doctor": { home: "/", doctor: "/doctor/ada", booked: (p) => book(p, 5), tablet: "/find" } }
async function pictures(name) {
  mkdirSync(`docs/public/${name}`, { recursive: true }); const go = (p, path) => p.evaluate((x) => { history.pushState({}, "", x); dispatchEvent(new PopStateEvent("popstate", { state: {} })) }, path)
  for (const colorScheme of ["light", "dark"]) for (const [shot, way] of Object.entries(SHOTS[name])) {
    const [width, height, room] = shot === "tablet" ? [1180, 820, 0] : [390, 797, 47], p = await browser.newPage({ viewport: { width, height }, colorScheme, deviceScaleFactor: 2, reducedMotion: "reduce", timezoneId: "America/New_York" }); p.setDefaultTimeout(9000)
    await p.goto(U); await APPS[name].start(p, {}); await go(p, typeof way === "string" ? way : "/doctor/ada"); if (typeof way !== "string") { await button(p, "See all free times").waitFor(); await way(p) } await p.waitForTimeout(8000); await p.evaluate(() => document.fonts.ready)
    const png = (await p.screenshot()).toString("base64"), webp = await p.evaluate(async ([data, top]) => { const i = new Image(); i.src = `data:image/png;base64,${data}`; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height + top; const x = c.getContext("2d"); x.drawImage(i, 0, top); if (top) x.drawImage(i, 0, 0, i.width, 1, 0, 0, i.width, top); return c.toDataURL("image/webp", 0.86).split(",")[1] }, [png, room * 2])
    writeFileSync(`docs/public/${name}/${shot}-${colorScheme}.webp`, Buffer.from(webp, "base64")); await p.close()
  }
}
const box = mkdtempSync(join(tmpdir(), "opensal-patient-")), browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
try {
  // DIST=folder, with TEMPLATE, presses through one that is already made.
  for (const name of process.env.TEMPLATE ? [process.env.TEMPLATE] : Object.keys(APPS)) {
    const { start, seeds } = APPS[name], app = join(box, name), out = process.env.DIST ? resolve(process.env.DIST) : join(app, "dist")
    const bundle = (platform, env = {}, to = out) => run(app, "env", ...Object.entries({ EXPO_NO_TELEMETRY: "1", ...env }).map(([k, v]) => `${k}=${v}`), "npx", "expo", "export", "--platform", platform, "--output-dir", to)
    if (!process.env.DIST) {
      await run(box, process.execPath, resolve("cli/opensal.mjs"), "create", name, "--template", resolve(`dist/templates/${name}`)); await run(app, "npm", "run", "typecheck"); await run(app, "npx", "tsc", "--noEmit", "--noUnusedLocals", "--noUnusedParameters")
      // Any six numbers open the made-up record, so a real build must not have it.
      await bundle("web"); const close = await serve(out), p = await browser.newPage(); await p.goto(U); await p.waitForTimeout(1500); assert.equal(await p.getByRole("button").count(), 0, `${name}: a real build has no made-up people`); await p.close(); await close()
      await bundle("web", { EXPO_PUBLIC_SAMPLE: "yes", EXPO_PUBLIC_TODAY: TODAY })
    }
    const close = await serve(out); if (process.env.PICTURES) { await pictures(name); if (process.env.PICTURES === "only") { await close(); continue } }
    await slowly(name)
    for (const size of process.env.SIZE ? process.env.SIZE.split(",") : process.env.CI ? ["phone", "wide"] : Object.keys(SIZES)) for (const scheme of process.env.SCHEME ? [process.env.SCHEME] : ["light"]) {
      const r = await pressEverything({ browser, url: U, size: SIZES[size], scheme, seeds, start, same: SAME, workers: Number(process.env.WORKERS ?? 6), only: process.env.ONLY && new RegExp(process.env.ONLY), log: process.env.SAY ? console.log : undefined })
      console.log(`${name}: ${r.presses} presses on ${r.screens.length} screens, ${SIZES[size].join(" by ")}`); if (process.env.REPORT) { for (const w of r.wrong) console.log(`  ${w}`) } else nothingWrong(r, `${name}, ${size}`)
    }
    await close()
    if (!process.env.DIST) { for (const platform of ["ios", "android"]) { const to = join(box, platform); await bundle(platform, {}, to); assert.ok(readdirSync(join(to, "_expo/static/js", platform)).length, `${platform} has a bundle`) } await run(app, process.execPath, resolve("cli/opensal.mjs"), "status", "--strict"); console.log(`${name}: made, typed, and bundled for iPhone, Android and the browser`) }
  }
} finally { await browser.close(); rmSync(box, { recursive: true, force: true }) }
