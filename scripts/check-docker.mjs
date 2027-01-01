// Makes an app the way anybody would, puts it in Docker with `npm run deploy`, and opens a clinic in it with a browser.
//   npm run templates && npm run check:docker
// It needs Docker. With PLACE=here it runs the same built files without Docker, on a Postgres of its own in DATABASE_URL.
import assert from "node:assert/strict"
import { execFileSync, spawn } from "node:child_process"
import { createHmac } from "node:crypto"
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { chromium } from "playwright-core"
import { run } from "./new-app.mjs"

const HERE = process.env.PLACE === "here", U = "http://localhost:3000", box = mkdtempSync(join(tmpdir(), "opensal-docker-")), app = join(box, "my-clinic"), step = (t) => console.log(`  ${t}`), stop = []
const PASS = "a long and made-up phrase", OWNER = "olive.owner@example.com", wait = (ms) => new Promise((d) => setTimeout(d, ms))
const CODE = (secret, at = Date.now()) => { const bits = [...secret.replace(/\s/g, "")].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join(""), key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2))), n = Buffer.alloc(8); n.writeBigUInt64BE(BigInt(Math.floor(at / 30000))); const h = createHmac("sha1", key).update(n).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0") }
const compose = (...a) => execFileSync("docker", ["compose", "--env-file", ".env.local", ...a], { cwd: app, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
const settings = () => Object.fromEntries(readFileSync(join(app, ".env.local"), "utf8").split("\n").filter((l) => /^[A-Z]/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]))
const healthy = async (want = 200) => { for (let i = 0; i < 60; i++) { try { const r = await fetch(`${U}/api/health`, { signal: AbortSignal.timeout(8000) }); if (r.status === want) return r.json() } catch { /* Not up yet. */ } await wait(500) } assert.fail(`the health page never said ${want}`) }

let said = "", child
const words = () => (HERE ? said : compose("logs", "--no-log-prefix", "app"))
/** The same files and the same start as in the image. */
async function deploy() {
  if (!HERE) return void (await run(app, "npm", "run", "deploy"))
  await run(app, "env", "BUILD_FOR=docker", "npm", "run", "build"); const to = join(box, "image"); cpSync(join(app, ".next/standalone"), to, { recursive: true }); cpSync(join(app, ".next/static"), join(to, ".next/static"), { recursive: true }); cpSync(join(app, "db"), join(to, "db"), { recursive: true }); again(to)
}
function again(to = join(box, "image")) { const line = /^CMD \["sh", "-c", (".*")\]$/m.exec(readFileSync(join(app, "Dockerfile"), "utf8"))[1]; child = spawn("sh", ["-c", JSON.parse(line)], { cwd: to, env: { PATH: process.env.PATH, NODE_ENV: "production", PORT: "3000", HOSTNAME: "0.0.0.0", ...settings(), DATABASE_URL: process.env.DATABASE_URL } }); child.stdout.on("data", (d) => (said += d)); child.stderr.on("data", (d) => (said += d)) }
async function restart() { if (!HERE) return void compose("up", "--detach", "--wait", "--force-recreate", "app"); const over = new Promise((d) => child.once("exit", d)); child.kill(); await over; again() }

async function main() {
  await run(box, process.execPath, resolve("cli/opensal.mjs"), "create", "my-clinic", "--template", resolve("dist/templates/full-ehr"), "--host", "docker", "--name", "Harbor Clinic")
  stop.push(() => (HERE ? child?.kill() : compose("down", "--volumes", "--rmi", "local"))); await deploy(); assert.deepEqual(await healthy(), { ok: true }); step("one command, and it says it is well")
  if (!HERE) {
    const id = compose("ps", "-q", "app").trim(), image = execFileSync("docker", ["inspect", "-f", "{{.Image}}", id], { encoding: "utf8" }).trim(), secret = settings(); assert.notEqual(compose("exec", "-T", "app", "id", "-u").trim(), "0", "it never runs as root")
    assert.throws(() => compose("exec", "-T", "app", "sh", "-c", "echo x > /app/server.js"), "it can't change itself"); assert.match(compose("port", "app", "3000"), /^127\.0\.0\.1:/, "only this computer reaches it"); const open = JSON.parse(execFileSync("docker", ["inspect", "-f", "{{json .NetworkSettings.Ports}}", compose("ps", "-q", "db").trim()], { encoding: "utf8" })); assert.ok(Object.values(open).every((x) => !x?.length), `nobody outside reaches the database: ${JSON.stringify(open)}`)
    const made = execFileSync("docker", ["history", "--no-trunc", image], { encoding: "utf8" }) + execFileSync("docker", ["inspect", image], { encoding: "utf8" }); for (const k of ["DB_PASSWORD", "AUTH_SECRET"]) { assert.ok(!made.includes(secret[k]), `${k} is not in the image`); assert.equal(compose("exec", "-T", "app", "sh", "-c", `grep -rl ${secret[k]} /app || true`).trim(), "", `${k} is in no file of the image`) }
    assert.equal(compose("exec", "-T", "app", "find", "/app", "-name", ".env*").trim(), "", "no settings file is in the image"); step("not as root, nothing open to the outside, and no secret in the image")
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] }); stop.push(() => browser.close())
  const wrong = [], p = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage(); p.setDefaultTimeout(20_000); p.on("pageerror", (e) => wrong.push(String(e))); p.on("console", (m) => { if (/Content Security Policy/i.test(m.text())) wrong.push(m.text()) })
  const button = (name) => p.getByRole("button", { name, exact: true }), tick = () => p.getByRole("switch").or(p.getByRole("checkbox")), code = async (c) => { await p.getByLabel("Number 1").click(); await p.keyboard.type(c) }
  await p.goto(`${U}/patients`); assert.equal(new URL(p.url()).pathname, "/sign-in", "a stranger sees no patients")
  await p.goto(`${U}/sign-up`); await p.getByLabel("Your name").fill("Olive Owner"); await p.getByLabel("Work email").fill(OWNER); await p.getByLabel("Password").fill(PASS); await tick().first().click(); await button("Create account").click(); await p.getByText(`We sent a link to ${OWNER}`).waitFor()
  let link; for (let i = 0; !link && i < 40; i++) { link = words().match(/http\S+verify-email\S+/)?.[0]; if (!link) await wait(250) } assert.ok(link, "the test email is in the log"); const q = await p.context().newPage(); await q.goto(link); await q.getByText("that is your email").waitFor(); await q.close(); await button("Continue").click()
  await p.getByRole("heading", { name: "Add a second step" }).waitFor(); await p.getByRole("radio", { name: /Sign-in app/ }).or(p.getByRole("button", { name: /Sign-in app/ })).first().click(); const shown = p.getByText(/^Or type: /).filter({ hasNotText: "DEMO" }); await shown.waitFor(); const key = (await shown.textContent()).replace("Or type: ", "").replace(/\s/g, "")
  await code(CODE(key)); await button("Continue").click(); await p.getByRole("heading", { name: "Save these codes" }).waitFor(); await tick().first().click(); await button("Continue").click(); await p.getByRole("heading", { name: "About you" }).waitFor(); step("an owner signs up with a proven email and a second step")
  // The next clock step, because a code works once.
  await p.context().clearCookies(); await restart(); await healthy(); assert.match(words(), /Nothing new/, "the tables are made once"); await wait(31_000 - (Date.now() % 30_000)); await p.goto(`${U}/sign-in`); assert.match(await p.title(), /Harbor Clinic/); await p.getByLabel("Work email").fill(OWNER); await p.getByLabel("Password").fill(PASS); await button("Continue").click(); await p.getByLabel("Number 1").waitFor(); await code(CODE(key)); await button("Continue").click(); await p.getByRole("heading", { name: "About you" }).waitFor(); step("after a restart the account is still there")
  for (const size of [{ width: 820, height: 1180 }, { width: 390, height: 844 }]) { await p.setViewportSize(size); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `fits at ${size.width}`) }
  if (!HERE) { compose("stop", "db"); assert.deepEqual(await healthy(503), { ok: false }); compose("start", "db"); await healthy(); step("without its database it says so, and comes back by itself") }
  // Real patients: without the word for a test app, made-up people are off.
  const at = join(app, ".env.local"); writeFileSync(at, readFileSync(at, "utf8").replace(/^(OPENSAL_SAMPLE|ALLOW_SIGN_UP)=yes$/gm, "$1=")); await restart(); await healthy(); await p.context().clearCookies(); await p.goto(`${U}/sign-up`); assert.equal(new URL(p.url()).pathname, "/sign-in", "nobody can make a clinic any more"); assert.equal(await p.getByText(/made-up people/).count(), 0); step("both test settings off: no new clinics")
  assert.deepEqual(wrong, [])
}
let failed = false
try { await main() } catch (e) { failed = true; console.error(e); try { console.error(words().split("\n").filter((l) => !/verify-email|token=/.test(l)).slice(-40).join("\n")) } catch { /* It never started. */ } } finally { for (const s of stop.reverse()) try { await s() } catch (e) { console.error(e.message) } rmSync(box, { recursive: true, force: true }) }
if (failed) process.exit(1); console.log(HERE ? "the built files: used in a browser" : "docker: made, put up with one command, and used in a browser"); process.exit(0)
