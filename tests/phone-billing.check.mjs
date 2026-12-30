// Insurance and claims on a phone and a tablet: everything fits, every panel opens, nothing gets lost, and nothing goes out by itself.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

let app
before(async () => { app = await openApp() })
after(() => app?.close())
const open = async (screen, options) => { const p = await app.page(`/?screen/${screen}`, options); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); p.on("console", (m) => m.type() === "error" && p.wrong.push(m.text())); return p }
const press = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" }).last().click(), pick = async (p, field, choice) => { await p.getByRole("combobox", { name: field }).last().click(); await p.getByRole("radio", { name: choice, exact: true }).last().click() }
const sent = (p) => p.evaluate(() => globalThis.lastSent ?? ""), down = (p, no = true) => p.evaluate((v) => { globalThis.serverDown = v }, no), has = (p, words) => p.getByText(words).last().waitFor(), sheet = (p) => p.getByRole("dialog"), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }
/** What is wider than the window, cut off in its box, or has two lines where a button has one. */
const fits = (p) => p.evaluate(() => {
  const out = [], w = document.documentElement.clientWidth, seen = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== "hidden" }, slides = (e) => { for (let x = e.parentElement; x; x = x.parentElement) if (["auto", "scroll"].includes(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 1) return true; return false }
  if (document.documentElement.scrollWidth > w) out.push("the page scrolls sideways")
  for (const e of document.querySelectorAll('[role="button"], button, input, textarea, [role="combobox"], [role="heading"]')) { if (!seen(e) || slides(e)) continue; const r = e.getBoundingClientRect(); if (r.left < -1 || r.right > w + 1) out.push(`outside: ${e.getAttribute("aria-label") ?? e.textContent}`) }
  for (const e of document.querySelectorAll("input")) if (seen(e) && e.value && e.scrollWidth > e.clientWidth + 1) out.push(`cut off: ${e.getAttribute("aria-label")} ${e.value}`)
  return out
})
const small = (p) => p.evaluate(() => [...document.querySelectorAll('[role="button"], button, input, textarea, [role="combobox"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="link"]')].filter((e) => e.getBoundingClientRect().height && e.getBoundingClientRect().height < 32 && !/What goes in it$/.test(e.getAttribute("aria-label") ?? "")).map((e) => e.getAttribute("aria-label") ?? e.textContent))
const nameless = (p) => p.evaluate(() => [...document.querySelectorAll('input, textarea, [role="button"], button, [role="radio"], [role="switch"], [role="combobox"]')].filter((e) => !(e.getAttribute("aria-label") || e.textContent.trim())).length)
const SIZES = [[320, 640], [390, 844], [820, 1180], [1180, 820]]
const look = async (p, where) => { await p.waitForTimeout(60); assert.deepEqual(await fits(p), [], where); assert.deepEqual(await small(p), [], `${where}: big enough to press`); assert.equal(await nameless(p), 0, `${where}: everything has a name`) }

