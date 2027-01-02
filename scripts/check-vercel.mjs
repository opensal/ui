// Makes an app the way anybody would, puts it on Vercel with `npm run deploy`, and opens a clinic in it with a browser.
//   npm run templates && VERCEL_TOKEN=... VERCEL_PROJECT_ID=... npm run check:vercel
// Use a test project with a test database connected to it: it deploys over what is there. With PLACE=here and TEST_DATABASE_URL it runs the same build on this computer, and tells it what Vercel would.
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { createHmac } from "node:crypto"
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { parseEnv } from "node:util"
import { chromium } from "playwright-core"
import { run } from "./new-app.mjs"

const HERE = process.env.PLACE === "here", DB = process.env.TEST_DATABASE_URL, box = mkdtempSync(join(tmpdir(), "opensal-vercel-")), app = join(box, "my-clinic"), step = (t) => console.log(`  ${t}`), stop = [], PORT = 4397
const PASS = "a long and made-up phrase", OWNER = `olive.${Date.now()}@example.com`, wait = (ms) => new Promise((d) => setTimeout(d, ms)), file = join(app, ".env.local")
const CODE = (secret, at = Date.now()) => { const bits = [...secret].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join(""), key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2))), n = Buffer.alloc(8); n.writeBigUInt64BE(BigInt(Math.floor(at / 30000))); const h = createHmac("sha1", key).update(n).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0") }
let U = `http://localhost:${PORT}`, said = "", child
/** Runs a command and gives back its words. Vercel's own are never printed from here: a log of this check is public. */
const quiet = (cmd, args, env = {}) => new Promise((done) => { const c = spawn(cmd, args, { cwd: app, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] }); let t = ""; c.stdout.on("data", (d) => (t += d)); c.stderr.on("data", (d) => (t += d)); c.on("close", (code) => done({ code, t })) })
async function deploy() {
  if (HERE) {
    if (child) { const over = new Promise((d) => child.once("exit", d)); child.kill(); await over }
    const { toSend } = await import(join(app, "deploy/vercel.mjs")), env = { ...toSend(parseEnv(readFileSync(file, "utf8"))), DATABASE_URL: DB, VERCEL: "1", VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: `localhost:${PORT}`, APP_URL: U }; rmSync(file)
    try { const b = await quiet("npm", ["run", "vercel-build"], env); assert.equal(b.code, 0, b.t) } finally { writeFileSync(file, `${Object.entries(env).filter(([k]) => /^(AUTH_SECRET|OPENSAL_SAMPLE|ALLOW_SIGN_UP|APP_NAME)$/.test(k)).map(([k, v]) => `${k}="${v}"`).join("\n")}\n`) }
    child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { cwd: app, env: { ...process.env, ...env, NODE_ENV: "production" } }); child.stdout.on("data", (d) => (said += d)); child.stderr.on("data", (d) => (said += d)); return healthy()
  }
  const r = await quiet("npm", ["run", "deploy", "--", "--yes"]); assert.equal(r.code, 0, hide(r.t)); U = /It is well: (https:\/\/[\w.-]+)/.exec(r.t)[1]; for (const v of [DB, parseEnv(readFileSync(file, "utf8")).AUTH_SECRET].filter(Boolean)) assert.ok(!r.t.includes(v), "no secret is shown"); await healthy()
}
const hide = (t) => (DB ? t.replaceAll(DB, "…") : t).replace(/postgres\S+/g, "…").split("\n").filter((l) => !/verify-email|token=/.test(l)).slice(-60).join("\n")
async function healthy() { for (let i = 0; i < 60; i++) { try { const r = await fetch(`${U}/api/health`, { signal: AbortSignal.timeout(8000) }); if (r.status === 200) return } catch { /* Not up yet. */ } await wait(500) } assert.fail("it never said that it is well") }
const mail = async () => { for (let i = 0; i < 40; i++) { const t = HERE ? said : (await quiet("npx", ["--yes", "vercel@69.12.0", "logs", "--environment", "production", "--since", "10m", "--json"])).t, l = [...t.matchAll(/https?:\/\/[^\s"\\]+verify-email\?[^\s"\\]+/g)].at(-1)?.[0]; if (l) return l; await wait(3000) } assert.fail("the test email is in the log") }

