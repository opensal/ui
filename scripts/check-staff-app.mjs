// Makes the staff app the way anybody would, bundles it for iPhone, Android and the browser, and works in it at four sizes.
//   npm run templates && npm run check:staff-app
import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { extname, join, resolve } from "node:path"
import { chromium } from "playwright-core"
import { run } from "./new-app.mjs"

const PORT = 4392, U = `http://localhost:${PORT}`, SIZES = { small: [320, 640], phone: [390, 844], tablet: [820, 1180], wide: [1180, 820] }
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".ttf": "font/ttf" }
const box = mkdtempSync(join(tmpdir(), "opensal-staff-")), app = process.env.APP ?? join(box, "staff"), out = join(app, "dist")
const bundle = (platform, env = {}, to = out) => run(app, "env", ...Object.entries({ EXPO_NO_TELEMETRY: "1", ...env }).map(([k, v]) => `${k}=${v}`), "npx", "expo", "export", "--platform", platform, "--output-dir", to)
const button = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" }).last(), press = (p, name) => button(p, name).click(), sees = (p, text) => p.getByText(text).last().waitFor(), tab = (p, name) => p.getByRole("tablist").filter({ hasText: "Calendar" }).getByRole("tab", { name: new RegExp(`^${name}`) }).click()

/** Every address gives the one page back, as a web server for a single-page app does. */
const serve = async (root) => {
  const server = createServer((q, r) => { let f = join(root, decodeURIComponent(new URL(q.url, U).pathname)); if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) f = join(root, "index.html"); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f)) }).listen(PORT)
  await new Promise((done, fail) => server.once("listening", done).once("error", fail)); return () => new Promise((done) => { server.close(done); server.closeAllConnections() })
}
/** Nothing goes past the edge, and nothing that can be pressed is hard to hit. */
async function fits(p, where) {
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150)
  const wrong = await p.evaluate(() => {
    const said = [], w = document.documentElement.clientWidth, slides = (e) => { for (let x = e.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth + 1) return true } return false }
    if (document.documentElement.scrollWidth > w + 1) said.push("the page scrolls sideways")
    for (const e of document.querySelectorAll("button, [role=button], [role=tab], [role=radio], input, textarea, [role=heading], h1, h2")) {
      const r = e.getBoundingClientRect(); if (!r.width || !e.checkVisibility()) continue
      const name = (e.getAttribute("aria-label") ?? e.textContent).slice(0, 40); if ((r.right > w + 1 || r.left < -1) && !slides(e)) said.push(`"${name}" goes past the edge`)
      if (!/^H|heading/.test(`${e.tagName}${e.getAttribute("role")}`) && r.height < 40) said.push(`"${name}" is only ${Math.round(r.height)} high`)
    }
    return said
  })
  if (process.env.LOOK) await p.screenshot({ path: join(process.env.LOOK, `${where.replace(/\W+/g, "-")}.png`) })
  assert.deepEqual(wrong, [], where)
}
const numbers = async (p, code) => { await p.locator("input").last().fill(code) }
async function signIn(p, email = "dr.test@example.com") { await p.goto(U); await button(p, "Continue").waitFor(); await p.getByLabel("Work email").fill(email); await p.getByLabel("Password").fill("made-up"); await press(p, "Continue") }
async function enter(p) { await signIn(p); await sees(p, "Check your phone"); await numbers(p, "402118"); await press(p, "Continue"); await sees(p, "Good morning") }

