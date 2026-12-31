// The Provider app with the Full EHR template as its server: one sign-in, and the same patients, results, messages and notes in both.
//   npm run templates && npm run check:connected        (APP= and SERVER= use apps that were made already; LOOK= keeps pictures)
// The browser stands in for the phone. A phone calls the server directly, and here the test carries each question over, because a browser would refuse to.
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { createServer } from "node:http"
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs"
import { tmpdir } from "node:os"
import { extname, join, resolve } from "node:path"
import { chromium } from "playwright-core"
import { run } from "./new-app.mjs"

const PORT = 4394, WEB = 4395, U = `http://localhost:${PORT}`, H = `http://localhost:${WEB}`, CLINIC = "https://clinic.example", box = mkdtempSync(join(tmpdir(), "opensal-connected-")), stop = [], step = (t) => console.log(`  ${t}`)
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".ttf": "font/ttf" }
const button = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" }).filter({ visible: true }).last(), press = (p, name) => button(p, name).click(), sees = (p, text) => p.getByText(text).filter({ visible: true }).last().waitFor(), tab = (p, name) => p.getByRole("tab", { name: new RegExp(`^${name}`) }).last().click()
const make = async (name, template) => { await run(box, process.execPath, resolve("cli/opensal.mjs"), "create", name, "--template", resolve(`dist/templates/${template}`)); return join(box, name) }
const look = async (p, name) => { if (process.env.LOOK) { await p.waitForTimeout(400); await p.screenshot({ path: join(process.env.LOOK, `${name}.png`) }) } }
const fits = async (p, where) => { await p.waitForTimeout(150); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${where} scrolls sideways`); await look(p, where.replace(/\W+/g, "-")) }

async function main() {
  const server = process.env.SERVER ?? (await make("my-clinic", "full-ehr")), app = process.env.APP ?? (await make("my-provider-app", "provider-app")), out = join(box, "web")
  if (!process.env.SERVER) await run(server, "npm", "run", "build")
  await run(app, "env", "EXPO_NO_TELEMETRY=1", `EXPO_PUBLIC_SERVER=${CLINIC}/`, "npx", "expo", "export", "--platform", "web", "--output-dir", out, "--clear")
  // A released app takes no address without https, and holds none of the made-up people's words when it is connected.
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(WEB)], { cwd: server, env: { ...process.env, NODE_ENV: "production", OPENSAL_SAMPLE: "yes", DATABASE_URL: "" }, stdio: ["ignore", "ignore", "pipe"] }); let errors = ""; child.stderr.on("data", (d) => (errors += d)); stop.push(() => child.kill())
  for (let i = 0; ; i++) { try { await fetch(H, { redirect: "manual" }); break } catch { assert.ok(i < 60, "the server did not start"); await new Promise((d) => setTimeout(d, 500)) } }
  const files = createServer((q, r) => { let f = join(out, decodeURIComponent(new URL(q.url, U).pathname)); if (!f.startsWith(out) || !existsSync(f) || statSync(f).isDirectory()) f = join(out, "index.html"); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(PORT); stop.push(() => files.close())
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] }); stop.push(() => browser.close())

  const wrong = [], asked = [], phone = async (width, height) => {
    const p = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" })).newPage(); p.setDefaultTimeout(15_000); p.on("pageerror", (e) => wrong.push(String(e)))
    await p.route(`${CLINIC}/**`, async (route) => {
      const q = route.request(), cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }; if (q.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors })
      if (p.offline) return route.abort(); asked.push(q.url()); const h = q.headers(), r = await fetch(q.url().replace(CLINIC, H), { method: "POST", headers: { "content-type": h["content-type"], ...(h.authorization && { authorization: h.authorization }) }, body: q.postData() }); await route.fulfill({ status: r.status, headers: { ...cors, "content-type": "application/json" }, body: await r.text() })
    }); return p
  }
  const enter = async (p) => { await p.goto(U); await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("made-up"); await press(p, "Continue"); await sees(p, "Check your phone"); await p.locator("input").last().fill("000000"); await press(p, "Continue"); await sees(p, /Those numbers aren’t right/); await p.locator("input").last().fill("402118"); await press(p, "Continue"); await sees(p, /Good morning/) }

  // --- On a phone
  const p = await phone(390, 844); await enter(p); await sees(p, /Potassium 6.2/); await sees(p, "Maya Placeholder"); assert.equal(await p.getByText("Ada Example").count(), 0, "nobody from the app's own made-up people"); await fits(p, "connected phone today"); step("the app signs in at the server, and shows its day")
  await press(p, /Potassium 6.2/); await sees(p, "DEMO-0042"); await fits(p, "connected phone result"); await press(p, /^Acknowledge/); const box1 = p.getByRole("textbox").last(); await box1.fill("Called her. Stop ibuprofen."); await press(p, /^Acknowledge/); await sees(p, /Dr\. Test/)
  // The browser app sees what the phone did.
  const c = await browser.newContext(); await c.addCookies([{ name: "sample-clinic", value: "main", url: H }]); const web = await c.newPage(); await web.goto(`${H}/patients/rowan`); await web.getByText("Rowan Sample").first().waitFor(); assert.equal(await web.getByText("Nobody has acknowledged it").count(), 0); step("a critical result acknowledged on the phone is acknowledged in the browser")
  await p.goto(U); await enter(p); await tab(p, "Inbox"); await press(p, /blood test is tomorrow/); await p.getByRole("textbox").last().fill("Water is fine."); await press(p, /^Send/); await p.getByText("Water is fine.").last().waitFor(); await fits(p, "connected phone message"); await web.goto(`${H}/patients/esme?tab=messages`); await web.getByText("Water is fine.").first().waitFor(); step("a message sent on the phone is in the chart")
  // --- The note, typed, with what was written on a computer beside it
  await p.goto(U); await enter(p); await tab(p, "Patients"); await press(p, /Rowan Sample.*DEMO-0042/); await sees(p, /Penicillin/); await fits(p, "connected phone chart"); await p.getByRole("button", { name: /visit|note/i }).last().click(); await p.getByLabel("What they say").waitFor(); assert.equal(await p.getByText("Start listening").count(), 0, "no made-up words in a real note"); await sees(p, "Written on a computer, and signed with it")
  const says = await p.getByLabel("What they say").inputValue(); assert.match(says, /58-year-old/); await p.getByLabel("What you found").fill("Pressure 136/82."); await sees(p, "Saved as a draft."); await fits(p, "connected phone note"); await web.goto(`${H}/patients/rowan?tab=visit&step=2`); assert.match(await web.getByLabel("History").inputValue(), /What you found\nPressure 136\/82\./); step("a note typed on the phone is the same note in the browser")
  await press(p, "Sign the note"); await sees(p, /Signed by Dr\. Test/); await web.reload(); await web.getByText("Note signed").first().waitFor(); step("and signed once, by a person")
  p.offline = true; await p.goto(U); await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("made-up"); await press(p, "Continue"); await sees(p, /Check your connection/); await fits(p, "connected phone offline"); assert.equal(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }) + document.cookie), "{}", "nothing stays in a browser")

  // --- On a tablet
  const t = await phone(1180, 820); await enter(t); await fits(t, "connected tablet today"); await tab(t, "Calendar"); await sees(t, /Theo Demo/); await fits(t, "connected tablet calendar"); await tab(t, "Inbox"); await button(t, /Amlodipine/).waitFor(); await fits(t, "connected tablet inbox"); await press(t, /Amlodipine/); await sees(t, "90 tablets"); await fits(t, "connected tablet refill"); await press(t, "Approve"); await sees(t, /Refill sent|Approved by/); step("a tablet has the calendar, the inbox and refills")
  assert.ok(asked.every((u) => /^https:\/\/clinic\.example\/api\/phone\/(door|records)\/[a-z-]+$/.test(u)), "an address never says who it is about"); assert.deepEqual(wrong, []); assert.ok(!/failed/.test(errors.replace(/phone records\/\S+ failed Error/g, "")), errors)
  console.log("provider-app: connected to the Full EHR, one sign-in and one set of records")
}
try { await main() } finally { for (const s of stop.reverse()) await s(); rmSync(box, { recursive: true, force: true }) }
