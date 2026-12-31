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
  // In development the page can be pressed before its script is ready, so this tries again until the next step shows.
  for (let i = 0; !(await p.getByLabel("Number 1").count()); i++) { assert.ok(i < 8, "sign-in never reached the code"); await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("made-up"); await button(p, "Continue").click(); await p.getByLabel("Number 1").waitFor({ timeout: 8000 }).catch(() => {}) }
  await p.getByLabel("Number 1").click(); await p.keyboard.type("402118"); await button(p, "Continue").click(); await button(p, /Main Street/).click(); await p.waitForURL((u) => !u.pathname.startsWith("/sign-in")); await p.goto(U); await p.getByRole("heading", { name: /Good morning/ }).waitFor()
}
/** Pressing Continue before the page's script has loaded must never put a password in the address, where history and logs keep it. */
async function noScript(browser) {
  const p = await browser.newPage({ javaScriptEnabled: false })
  for (const path of ["/sign-in", "/sign-up"]) { await p.goto(U + path); await p.locator("[name=password]").fill("made-up-password"); await p.locator("[name=password]").press("Enter"); await p.waitForTimeout(500); assert.ok(!p.url().includes("made-up"), `${path}: the password is in the address`) }
  await p.close()
}
async function fits(p, where) { await p.evaluate(() => document.fonts.ready); const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); const from = wide > 0 && await p.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).slice(0, 6).map((e) => `${e.tagName} ${e.textContent.trim().slice(0, 40)}`).join("; "))
  assert.ok(wide <= 0, `${where} is ${wide} pixels too wide: ${from}`) }