/** A wrong password and wrong numbers say so, and somebody new makes a second step and keeps their backup codes. */
async function door(p, size) {
  await p.goto(`${U}/patient/rowan`); await button(p, "Continue").waitFor(); assert.equal(await p.getByText("Rowan Sample").count(), 0, "nothing shows before somebody is in"); await fits(p, `${size}: sign in`)
  await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("wrong"); await press(p, "Continue"); await sees(p, "The email or the password isn’t right."); assert.ok(!p.url().includes("wrong"))
  await signIn(p); await sees(p, "Check your phone"); await fits(p, `${size}: the code`); await numbers(p, "000000"); await press(p, "Continue"); await sees(p, /Those numbers aren’t right/)
  await signIn(p, "new@example.com"); await press(p, /^Sign-in app|^A sign-in app/).catch(() => p.getByRole("radio", { name: /app/ }).click()); await fits(p, `${size}: second step`); await press(p, "Continue"); await p.locator("input").last().waitFor(); await numbers(p, "402118"); await press(p, "Continue"); await sees(p, "4K7P-DEMO"); await fits(p, `${size}: backup codes`)
  await press(p, "Continue"); assert.equal(await p.getByText("Good morning").count(), 0, "nobody gets past the codes without keeping them"); await p.getByRole("checkbox").or(p.getByRole("switch")).first().click(); await press(p, "Continue"); await sees(p, "Good morning")
}
/** Every place, and that each fits. */
async function places(p, size) {
  await enter(p); await fits(p, `${size}: today`); await tab(p, "Patients"); await button(p, /^Rowan Sample/).waitFor(); await fits(p, `${size}: patients`); await p.getByPlaceholder("Name, birth date or number").fill("0051"); await button(p, /^Rowan Sample/).waitFor({ state: "detached" }); await button(p, /^Ada Example/).waitFor()
  await p.getByPlaceholder("Name, birth date or number").fill("nobody"); await sees(p, /Nobody|No one/); await p.getByPlaceholder("Name, birth date or number").fill(""); await press(p, /^Rowan Sample/); await sees(p, "Allergic to penicillin"); await fits(p, `${size}: chart`)
  if (size === "wide") assert.ok(await button(p, /^Ada Example/).isVisible(), "the list stays beside the chart")
  for (const part of size === "small" || size === "phone" ? ["Problems", "Medicines", "Results", "Visits and notes", "Documents"] : ["Results", "Visits and notes", "Documents"]) { await press(p, new RegExp(`^${part},`)); await p.getByRole("heading", { name: part }).last().waitFor(); await fits(p, `${size}: ${part}`); await press(p, "Back") }
  await press(p, "Write to Rowan Sample"); await sees(p, "Inbox"); await fits(p, `${size}: inbox`); await tab(p, "Calendar"); await sees(p, "Lunch"); await fits(p, `${size}: calendar`); await press(p, /[Nn]ext/); await p.getByText("Lunch").waitFor({ state: "detached" })
  await tab(p, "More"); await fits(p, `${size}: more`); for (const [row, says] of [["Main Street", "Riverside"], ["Passkeys", "Security key"], ["Colors", "Terminal"]]) { await press(p, new RegExp(`^${row}`)); await sees(p, says); await fits(p, `${size}: ${row}`); await press(p, "Back") }
  await press(p, /^Main Street/); await p.getByRole("radio", { name: /^Riverside/ }).click(); await button(p, /^Riverside/).waitFor()
  const page = () => p.evaluate(() => getComputedStyle([...document.querySelectorAll("div")].find((e) => e.className.includes?.("bg-background"))).backgroundColor), was = await page(); await press(p, /^Colors/); await p.getByRole("radio", { name: "Dark", exact: true }).click(); await p.waitForTimeout(200); assert.notEqual(await page(), was, "dark is dark"); await p.getByRole("radio", { name: "This device", exact: true }).click(); await press(p, "Back")
}
/** A critical result needs words and a person, and is gone from today after. */
async function critical(p, size) {
  await tab(p, "Today"); await press(p, /^Potassium 6.2, Rowan Sample/); await button(p, "Acknowledge result").waitFor(); await fits(p, `${size}: result`); await press(p, "Acknowledge result"); await sees(p, "What did you do about it?"); await press(p, "Acknowledge result"); assert.equal(await p.getByText(/^Acknowledged by/).count(), 0, "a critical result needs words")
  await p.getByPlaceholder("For example, called the patient").fill("Called Rowan."); await press(p, "Acknowledge result"); await sees(p, /^Acknowledged by Dr\. Test/); await press(p, "Back to summary"); await sees(p, "Good morning"); await button(p, /^Potassium 6.2/).waitFor({ state: "detached" })
}
/** Nothing is heard before a yes, nothing is signed unread, signing asks who it is, and the lock keeps the words. */
async function visit(p, size) {
  await tab(p, "Today"); await press(p, size === "small" || size === "phone" ? "Open chart" : "Start visit"); if (size === "small" || size === "phone") await press(p, "Start visit"); await button(p, "Rowan said yes").waitFor(); assert.ok(await button(p, "Start listening").isDisabled(), "nothing is heard before a yes"); await fits(p, `${size}: before listening`)
  await press(p, "Rowan said yes"); await press(p, "Start listening"); await sees(p, /do an ECG/); await fits(p, `${size}: listening`); assert.ok(await button(p, "Sign the note").isDisabled()); await press(p, "Stop and read it"); assert.ok(await button(p, "Sign the note").isDisabled(), "what software wrote is read first"); await fits(p, `${size}: the note`)
  const found = p.getByRole("textbox", { name: "What you found" }); await found.fill("Pressure 136/82. No swelling at the ankles.")
  // Nobody touches it for five minutes. The words are still there after.
  await p.clock.fastForward("05:30"); await p.getByRole("dialog", { name: "Locked" }).waitFor(); await sees(p, /nobody touched this for a while/); await fits(p, `${size}: locked`); await p.getByRole("dialog").getByLabel("Password").fill("wrong"); await press(p, "Unlock"); await sees(p, "That password isn’t right."); await p.getByRole("dialog").getByLabel("Password").fill("made-up"); await press(p, "Unlock"); await p.getByRole("dialog", { name: "Locked" }).waitFor({ state: "detached" }); assert.equal(await found.inputValue(), "Pressure 136/82. No swelling at the ankles.")
  for (let n = await p.getByRole("button", { name: /^I read it/ }).count(); n; n = await p.getByRole("button", { name: /^I read it/ }).count()) await p.getByRole("button", { name: /^I read it/ }).first().click()
  await press(p, "Sign the note"); await sees(p, "One more check before you sign the note for Rowan Sample."); await fits(p, `${size}: is it you`); await press(p, "Cancel"); assert.equal(await p.getByText(/^Signed by/).count(), 0, "nothing is signed without a proof"); await press(p, "Sign the note"); await numbers(p, "000000"); await press(p, "Confirm"); await sees(p, /Those numbers aren’t right/); await numbers(p, "402118"); await press(p, "Confirm"); await sees(p, /^Signed by Dr\. Test/)
  await press(p, "Back"); if (size === "small" || size === "phone") await press(p, "Back"); await sees(p, "Good morning")
}
/** A message is sent, a refill is answered by a person, and neither waits any more. */
async function inbox(p, size) {
  await tab(p, "Inbox"); await p.getByPlaceholder("Name or words").waitFor(); await press(p, /^Ada Example.*allergy/); await p.getByLabel("Message to Ada Example").fill("Yes, they go together."); await press(p, /^Send/); await p.getByRole("log").getByText("Yes, they go together.").waitFor(); await fits(p, `${size}: message`); if (size !== "wide") await press(p, "Back to the inbox")
  await press(p, /^Main Street Pharmacy/); await button(p, "Approve").waitFor(); await fits(p, `${size}: refill`); await p.evaluate(() => globalThis.sampleForgetProof()); await press(p, "Approve"); await sees(p, "One more check"); await numbers(p, "402118"); await press(p, "Confirm"); await sees(p, /^Approved by Dr\. Test/); await press(p, "Back"); await tab(p, "Today"); await sees(p, "Good morning"); await button(p, /^Refill for Ada/).waitFor({ state: "detached" })
}
/** With no connection it says so and keeps nothing, and it asks again by itself when the connection is back. */
async function offline(p, size) {
  await tab(p, "Patients"); await button(p, /^Ben Placeholder/).waitFor(); await p.evaluate(() => { globalThis.sampleOffline = true }); await p.context().setOffline(true); await sees(p, /No connection|no connection/); await fits(p, `${size}: offline`); await press(p, /^Ben Placeholder/); await button(p, "Call the clinic").waitFor(); await fits(p, `${size}: a chart offline`); assert.equal(await p.getByText("DEMO-0103").locator("visible=true").count(), size === "wide" ? 1 : 0, "no chart is kept on the device")
  await p.evaluate(() => { globalThis.sampleOffline = false }); await p.context().setOffline(false); await button(p, "Start visit").waitFor(); const kept = await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }) + document.cookie); assert.ok(!/Rowan|Ada|Ben|DEMO|potassium/i.test(kept), `something about a patient is kept: ${kept}`)
}
/** Locking by hand, and somebody else after them. */
async function leave(p) { if (await button(p, "Back").isVisible().catch(() => false)) await press(p, "Back"); await tab(p, "More"); await press(p, "Lock now"); await sees(p, "Dr. Test, you locked this."); await press(p, "Sign in as somebody else"); await button(p, "Use a passkey").waitFor(); assert.equal(await p.getByText("Rowan Sample").count(), 0, "signed out means out") }

