// The Provider app with the Full EHR template as its server: one sign-in, and the same patients, results, messages and notes in both.
//   npm run templates && npm run check:connected        (APP= and SERVER= use apps that were made already; LOOK= keeps pictures; ONLY=dictation skips the rest)
// The browser stands in for the phone. A phone calls the server directly, and here the test carries each question over, because a browser would refuse to.
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { createServer } from "node:http"
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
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

/** A made-up voice that talks for five seconds, and then is quiet for three: Chrome plays it into the microphone, again and again. */
function voice() {
  const rate = 16_000, sound = new Int16Array(rate * 8); for (let i = 0; i < rate * 5; i++) sound[i] = 9000 * Math.sin((i / rate) * 2 * Math.PI * 200) * (0.6 + 0.4 * Math.sin((i / rate) * 2 * Math.PI * 4))
  const head = Buffer.alloc(44); head.write("RIFF", 0); head.writeUInt32LE(36 + sound.byteLength, 4); head.write("WAVEfmt ", 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write("data", 36); head.writeUInt32LE(sound.byteLength, 40)
  const at = join(box, "voice.wav"); writeFileSync(at, Buffer.concat([head, Buffer.from(sound.buffer)])); return at
}
const WORDS = ["Headaches since October.", "Worse after a long day.", "We start with a diary.", "Come back in two weeks."]
/** AssemblyAI, pretended. It hears nothing: it gives made-up words, in order. */
async function ears() {
  const jobs = new Map(), e = { heard: [], deleted: 0, slow: 0, wrong: [] }, s = createServer(async (q, r) => {
    const body = []; for await (const b of q) body.push(b); const data = Buffer.concat(body), say = (v) => r.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(v)); if (q.headers.authorization !== "made-up-key") e.wrong.push("no key")
    if (q.url === "/v2/upload") { e.heard.push((data.length - 44) / 32_000); return say({ upload_url: `https://files.example/${e.heard.length}` }) }
    if (q.method === "POST") { if (JSON.parse(data).domain !== "medical-v1") e.wrong.push("not for medical words"); const id = `job-${e.heard.length}`; jobs.set(id, [Date.now() + e.slow, WORDS[(e.heard.length - 1) % WORDS.length]]); return say({ id, status: "queued" }) }
    const id = q.url.split("/").pop(), [ready, text] = jobs.get(id) ?? [0]; if (q.method === "DELETE") { jobs.delete(id); e.deleted++; return say({ id }) } return say(Date.now() < ready ? { id, status: "processing" } : { id, status: "completed", text })
  }); await new Promise((d) => s.listen(0, d)); stop.push(() => s.close()); e.env = { ASSEMBLYAI_API_KEY: "made-up-key", ASSEMBLYAI_URL: `http://localhost:${s.address().port}` }; e.left = () => jobs.size; return e
}
/** Dictation, with a pretended microphone and a pretended speech service. */
async function dictation({ begin, phone, enter }) {
  const e = await ears(); await begin(e.env)
  const loud = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox", "--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${voice()}`, "--autoplay-policy=no-user-gesture-required"] }); stop.push(() => loud.close())
  const sound = (s) => Buffer.alloc(s * 32_000).toString("base64"), heard = (session, body, kind = "application/json") => fetch(`${H}/api/phone/records/heard`, { method: "POST", headers: { "content-type": kind, ...(session && { authorization: session }) }, body: JSON.stringify(body) }).then((r) => r.status)
  const open = async (p, mic = true) => { if (mic) await p.context().grantPermissions(["microphone"], { origin: U }); await enter(p); await tab(p, "Patients"); await press(p, /Rowan Sample.*DEMO-0042/); await sees(p, /Penicillin/); await p.getByRole("button", { name: /visit|note/i }).last().click(); await part(p, "What they say").waitFor() }
  const part = (p, name) => p.getByRole("textbox", { name, exact: true }), says = (p, name, words) => p.waitForFunction(([n, w]) => [...document.querySelectorAll("textarea")].some((t) => t.getAttribute("aria-label") === n && t.value.includes(w)), [name, words], { timeout: 30_000 })

  const p = await phone(390, 844, loud); await open(p); await fits(p, "dictation phone before"); assert.ok(await button(p, "Start listening").isDisabled()); assert.equal(await heard("", { patient: "rowan", sound: sound(2) }), 401); assert.equal(await heard(p.session, { patient: "rowan", sound: sound(2) }), 403, "no sound goes anywhere before the patient said yes"); assert.equal(e.heard.length, 0)
  await press(p, "Rowan said yes"); await press(p, "Start listening"); await sees(p, "Listening"); await says(p, "What they say", WORDS[0]); await fits(p, "dictation phone listening"); assert.ok(await button(p, "Sign the note").isDisabled()); step("what is said turns into words at every pause")
  await press(p, "Put my words here: Assessment and plan"); await p.waitForFunction((w) => [...document.querySelectorAll("textarea")].some((t) => t.getAttribute("aria-label") === "Assessment and plan" && w.some((x) => t.value.includes(x))), WORDS, { timeout: 30_000 }); assert.equal(await part(p, "What you found").inputValue(), ""); await fits(p, "dictation phone plan"); step("and they go into the part the provider chose")
  e.slow = 6000; const sent = e.heard.length; while (e.heard.length === sent) await p.waitForTimeout(100); await press(p, "Stop and read it"); await sees(p, "Writing the last words."); assert.ok(await button(p, "Sign the note").isDisabled()); await fits(p, "dictation phone writing"); await button(p, /^I read it: What they say/).waitFor(); await sees(p, "Read every part the software wrote first."); await fits(p, "dictation phone read"); await sees(p, /^Read every part/); e.slow = 0
  const count = e.heard.length; assert.ok(count >= 2 && e.heard.every((s) => s >= 0.4 && s < 34.5), String(e.heard)); assert.equal(e.left(), 0, "nothing stays at the speech service"); assert.equal(e.deleted, count)

  // Closing the app doesn't make unread words look read, and the browser can't sign them either.
  await p.waitForTimeout(1500); const c = await loud.newContext({ viewport: { width: 1280, height: 900 } }); await c.addCookies([{ name: "sample-clinic", value: "main", url: H }]); const web = await c.newPage(); web.setDefaultTimeout(15_000); await web.goto(`${H}/patients/rowan?tab=visit&step=2`); await web.getByText("Some of this was written from speech.").waitFor(); assert.match(await web.getByLabel("History").inputValue(), /What they say\n\[Written from speech\. Nobody has read it yet\.\]/); await look(web, "dictation-browser")
  await web.getByRole("button", { name: "Sign the note" }).click(); const box = web.getByRole("dialog", { name: "Sign this note" }); await box.waitFor(); assert.ok(await box.getByRole("button", { name: "Sign the note" }).isDisabled(), "unread words are not signed in the browser"); await look(web, "dictation-browser-sign"); await web.close()
  await open(p); await button(p, /^I read it: What they say/).waitFor(); assert.ok(await button(p, "Sign the note").isDisabled()); step("words nobody read stay marked: after closing the app, and in the browser")
  for (let n = await p.getByRole("button", { name: /^I read it/ }).count(); n; n = await p.getByRole("button", { name: /^I read it/ }).count()) await p.getByRole("button", { name: /^I read it/ }).first().click()

  // What the server refuses.
  for (const [body, code, why] of [[{ patient: "rowan", sound: sound(60) }, 413, "too long"], [{ patient: "rowan", sound: sound(41) }, 500, "a little too long"], [{ patient: "rowan", sound: "AAA=" }, 500, "no sound"], [{ patient: "rowan", sound: { a: 1 } }, 500, "not sound"], [{ patient: "esme", sound: sound(2) }, 403, "somebody who was not asked"], [{ patient: "nobody", sound: sound(2) }, 404, "nobody"]]) assert.equal(await heard(p.session, body), code, why)
  assert.equal(await heard(p.session, { patient: "rowan", sound: sound(2) }, "text/plain"), 415); assert.equal(e.heard.length, count, "none of it reached the speech service")
  await press(p, "Sign the note"); await sees(p, /Signed by Dr\. Test/); assert.equal(await heard(p.session, { patient: "rowan", sound: sound(2) }), 403, "nothing is heard after signing"); step("the server takes no sound without a yes, for somebody else, too long, or after signing")

  // Without the microphone, and on a tablet, with a visit that isn't signed.
  await begin(e.env)
  const t = await phone(1180, 820, loud); await t.addInitScript(() => { const Room = AudioContext; globalThis.rooms = []; globalThis.AudioContext = class extends Room { constructor() { super(); rooms.push(this) } } }); await quietly(t)
  async function quietly(q) { await q.context().grantPermissions([], { origin: U }); await enter(q); await tab(q, "Patients"); await press(q, /Rowan Sample.*DEMO-0042/); await press(q, "Start visit"); await sees(q, /said yes/); await press(q, /said yes/); await press(q, "Start listening"); await sees(q, /The microphone is off for this app/); await fits(q, "dictation tablet no microphone") }
  await t.context().grantPermissions(["microphone"], { origin: U }); await press(t, "Start listening"); await sees(t, "Listening"); await p.waitForTimeout(500); t.offline = true; await t.waitForTimeout(9000); assert.equal(await part(t, "What they say").inputValue().then((w) => WORDS.some((x) => w.includes(x))), false); await sees(t, /^No connection\. What is said stays/); await fits(t, "dictation tablet offline"); t.offline = false; await t.waitForFunction((w) => [...document.querySelectorAll("textarea")].some((x) => w.some((y) => x.value.includes(y))), WORDS, { timeout: 30_000 }); await fits(t, "dictation tablet listening"); await t.evaluate(() => globalThis.rooms.at(-1).suspend()); await sees(t, /^The microphone stopped/); await sees(t, "Paused. Nothing is being heard"); await press(t, "Go on"); await sees(t, "Listening"); await press(t, "Stop and read it"); await button(t, /^I read it/).waitFor({ timeout: 30_000 }); assert.equal(await t.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage })), "{}"); assert.equal(e.left(), 0); assert.deepEqual(e.wrong, []); step("a lost connection loses no words, and a microphone that is off says so")
}

async function main() {
  const server = process.env.SERVER ?? (await make("my-clinic", "full-ehr")), app = process.env.APP ?? (await make("my-provider-app", "provider-app")), out = join(box, "web")
  if (!process.env.SERVER) await run(server, "npm", "run", "build")
  await run(app, "env", "EXPO_NO_TELEMETRY=1", `EXPO_PUBLIC_SERVER=${CLINIC}/`, "npx", "expo", "export", "--platform", "web", "--output-dir", out, "--clear")
  // A released app takes no address without https, and holds none of the made-up people's words when it is connected.
  let errors = "", child; const begin = async (more = {}) => {
    if (child) await new Promise((d) => { child.once("exit", d); child.kill() })
    child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(WEB)], { cwd: server, env: { ...process.env, NODE_ENV: "production", OPENSAL_SAMPLE: "yes", DATABASE_URL: "", ASSEMBLYAI_API_KEY: "", ...more }, stdio: ["ignore", "ignore", "pipe"] }); child.stderr.on("data", (d) => (errors += d))
    for (let i = 0; ; i++) { try { await fetch(H, { redirect: "manual" }); break } catch { assert.ok(i < 60, "the server did not start"); await new Promise((d) => setTimeout(d, 500)) } }
  }; stop.push(() => child.kill()); await begin()
  const files = createServer((q, r) => { let f = join(out, decodeURIComponent(new URL(q.url, U).pathname)); if (!f.startsWith(out) || !existsSync(f) || statSync(f).isDirectory()) f = join(out, "index.html"); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(PORT); stop.push(() => files.close())
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] }); stop.push(() => browser.close())

  const wrong = [], asked = [], phone = async (width, height, from = browser) => {
    const p = await (await from.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" })).newPage(); p.setDefaultTimeout(15_000); p.on("pageerror", (e) => wrong.push(String(e)))
    await p.route(`${CLINIC}/**`, async (route) => {
      const q = route.request(), cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }; if (q.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors })
      if (p.offline) return route.abort(); asked.push(q.url()); const h = q.headers(); p.session = h.authorization ?? p.session; const r = await fetch(q.url().replace(CLINIC, H), { method: "POST", headers: { "content-type": h["content-type"], ...(h.authorization && { authorization: h.authorization }) }, body: q.postData() }); await route.fulfill({ status: r.status, headers: { ...cors, "content-type": "application/json" }, body: await r.text() })
    }); return p
  }
  const enter = async (p) => { await p.goto(U); await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("made-up"); await press(p, "Continue"); await sees(p, "Check your phone"); await p.locator("input").last().fill("000000"); await press(p, "Continue"); await sees(p, /Those numbers aren’t right/); await p.locator("input").last().fill("402118"); await press(p, "Continue"); await sees(p, /Good morning/) }

  if (process.env.ONLY === "dictation") return dictation({ begin, phone, enter })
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
  await dictation({ begin, phone, enter })
  assert.ok(asked.every((u) => /^https:\/\/clinic\.example\/api\/phone\/(door|records)\/[a-z-]+$/.test(u)), "an address never says who it is about"); assert.deepEqual(wrong, []); assert.ok(!/failed/.test(errors.replace(/phone records\/\S+ failed Error/g, "")), errors)
  console.log("provider-app: connected to the Full EHR, one sign-in and one set of records")
}
try { await main() } finally { for (const s of stop.reverse()) await s(); rmSync(box, { recursive: true, force: true }) }