/** The inbox, the calendar and the records, and that one thing never waits in two places. */
async function day(p) {
  const row = (name) => button(p, name).first(), gone = (name) => p.waitForFunction((n) => ![...document.querySelectorAll("button[aria-label]")].some((b) => b.getAttribute("aria-label").startsWith(n)), name)
  await p.goto(`${U}/inbox`); await row(/^Finn Mockup, Amlodipine/).click(); await button(p, "Approve", { exact: true }).click(); await button(p, "Approve and send").click(); await gone("Finn Mockup, Amlodipine")
  await row(/^Esme Fixture, Can I eat/).click(); await button(p, "Send reply").click(); await gone("Esme Fixture, Can I eat"); await p.goto(`${U}/orders`); await said(p, "Refill sent")
  await p.goto(`${U}/calendar`); await button(p, "Book a visit").click(); await p.getByRole("dialog").getByRole("button", { name: /Iris Trial/ }).click(); await button(p, "Book it").waitFor(); await p.getByRole("group", { name: "Free times" }).getByRole("button").first().click(); await button(p, "Book it").click(); await said(p, "Visit booked")
  await p.goto(`${U}/referrals`); await row(/^Iris Trial/).click(); await button(p, "Sort the pages").click(); const add = button(p, "Add: Latex allergy, itching"); await add.click(); await add.waitFor({ state: "detached" }); await p.goto(`${U}/patients/iris?tab=allergies`); await said(p, "Latex")
}
/** Dates are typed or picked in our own fields, and a birthday says the age. */
async function dates(p, size) {
  const born = p.getByLabel("Date of birth", { exact: true }), open = p.getByRole("button", { name: /^Date of birth, open the calendar/ })
  await p.goto(`${U}/patients`); await button(p, "Add a patient").first().click(); await born.fill("14/03/1968"); await said(p, "There is no month 14"); await born.fill(""); await open.click()
  const d = p.getByRole("dialog", { name: "Date of birth" }); await d.getByRole("button", { name: "1968", exact: true }).click(); await d.getByRole("button", { name: "March 1968" }).click(); await d.locator("[data-day='1968-03-14']").click(); await said(p, /^14 March 1968, \d+ years old/); await d.waitFor({ state: "detached" }); assert.equal(await born.inputValue(), "03/14/1968"); await fits(p, `Add a patient, ${size}`); if (process.env.LOOK) await p.screenshot({ path: `${process.env.LOOK}/add-${size}.png` })
  await p.goto(`${U}/team/invite`); if (await p.getByLabel("First day", { exact: true }).count()) assert.equal(await p.getByLabel("First day", { exact: true }).inputValue(), "01/05/2027")
}
/** The way to the money: a claim put right and sent, a plan changed, an enrollment sent, and settings kept. */
async function money(p) {
  const press = (n) => button(p, n, { exact: true }).last().click()
  await p.goto(`${U}/insurance/patient/rowan`); await press("Edit the plan"); await p.getByLabel("Group number").fill("EX-9"); await press("Save"); await p.getByRole("dialog").waitFor({ state: "hidden" }); await p.reload(); await said(p, "EX-9")
  await p.goto(`${U}/insurance?tab=enrollments`); assert.ok(!(await p.content()).includes("000006789"), "a tax ID stays on the server"); await press("New enrollment"); await press("Next"); await p.getByRole("combobox", { name: "Insurer" }).click(); await p.getByRole("option", { name: "Demo Mutual" }).click(); await p.getByRole("checkbox", { name: "Payment reports" }).click(); await press("Next"); await press("Next"); assert.ok(await button(p, "Send", { exact: true }).last().isDisabled(), "nobody said yes yet"); await p.getByRole("dialog").getByRole("switch").click(); await press("Send"); await p.getByRole("dialog").waitFor({ state: "hidden" })
  await p.goto(`${U}/account?page=clinic`); await p.getByLabel("Clinic name").fill("Harbor Clinic"); await press("Save changes"); await said(p, "Changes saved"); await p.goto(`${U}/billing`); await said(p, "Harbor Clinic, "); await p.goto(`${U}/account?page=clinic`); await p.getByLabel("Clinic name").fill("Example Clinic"); await press("Save changes"); await said(p, "Changes saved")
  const pdf = await p.request.get(`${U}/api/invoice/1047`); assert.equal(pdf.headers()["content-type"], "application/pdf"); assert.equal((await p.request.get(`${U}/pay/not-a-code`)).status(), 404)
}
/** One whole visit. It also checks what must never be possible: an unsafe order without a reason, and closing while something is open. */
async function visit(p) {
  const step = (n) => button(p, n).click(), found = p.getByLabel("Test, medication, imaging or referral")
  await p.goto(U); await p.getByRole("link", { name: "Open visit" }).click(); await p.getByRole("dialog").waitFor(); assert.ok(await button(p, "Close visit").isDisabled())
  await p.getByLabel("Blood pressure").fill("92/148"); await step("Save vitals"); await said(p, "Write it like 120/80"); await p.getByLabel("Blood pressure").fill("148/92"); await step("Save vitals"); await p.getByText(/^Saved \d/).first().waitFor()
  for (const n of ["Mark allergies reviewed", "Mark medications reviewed"]) { await step(n); await button(p, n).waitFor({ state: "detached" }) }
  await step(/Critical result acknowledged/); assert.ok(await button(p, "Acknowledge result").isDisabled(), "a critical result needs words"); await p.getByLabel("What you did, and who you told").fill("Repeat ordered, patient told."); await step("Acknowledge result"); await p.getByText("Nobody has acknowledged it").first().waitFor({ state: "detached" })
  await step("2. Note"); await p.getByLabel("History").fill("Written by a person."); await step("Sign the note"); await said(p, "Once signed"); await button(p, "Sign the note").last().click(); await said(p, "Note signed")
  await step("3. Plan"); await found.fill("ibuprofen 600"); await button(p, /^Ibuprofen 600/).click(); assert.ok(await button(p, "Order it anyway").isDisabled(), "a warning needs a reason"); await step("Do not order")
  await step("Sign 4 orders"); await button(p, "Sign orders", { exact: true }).click(); await said(p, "4 signed")
  await step("4. Wrap-up"); await button(p, "Confirm", { exact: true }).click(); await button(p, "Confirm", { exact: true }).waitFor({ state: "detached" }); await step("99214"); await step("Use this level"); await button(p, "Use this level").waitFor({ state: "detached" }); await step("Close visit"); await button(p, "Close visit").last().click(); await said(p, "Visit closed")
  await step("Close the chart"); await button(p, "Close the chart").waitFor({ state: "detached" }); await p.getByRole("heading", { name: "Good morning" }).waitFor()
}
/** The colors somebody picks are there again on the next page, and nothing else moves. */
async function colors(p) {
  const html = p.locator("html"), pick = (n) => p.getByRole("group", { name: "Color theme" }).getByRole("button", { name: n }).click(), page = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor), look = "/account?page=profile"
  await p.goto(U + look); const usual = await page(); await pick("Editorial"); await p.waitForFunction(() => document.documentElement.dataset.theme === "editorial"); const chosen = await page(); assert.notEqual(chosen, usual)
  for (const path of ["/", "/billing", look]) { await p.goto(U + path); assert.equal(await html.getAttribute("data-theme"), "editorial", path); assert.equal(await page(), chosen, path); await fits(p, `Editorial: ${path}`); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/editorial${path.replace(/\W/g, "-")}.png` }) }
  await p.emulateMedia({ colorScheme: "dark" }); await pick("Terminal"); await p.waitForFunction(() => document.documentElement.classList.contains("dark") && document.documentElement.dataset.theme === "terminal"); if (process.env.SHOTS) { for (const path of ["/", "/patients/esme", "/calendar", "/billing", look]) { await p.goto(U + path); await p.waitForTimeout(700); await p.screenshot({ path: `${process.env.SHOTS}/terminal${path.replace(/\W/g, "-")}.png` }) } }
  await pick("Default"); await p.waitForFunction(() => !document.documentElement.dataset.theme || document.documentElement.dataset.theme === "default"); await p.emulateMedia({ colorScheme: "light" })
}
async function work(browser, size) {
  const context = await browser.newContext({ viewport: SIZES[size], reducedMotion: "reduce", hasTouch: size !== "desktop" }), p = await context.newPage(), wrong = []
  // A blocked script or style shows up here too, so this also checks the page's security policy.
  p.on("pageerror", (e) => wrong.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) wrong.push(m.text()) })
  await signIn(p); await fits(p, `${size}: my day`); await button(p, "Front desk").click(); await fits(p, `${size}: front desk`); await button(p, "The clinic").click(); await fits(p, `${size}: the clinic`)
  await p.goto(`${U}/forms/sign/D-3308`); await p.getByRole("heading", { name: "Consent to a knee injection" }).waitFor(); await fits(p, `${size}: signing`)
  const missing = await p.goto(`${U}/nothing-here`); assert.equal(missing.status(), 404); await said(p, "There is nothing here"); await fits(p, `${size}: nothing here`)
  for (const path of ["/team", "/team/invite", "/patients", "/calendar", "/inbox", "/orders", "/referrals", "/forms", "/telehealth", "/telehealth/room/maya", "/billing", "/billing?tab=payments", "/billing/new?patient=rowan", "/billing/1047", "/insurance", "/insurance?tab=coverage", "/insurance?tab=providers", "/insurance?tab=enrollments", "/insurance/patient/rowan", "/reports", ...["profile", "security", "notifications", "clinic", "staff", "services", "hours", "templates", "connections", "log"].map((x) => `/account?page=${x}`)]) { await p.goto(U + path); await p.getByRole("heading", { level: 1 }).waitFor(); await fits(p, `${size}: ${path}`) }
  for (const tab of ["summary", "review", "results", "trends", "problems", "medications", "orders", "notes", "allergies", "vaccines", "documents", "appointments", "details", "bills", "visit", "visit&step=2", "visit&step=3", "visit&step=4"]) { await p.goto(`${U}/patients/esme?tab=${tab}`); await p.getByRole("dialog").getByRole("region").first().waitFor(); await fits(p, `${size}: chart, ${tab}`) }
  if (size === "desktop") {
    await day(p); await dates(p, size); await visit(p); await money(p); await colors(p)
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
async function served(app, env, use, how = "start") {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", how, "-p", String(PORT)], { cwd: app, stdio: "ignore", env: { ...process.env, ...env } })
  try { for (let i = 0; ; i++) { try { await fetch(U, { redirect: "manual" }); break } catch { assert.ok(i < 60, "the app did not start"); await new Promise((d) => setTimeout(d, 500)) } } await use() } finally { child.kill(); await new Promise((d) => child.once("exit", d)) }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] })
try {
  for (const target of wants) {
    const box = mkdtempSync(join(tmpdir(), "opensal-app-")), app = join(box, "my-clinic"), tool = resolve("cli/opensal.mjs")
    await run(box, process.execPath, tool, "create", "my-clinic", "--template", resolve("dist/templates/full-ehr"), "--target", target); await run(app, "npm", "run", "typecheck"); await run(app, "npx", "tsc", "--noEmit", "--noUnusedLocals", "--noUnusedParameters"); await run(app, "npm", "run", "build")
    // The sample sign-in and the made-up people must never answer in a real deployment by accident.
    await served(app, { NODE_ENV: "production", OPENSAL_SAMPLE: "" }, async () => { const p = await browser.newPage(); await p.goto(`${U}/sign-in`); if (await p.getByLabel("Work email").count()) { await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("x"); await button(p, "Continue").click(); await p.waitForTimeout(800) } await p.goto(U); assert.equal(await p.getByText("Rowan Sample").count(), 0, "production shows no sample without being asked to"); await p.close() })
    await served(app, { NODE_ENV: "production", OPENSAL_SAMPLE: "yes" }, async () => { await noScript(browser); for (const size of Object.keys(SIZES)) await work(browser, size) })
    // `npm run dev` is the first thing somebody runs. It is stricter about routes than a build, so it is checked too.
    await served(app, { NODE_ENV: "development" }, async () => {
      const p = await browser.newPage(), dialog = p.getByRole("dialog"); p.setDefaultTimeout(60_000)
      for (const path of ["/sign-up", "/join/none", "/visit/none", "/pay/none"]) await p.goto(`${U}${path}`)
      await p.goto(`${U}/sign-in`); await p.getByLabel("Work email").waitFor(); await p.waitForLoadState("networkidle"); await signIn(p)
      await p.getByRole("link", { name: "Open visit" }).first().click(); await dialog.waitFor(); await p.keyboard.press("Escape"); await dialog.waitFor({ state: "detached" }); assert.equal(new URL(p.url()).pathname, "/", "closing a chart goes back to the page behind it"); await p.close()
    }, "dev")
    await run(app, process.execPath, tool, "status", "--strict"); rmSync(box, { recursive: true, force: true }); console.log(`full-ehr, ${target}: made, typed, built, and used at ${Object.keys(SIZES).length} sizes`)
  }
} finally { await browser.close() }