/** The pictures of the guide: PICTURES=yes writes them to docs/public/staff. On a phone there is room on top for its clock. */
async function pictures() {
  mkdirSync("docs/public/staff", { recursive: true })
  for (const colorScheme of ["light", "dark"]) for (const [width, height, room] of [[390, 797, 47], [1180, 820, 0]]) {
    const p = await browser.newPage({ viewport: { width, height }, colorScheme, deviceScaleFactor: 2, reducedMotion: "reduce" }); p.setDefaultTimeout(9000)
    const keep = async (name) => { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); const png = (await p.screenshot()).toString("base64"); const webp = await p.evaluate(async ([data, top]) => { const i = new Image(); i.src = `data:image/png;base64,${data}`; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height + top; const x = c.getContext("2d"); x.drawImage(i, 0, top); if (top) x.drawImage(i, 0, 0, i.width, 1, 0, 0, i.width, top); return c.toDataURL("image/webp", 0.86).split(",")[1] }, [png, room * 2]); writeFileSync(`docs/public/staff/${name}-${colorScheme}.webp`, Buffer.from(webp, "base64")) }
    await enter(p); if (!room) { await tab(p, "Patients"); await press(p, /^Rowan Sample/); await sees(p, "Allergic to penicillin"); await keep("tablet"); await p.close(); continue }
    await keep("today"); await tab(p, "Inbox"); await p.getByPlaceholder("Name or words").waitFor(); await keep("inbox"); await tab(p, "Today"); await press(p, "Open chart"); await sees(p, "Allergic to penicillin"); await keep("chart"); await press(p, "Start visit"); await press(p, "Rowan said yes"); await press(p, "Start listening"); await sees(p, /do an ECG/); await p.evaluate(() => { for (const e of document.querySelectorAll("div")) if (e.scrollTop) e.scrollTop = 0 }); await keep("visit"); await p.close()
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
try {
  if (!process.env.APP) await run(box, process.execPath, resolve("cli/opensal.mjs"), "create", "staff", "--template", resolve("dist/templates/staff-app"))
  await run(app, "npm", "run", "typecheck"); await run(app, "npx", "tsc", "--noEmit", "--noUnusedLocals", "--noUnusedParameters")
  // A real app must never answer with the made-up sign-in and the made-up people by accident.
  await bundle("web"); let close = await serve(out); { const p = await browser.newPage(); await p.goto(U); await p.waitForTimeout(1500); if (await p.getByLabel("Work email").count()) { await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("x"); await press(p, "Continue"); await p.waitForTimeout(600) } assert.equal(await p.getByText(/Check your phone|Rowan Sample/).count(), 0, "a real build shows no sample without being asked to"); await p.close() } await close()
  await bundle("web", { EXPO_PUBLIC_SAMPLE: "yes" }); close = await serve(out)
  if (process.env.PICTURES) await pictures()
  for (const size of process.env.SIZE ? process.env.SIZE.split(",") : Object.keys(SIZES)) {
    const [width, height] = SIZES[size], context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", hasTouch: true }), wrong = [], open = async () => { const p = await context.newPage(); p.setDefaultTimeout(9000); await p.clock.install({ time: new Date("2026-12-30T09:28:00") }); p.on("pageerror", (e) => wrong.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/ERR_INTERNET_DISCONNECTED/.test(m.text())) wrong.push(m.text()) }); return p }
    let p = await open(); await door(p, size); await p.close(); p = await open()
    for (const part of [places, critical, visit, inbox, offline, leave]) await part(p, size).catch(async (e) => { await p.screenshot({ path: "/tmp/staff-app-failed.png" }).catch(() => {}); e.message = `${size}, ${part.name}: ${e.message}`; throw e })
    assert.deepEqual(wrong, [], size); await context.close(); console.log(`staff-app: used on ${size}, ${width} by ${height}`)
  }
  await close()
  // The phones themselves: everything an iPhone and an Android phone would be given.
  if (!process.env.APP) for (const platform of ["ios", "android"]) { const to = join(box, platform); await bundle(platform, {}, to); assert.ok(readdirSync(join(to, "_expo/static/js", platform)).length, `${platform} has a bundle`) }
  await run(app, process.execPath, resolve("cli/opensal.mjs"), "status", ...(process.env.APP ? [] : ["--strict"])); console.log("staff-app: made, typed, and bundled for iPhone, Android and the browser")
} finally { await browser.close(); rmSync(box, { recursive: true, force: true }) }