async function main() {
  if (HERE) assert.ok(DB, "Set TEST_DATABASE_URL")
  if (!HERE && !process.env.VERCEL_ORG_ID) { const r = await fetch(`https://api.vercel.com/v9/projects/${process.env.VERCEL_PROJECT_ID}`, { headers: { authorization: `Bearer ${process.env.VERCEL_TOKEN}` } }); assert.ok(r.ok, `Vercel answered ${r.status}`); process.env.VERCEL_ORG_ID = (await r.json()).accountId }
  await run(box, process.execPath, resolve("cli/opensal.mjs"), "create", "my-clinic", "--template", resolve("dist/templates/full-ehr"), "--host", "vercel", "--name", "Harbor Clinic")
  if (DB) appendFileSync(file, `DATABASE_URL="${DB}"\n`); await deploy(); step("one command, and it says it is well")
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] }); stop.push(() => browser.close())
  const wrong = [], p = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage(); p.setDefaultTimeout(30_000); p.on("pageerror", (e) => wrong.push(String(e))); p.on("console", (m) => { if (/Content Security Policy/i.test(m.text())) wrong.push(m.text()) })
  const button = (name) => p.getByRole("button", { name, exact: true }), tick = () => p.getByRole("switch").or(p.getByRole("checkbox")), code = async (c) => { await p.getByLabel("Number 1").click(); await p.keyboard.type(c) }, path = () => new URL(p.url()).pathname
  await p.goto(`${U}/patients`); assert.equal(path(), "/sign-in", "a stranger sees no patients")
  await p.goto(`${U}/sign-up`); await p.getByLabel("Your name").fill("Olive Owner"); await p.getByLabel("Work email").fill(OWNER); await p.getByLabel("Password").fill(PASS); await tick().first().click(); await button("Create account").click(); await p.getByText(`We sent a link to ${OWNER}`).waitFor()
  const link = await mail(); assert.equal(new URL(link).origin, U, "the link goes to the live address"); const q = await p.context().newPage(); await q.goto(link); await q.getByText("that is your email").waitFor(); await q.close(); await button("Continue").click()
  await p.getByRole("heading", { name: "Add a second step" }).waitFor(); await p.getByRole("radio", { name: /Sign-in app/ }).or(p.getByRole("button", { name: /Sign-in app/ })).first().click(); const shown = p.getByText(/^Or type: /).filter({ hasNotText: "DEMO" }); await shown.waitFor(); const key = (await shown.textContent()).replace("Or type: ", "").replace(/\s/g, "")
  await code(CODE(key)); await button("Continue").click(); await p.getByRole("heading", { name: "Save these codes" }).waitFor(); await tick().first().click(); await button("Continue").click(); await p.getByRole("heading", { name: "About you" }).waitFor(); step("an owner signs up with a proven email and a second step")
  const jar = (await p.context().cookies()).filter((c) => c.name.includes("clinic")); assert.ok(jar.length && jar.every((c) => c.httpOnly && (HERE || c.secure)), "the sign-in cookie is for this site only")
  for (const size of [{ width: 820, height: 1180 }, { width: 390, height: 844 }]) { await p.setViewportSize(size); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `fits at ${size.width}`) }
  if (!HERE) { const r = await fetch(`${U}/api/health`, { method: "POST", body: Buffer.alloc(4_600_000) }); assert.equal(r.status, 413, "Vercel takes less than 4.5 MB, which is why the app says 4"); const ok = await fetch(`${U}/api/health`, { method: "POST", body: Buffer.alloc(4_000_000) }); assert.notEqual(ok.status, 413) }
  // Taking the switches away and deploying again closes the door.
  writeFileSync(file, readFileSync(file, "utf8").replace(/^(ALLOW_SIGN_UP)=.*$/gm, "$1=")); await deploy(); await p.context().clearCookies(); await p.goto(`${U}/sign-up`); assert.equal(path(), "/sign-in", "nobody can make a clinic any more"); step("ALLOW_SIGN_UP taken away: no new clinics")
  await wait(31_000 - (Date.now() % 30_000)); await p.goto(`${U}/sign-in`); assert.match(await p.title(), /Harbor Clinic/); await p.getByLabel("Work email").fill(OWNER); await p.getByLabel("Password").fill(PASS); await button("Continue").click(); await p.getByLabel("Number 1").waitFor(); const answer = p.waitForResponse((r) => r.url().includes("/api/auth/two-factor/verify-totp")); await code(CODE(key)); await button("Continue").click(); assert.equal((await answer).status(), 200); step("after a new version the account is still there, with both steps")
  assert.deepEqual(wrong, [])
}
let failed = false
try { await main() } catch (e) { failed = true; console.error(hide(String(e.stack))); if (said) console.error(hide(said)) } finally { child?.kill(); for (const s of stop.reverse()) try { await s() } catch (e) { console.error(e.message) } rmSync(box, { recursive: true, force: true }) }
if (failed) process.exit(1); console.log(HERE ? "vercel: the same build, used in a browser here" : "vercel: made, deployed with one command, and used in a browser"); process.exit(0)