test("the patient's insurance fits, with every panel, on small and large phones and on tablets", async () => {
  for (const [width, height] of SIZES) {
    const p = await open("patientinsurance", { viewport: { width, height } }), at = (n) => `${width} ${n}`; await look(p, at("profile"))
    for (const n of ["Edit the plan", "Edit who holds the plan", "Add an approval or referral", "Edit Approval A-1182", "Change who pays first", "Add a plan"]) { await press(p, n); await sheet(p).waitFor(); await look(p, at(n)); await press(p, "Close"); await sheet(p).waitFor({ state: "detached" }) }
    await done(p)
  }
})
test("the provider profile fits, with every part and every panel", async () => {
  const PANELS = { "Who it is": ["Edit who it is", "Edit specialties", "Edit the contact", "Edit CAQH"], Licenses: ["Add a license", "Edit State license"], Places: ["Add a place", "Edit Main Street", "Add a hospital"], "Billing and bank": ["Edit billing"], Insurers: ["Add an insurer", "Edit Medicare"], "Liability insurance": ["Add a policy", "Edit Example Liability"], "Training and work": ["Add training or work", "Edit Example Clinic"], Questions: ["Edit the answers"], Papers: [], Overview: [] }
  for (const [width, height] of SIZES) {
    const p = await open("providerinsurance", { viewport: { width, height } }), wide = width >= 760; await look(p, `${width} parts`)
    for (const [part, panels] of Object.entries(PANELS)) {
      await p.getByRole("button", { name: new RegExp(`^${part}(,|$)`) }).first().click(); await look(p, `${width} ${part}`)
      for (const n of panels) { await press(p, n); await sheet(p).waitFor(); await look(p, `${width} ${n}`); await press(p, "Close"); await sheet(p).waitFor({ state: "detached" }) }
      if (!wide) await press(p, "All parts")
    }
    await done(p)
  }
})
test("enrollments and the claim form fit, in light and dark", async () => {
  for (const [width, height] of SIZES) for (const colorScheme of ["light", "dark"]) {
    const p = await open("providerenrollment", { viewport: { width, height }, colorScheme }); await look(p, `${width} list`); await p.getByRole("button", { name: /^Sample Health, Payment/ }).click(); await look(p, `${width} detail`); if (width < 940) await press(p, "All enrollments")
    await p.getByRole("tab", { name: "By insurer" }).click(); await look(p, `${width} by insurer`); await done(p)
    const c = await open("cmsform", { viewport: { width, height }, colorScheme }), parts = await c.getByRole("tablist", { name: "Parts of the form" }).getByRole("tab").count(); assert.equal(parts, width < 700 ? 6 : 0)
    for (let i = 0; i < Math.max(1, parts); i++) { if (parts) await c.getByRole("tablist", { name: "Parts of the form" }).getByRole("tab").nth(i).click(); await look(c, `${width} claim part ${i}`) }
    await press(c, "See all"); await look(c, `${width} checks`); await press(c, "Close"); await c.getByRole("tab", { name: "Electronic" }).click(); await look(c, `${width} electronic`); await done(c)
  }
})

