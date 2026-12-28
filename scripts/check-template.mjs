// Makes a real app from each template the way anybody would, builds it, and works in it with a browser at three sizes.
//   npm run templates && npm run check:template        (or `npm run check:template web-base`)
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { chromium } from "playwright-core"
import { run } from "./new-app.mjs"

const PORT = 4391, U = `http://localhost:${PORT}`, wants = process.argv[2] ? [process.argv[2]] : ["web", "web-base"]
const SIZES = { desktop: { width: 1440, height: 900 }, tablet: { width: 834, height: 1112 }, phone: { width: 390, height: 844 }, small: { width: 320, height: 640 } }
const button = (p, name, more) => p.getByRole("button", { name, ...more }), said = (p, text) => p.getByText(text).first().waitFor()

async function signIn(p) {
  await p.goto(`${U}/calendar`); await p.waitForURL(/\/sign-in/)
  await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("made-up"); await button(p, "Continue").click()
  await p.getByLabel("Number 1").click(); await p.keyboard.type("402118"); await button(p, "Continue").click(); await button(p, /Main Street/).click(); await p.waitForURL((u) => !u.pathname.startsWith("/sign-in")); await p.goto(U); await p.getByRole("heading", { name: /Good morning/ }).waitFor()
}
async function fits(p, where) { const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); assert.ok(wide <= 0, `${where} is ${wide} pixels too wide`) }
async function work(browser, size) {
  const context = await browser.newContext({ viewport: SIZES[size], reducedMotion: "reduce", hasTouch: size !== "desktop" }), p = await context.newPage(), wrong = []
  // A blocked script or style shows up here too, so this also checks the page's security policy.
  p.on("pageerror", (e) => wrong.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) wrong.push(m.text()) })
  await signIn(p); await fits(p, `${size}: my day`); await button(p, "Front desk").click(); await fits(p, `${size}: front desk`); await button(p, "The clinic").click(); await fits(p, `${size}: the clinic`)
  await p.goto(`${U}/forms/sign/D-3308`); await p.getByRole("heading", { name: "Consent to a knee injection" }).waitFor(); await fits(p, `${size}: signing`)
  await p.goto(`${U}/billing`); await said(p, "not in this version yet"); const missing = await p.goto(`${U}/nothing-here`); assert.equal(missing.status(), 404); await said(p, "There is nothing here"); await fits(p, `${size}: nothing here`)
  if (size === "desktop") {
    await p.goto(U); await p.waitForTimeout(500); await p.keyboard.press("Control+k"); await p.getByPlaceholder(/A patient/).fill("esme"); await p.getByRole("dialog").getByText("DEMO-0029").waitFor(); await p.keyboard.press("Escape")
    await button(p, "Front desk").click(); await button(p, "Check in Maya Placeholder").click(); await button(p, "Next: insurance").click(); await said(p, "Check the name and birth date first"); await p.getByRole("switch").first().click()
    for (const n of ["insurance", "forms", "payment", "done"]) await button(p, `Next: ${n}`).click()
    await button(p, "Finish check-in").click(); await said(p, "Maya Placeholder is checked in"); await button(p, /Room 3/).click(); await p.getByRole("dialog").getByRole("button", { name: /Maya/ }).click(); await said(p, "Maya Placeholder is in room 3")
    await button(p, "Check out Finn Mockup").click(); await button(p, "Finish").click(); await said(p, "Finn Mockup is checked out"); await p.reload(); await button(p, "Front desk").click(); assert.equal(await button(p, "Check out Finn Mockup").count(), 0, "it is still so after a reload")
    await p.goto(`${U}/forms/sign/D-3308`); const finish = button(p, "Finish"); assert.ok(await finish.isDisabled()); await button(p, "Initial here").click(); await button(p, "Type", { exact: true }).click(); await p.getByLabel("Your full name").fill("Dr. Test"); await p.getByRole("checkbox").click(); await button(p, "Use this signature").click(); await button(p, "Proof of signing").waitFor(); await finish.click(); await p.waitForURL(`${U}/`)
    await button(p, /Dr\. Test/).click(); await button(p, "Sign out").click(); await p.waitForURL(/\/sign-in/); await p.goto(U); assert.match(p.url(), /\/sign-in/, "signed out means out")
  }
  assert.deepEqual(wrong, [], size); await context.close()
}
async function served(app, env, use) {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { cwd: app, stdio: "ignore", env: { ...process.env, ...env } })
  try { for (let i = 0; ; i++) { try { await fetch(U, { redirect: "manual" }); break } catch { assert.ok(i < 60, "the app did not start"); await new Promise((d) => setTimeout(d, 500)) } } await use() } finally { child.kill(); await new Promise((d) => child.once("exit", d)) }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
try {
  for (const target of wants) {
    const box = mkdtempSync(join(tmpdir(), "opensal-app-")), app = join(box, "my-clinic"), tool = resolve("cli/opensal.mjs")
    await run(box, process.execPath, tool, "create", "my-clinic", "--template", resolve("dist/templates/full-ehr"), "--target", target); await run(app, "npm", "run", "typecheck"); await run(app, "npm", "run", "build")
    // The sample sign-in and the made-up people must never answer in a real deployment by accident.
    await served(app, { NODE_ENV: "production", OPENSAL_SAMPLE: "" }, async () => { const p = await browser.newPage(); await p.goto(`${U}/sign-in`); if (await p.getByLabel("Work email").count()) { await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("x"); await button(p, "Continue").click(); await p.waitForTimeout(800) } await p.goto(U); assert.equal(await p.getByText("Rowan Sample").count(), 0, "production shows no sample without being asked to"); await p.close() })
    await served(app, { NODE_ENV: "production", OPENSAL_SAMPLE: "yes" }, async () => { for (const size of Object.keys(SIZES)) await work(browser, size) })
    await run(app, process.execPath, tool, "status", "--strict"); rmSync(box, { recursive: true, force: true }); console.log(`full-ehr, ${target}: made, typed, built, and used at ${Object.keys(SIZES).length} sizes`)
  }
} finally { await browser.close() }