test("a plan that wasn't saved keeps every word, and a wrong day is no day", async () => {
  const p = await open("patientinsurance"), save = p.getByRole("button", { name: "Save", exact: true }), field = (n) => sheet(p).getByLabel(n, { exact: true })
  await press(p, "Add a plan"); assert.ok(await save.isDisabled()); await field("Insurer").fill("Demo Mutual"); await field("Member number").fill("DM 1"); const from = field("Counts from"); await from.pressSequentially("02302026"); assert.equal(await from.inputValue(), "02/30/2026"); await has(p, "February 2026 has 28 days."); assert.ok(await save.isDisabled())
  await from.fill(""); await from.pressSequentially("01012026"); await field("Ends").pressSequentially("12312025"); await has(p, "This is before the first day"); assert.ok(await save.isDisabled()); await field("Ends").fill(""); await down(p); await save.click(); await has(p, "It was not saved. Try again."); assert.equal(await field("Insurer").inputValue(), "Demo Mutual"); assert.equal(await from.inputValue(), "01/01/2026")
  await down(p, false); await save.click(); await sheet(p).waitFor({ state: "detached" }); const kept = JSON.parse((await sent(p)).slice(6)); assert.equal(kept.coverages.length, 3); assert.equal(kept.coverages[2].from, "2026-01-01"); assert.equal(kept.coverages[2].order, 3); assert.equal(kept.coverages[2].to, undefined); await done(p)
})
test("an insurer that can't be asked is said, and permissions wait for the signed paper", async () => {
  const p = await open("patientinsurance"); await down(p); await press(p, "Ask again"); await has(p, "The insurer could not be asked. Try again."); await down(p, false); await press(p, "Ask again"); await has(p, /answered today at 10:40 AM/)
  await p.getByRole("button", { name: /^Medicare, / }).click(); await p.getByRole("button", { name: /^Put on file/ }).first().click(); const put = sheet(p).getByRole("button", { name: "Put on file" }); assert.ok(await put.isDisabled()); await p.getByRole("switch", { name: "I have the signed paper" }).click(); await put.click(); await sheet(p).waitFor({ state: "detached" }); const m = JSON.parse((await sent(p)).slice(6)).coverages.find((c) => c.kind === "Medicare"); assert.ok(Object.values(m.permissions).some((x) => x.on === "2026-12-28" && x.by === "Noor Example")); await done(p)
})
test("who pays first follows the Medicare questions, and a person takes the order over", async () => {
  const p = await open("patientinsurance"); await press(p, "Change who pays first"); await has(p, "Group plan pays first."); await pick(p, /^People working/, "under 20"); await has(p, "Medicare pays first."); await press(p, "Use this order"); await press(p, "Save"); await sheet(p).waitFor({ state: "detached" })
  const all = JSON.parse((await sent(p)).slice(6)); assert.equal(all.coverages.find((c) => c.kind === "Medicare").order, 1); assert.equal(all.first.size, "under 20"); assert.equal(all.first.by, "Frankie Desk"); await done(p)
})
test("a profile is vouched for by a person, never shows a tax ID, and asks before it removes", async () => {
  const p = await open("providerinsurance"); assert.ok(!(await p.locator("body").innerText()).includes("000006789")); await press(p, "Say it is right"); const sign = p.getByRole("button", { name: "Sign", exact: true }); assert.ok(await sign.isDisabled()); await p.getByRole("switch", { name: "I read it, and everything is true" }).click(); await sign.click(); await sheet(p).waitFor({ state: "detached" }); assert.deepEqual(JSON.parse((await sent(p)).slice(6)).signed, { by: "Dana Test", on: "2026-12-28" })
  await press(p, "Billing and bank"); assert.ok(!(await p.locator("body").innerText()).includes("000006789")); await press(p, "Edit billing"); assert.equal(await p.getByLabel("New tax ID").inputValue(), ""); await press(p, "Close"); await press(p, "All parts")
  await p.getByRole("button", { name: /^Licenses/ }).click(); await press(p, "Edit Board certificate"); await press(p, "Remove"); await has(p, /It goes for good/); await down(p); await press(p, "Remove it"); await has(p, "It was not removed. Try again."); await down(p, false); await press(p, "Remove it"); await sheet(p).waitFor({ state: "detached" }); assert.equal(await p.getByText("Board certificate").count(), 0); await press(p, "All parts")
  await press(p, "Questions"); await press(p, "Edit the answers"); const save = p.getByRole("button", { name: "Save", exact: true }); await sheet(p).getByRole("radio", { name: "Yes" }).first().click(); assert.ok(await save.isDisabled(), "a yes needs a few words"); const why = sheet(p).getByLabel("What happened, and when"); await why.nth(1).waitFor(); await why.first().fill("In 2012, for a week."); await save.click(); await sheet(p).waitFor({ state: "detached" }); await done(p)
})
test("an enrollment goes out only when it is complete and a person says yes", async () => {
  const p = await open("providerenrollment"); await press(p, "New enrollment"); await press(p, "Next"); await press(p, "Next"); await has(p, /Choose the insurer/); await pick(p, /^Insurer/, "Medicare"); await p.getByRole("checkbox", { name: /^Coverage checks/ }).click(); await press(p, "Next"); await p.getByLabel("PTAN").fill("X"); await press(p, "Next"); await has(p, /A PTAN has 4 to 10/); await p.getByLabel("PTAN").fill("DEMO1234"); await press(p, "Next")
  const go = p.getByRole("button", { name: "Send", exact: true }); assert.ok(await go.isDisabled()); await p.getByRole("switch", { name: /I may ask for this/ }).click(); await down(p); await go.click(); await has(p, "It was not sent. Nothing went to the insurer. Try again."); await down(p, false); await go.click(); await has(p, "What was asked for"); const e = JSON.parse((await sent(p)).slice(5)); assert.equal(e.state, "sent"); assert.equal(e.provider.tax, "6789"); assert.deepEqual(e.files, ["eligibility"]); await done(p)
})
test("a step needs its paper and its answer, and a draft is deleted only after asking", async () => {
  const p = await open("providerenrollment"); await p.getByRole("button", { name: /^Sample Health, Payment/ }).click(); const go = p.getByRole("button", { name: "Send and mark as done" }); assert.ok(await go.isDisabled()); await press(p, "Choose a file"); await has(p, "Signed letter.pdf"); assert.ok(await go.isDisabled()); const bank = p.getByLabel("Bank account number"); assert.equal(await bank.getAttribute("type"), "password"); await bank.fill("000000042"); await down(p); await go.click(); await has(p, "It was not sent. Try again."); assert.equal(await bank.inputValue(), "000000042")
  await down(p, false); await go.click(); await has(p, "Done on Dec 28, 2026"); assert.ok(!(await sent(p)).includes("000000042")); await press(p, "All enrollments"); await p.getByRole("button", { name: /^Example State Medicaid/ }).click(); await press(p, "Delete"); assert.doesNotMatch(await sent(p), /deleted/); await press(p, "Delete it for good"); await p.getByRole("heading", { name: "Enrollments" }).waitFor(); assert.match(await sent(p), /deleted/); await done(p)
})
test("a claim goes out only when every check passes, and a check takes you to its box", async () => {
  const p = await open("cmsform"), go = p.getByRole("button", { name: "Send claim" }), part = (n) => p.getByRole("tab", { name: n }); assert.ok(await go.isDisabled()); await part("Clinic").click(); await press(p, "Go to box 1a"); const id = p.getByLabel("Insured’s ID number", { exact: true }); await id.waitFor(); await p.waitForTimeout(400); const box = await id.boundingBox(); assert.ok(box.y > 60 && box.y < 700, `the box is on the screen: ${box.y}`)
  await part("Clinic").click(); await press(p, "Go to box 1a"); await id.waitFor(); await press(p, "Use this fix"); assert.equal(await id.inputValue(), "SHP0091180245"); await has(p, "Ready to send"); await p.getByRole("button", { name: /^Box 2, / }).click(); await has(p, "Last name, first name, middle initial."); await press(p, "Done")
  await p.getByRole("button", { name: "Next: Plan" }).click(); await p.getByLabel("Insured’s name", { exact: true }).waitFor(); await p.waitForTimeout(400); assert.ok((await part("Plan").boundingBox()).y < 200, "the next part starts at its top")
  await down(p); await go.click(); await has(p, "It was not sent. Nothing went to the insurer. Try again."); await down(p, false); await go.click(); await p.waitForFunction(() => globalThis.lastSent?.startsWith("sent")); const claim = JSON.parse((await sent(p)).slice(5)); assert.equal(claim.member, "SHP0091180245"); assert.equal(claim.plan.payer, "SAMPLE1"); assert.equal(claim.lines.length, 2); await done(p)
})
test("what is typed on a tablet is what the claim says", async () => {
  const p = await open("cmsform", { viewport: { width: 820, height: 1180 } }), type = (n, v) => p.getByLabel(n, { exact: true }).fill(v); await type("Line 3, procedure code", "85025"); await type("Line 3, charge", "20 00"); assert.ok(await p.getByRole("button", { name: "Send claim" }).isDisabled()); await press(p, "Use this fix"); await has(p, /diagnosis/i); await p.getByRole("radiogroup", { name: "Accept assignment" }).getByRole("radio", { name: "No" }).click(); await press(p, "Save"); await p.waitForFunction(() => globalThis.lastSent?.startsWith("saved")); const f = JSON.parse((await sent(p)).slice(6)); assert.equal(f["24.3.code"], "85025"); assert.equal(f["27"], "No"); await done(p)
})
