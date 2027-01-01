// The daily work of a clinic: every width, the inbox beside its message, words that didn't go, dictation only after a yes, and answers only a person can give.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { createServer } from "vite"
import { start } from "./server.mjs"

const EDITIONS = ["sdk", "base"], NAMES = ["menu-list", "day-list", "next-visit", "inbox", "message-thread", "dictation", "schedule", "patient-finder", "patient-bar", "vital-tiles", "refill-request", "no-connection"]
let app, vite, S
before(async () => { app = await start(); vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } }); S = await vite.ssrLoadModule(resolve("registry/shared/staff.ts")) })
after(async () => { await app?.stop(); await vite?.close() })
const page = async (edition, query, { width = 1280, height = 860, ...options } = {}) => { const p = await app.browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", ...options }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) p.wrong.push(m.text()) }); await p.goto(`${app.url}/${edition}/?board=${query}`); await p.locator("[data-spec], [data-ready]").first().waitFor(); return p }
const open = (edition, name, options) => page(edition, `one&name=${name}${options?.dark ? "&dark" : ""}`, options), board = (edition, name, query = "", options) => page(edition, `daily-${name}${query}`, options)
const said = (p) => p.evaluate(() => globalThis.said ?? []), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }, button = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" })

for (const edition of EDITIONS) for (const dark of [false, true]) test(`${edition}: every part fits and can be pressed in ${dark ? "dark" : "light"} mode, from 320 to 1920 wide`, async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [390, 844], [600, 900], [820, 1180], [1024, 768], [1280, 800], [1920, 1080]]) for (const name of NAMES) {
    const touch = width < 1024, p = await open(edition, name, { width, height, hasTouch: touch, dark }); await p.locator("[data-spec] > *").first().waitFor()
    wrong.push(...(await p.evaluate((touch) => {
      const out = [], W = innerWidth, scrolls = (e) => { for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowX)) return true; return false }; if (document.documentElement.scrollWidth > W + 1) out.push(`scrolls sideways, ${document.documentElement.scrollWidth}`)
      for (const e of document.querySelectorAll("[data-spec] *")) {
        if (e.closest("svg, .sr-only") || e.hidden) continue
        const r = e.getBoundingClientRect(), s = getComputedStyle(e), own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), on = e.matches("button, a, input, textarea"), name = (e.getAttribute("aria-label") || e.textContent || e.labels?.[0]?.textContent || "").trim().slice(0, 40)
        if (r.width < 2 || s.visibility === "hidden") continue
        if ((own || on) && !scrolls(e) && (r.right > W + 1 || r.left < -1)) out.push(`off the side: ${name}`)
        if (own && s.display !== "inline" && s.textOverflow !== "ellipsis" && !e.className.includes?.("line-clamp") && e.scrollWidth > e.clientWidth + 2) out.push(`wider than its box: ${name}`)
        if (touch && on && !e.closest("[role=group]") && r.height < 40) out.push(`too small to press: ${name}, ${Math.round(r.height)}`)
        if (on && !name) out.push("no name")
      }
      return [...new Set(out)]
    }, touch)).map((w) => `${name} at ${width}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong, [])
})

for (const edition of EDITIONS) test(`${edition}: the inbox takes turns with its message on a phone, and stands beside it from a tablet up`, async () => {
  const p = await open(edition, "inbox", { width: 390, height: 844, hasTouch: true }), list = p.getByRole("heading", { name: "Inbox" }), log = p.getByRole("log")
  assert.match(await p.locator("[data-thread]").first().getAttribute("aria-label"), /^Urgent, City Lab, Potassium 6.2, Rowan Sample, 9:10, 1 new$/, "what is urgent is first")
  await button(p, /^Ada Example/).click(); await log.waitFor(); assert.ok(await list.isHidden()); assert.ok(await p.evaluate(() => !!document.activeElement.querySelector("[role=log]")), "the focus goes along")
  await button(p, "Back to the inbox").click(); await list.waitFor(); assert.equal(await p.evaluate(() => document.activeElement.dataset.thread), "ada", "and comes back to the same row"); await done(p)
  for (const width of [820, 1280]) { const q = await open(edition, "inbox", { width }); await button(q, /^Ada Example/).click(); await q.getByRole("log").waitFor(); assert.ok(await q.getByRole("heading", { name: "Inbox" }).isVisible()); assert.ok(await button(q, "Back to the inbox").isHidden()); await button(q, "Results").click(); assert.equal(await q.locator("[data-thread]").count(), 1); await button(q, "All").click(); await q.getByLabel("Search the inbox").fill("ecg"); assert.equal(await q.locator("[data-thread]").count(), 1); await q.getByLabel("Search the inbox").fill("zebra"); await q.getByText("Nothing here with those words").waitFor(); await done(q) }
})
for (const edition of EDITIONS) test(`${edition}: words that didn't go stay in the box, and the same ones keep their key`, async () => {
  const p = await board(edition, "thread", "&fail"), box = p.getByRole("textbox", { name: "Message to Ada Example" }); assert.ok(await button(p, "Send").isDisabled())
  await button(p, "Yes, they go together.").click(); assert.deepEqual(await said(p), [], "a suggestion sends nothing"); await box.press("Enter"); await p.getByText("Your words are still here.").waitFor(); assert.equal(await box.inputValue(), "Yes, they go together.")
  await p.evaluate(() => { globalThis.fine = true }); await button(p, "Send").click(); await p.getByRole("article").filter({ hasText: "Yes, they go together." }).waitFor(); assert.equal(await box.inputValue(), "")
  const [a, b] = await said(p); assert.equal(a.key, b.key); await box.fill("One\nmore"); await box.press("Shift+Enter"); assert.equal((await said(p)).length, 2); await button(p, "Send").click(); await p.waitForFunction(() => globalThis.said.length === 3); assert.notEqual((await said(p))[2].key, a.key, "another message has another key"); await done(p)
})
for (const edition of EDITIONS) test(`${edition}: nothing is heard before a yes, and what software wrote is marked until it is read`, async () => {
  const p = await board(edition, "dictation"), go = button(p, "Start listening"); assert.ok(await go.isDisabled()); await p.getByText("Nothing is being heard").waitFor()
  await button(p, "Rowan said yes").click(); await go.click(); await p.getByRole("status").getByText("Listening").waitFor(); assert.equal(await button(p, /^I read it/).count(), 0, "not while it still listens")
  await button(p, "Pause").click(); await p.getByText("Paused. Nothing is being heard").waitFor(); await button(p, "Stop and read it").click(); await p.getByText("1 part to read").waitFor(); await button(p, "I read it: What they say").click(); assert.equal(await p.getByText("Written by AI, read it").count(), 0)
  for (const name of ["Rowan said yes"]) { const q = await board(edition, "dictation"); assert.equal(await button(q, name).getAttribute("data-person-only"), ""); await done(q) }
  await done(p)
})
for (const edition of EDITIONS) test(`${edition}: the provider says which part the words go into, and the keyboard stays where it was`, async () => {
  const plain = await board(edition, "dictation"); await button(plain, "Rowan said yes").click(); await button(plain, "Start listening").click(); await plain.getByRole("status").getByText("Listening").waitFor(); assert.equal(await button(plain, /words (go )?here/).count(), 0, "not when the words sort themselves"); await done(plain)
  const p = await board(edition, "dictation", "&into"); await button(p, "Rowan said yes").click(); await button(p, "Start listening").click(); assert.equal(await button(p, "Your words go here: What they say").getAttribute("aria-pressed"), "true")
  const plan = button(p, "Put my words here: Assessment and plan"); assert.equal(await plan.getAttribute("data-person-only"), ""); await plan.press("Enter"); const now = button(p, "Your words go here: Assessment and plan"); await now.waitFor(); assert.ok(await now.evaluate((e) => e === document.activeElement)); assert.deepEqual(await said(p), [{ into: "plan" }]); assert.equal(await button(p, /^Your words go here/).count(), 1)
  await button(p, "Stop and read it").click(); assert.equal(await button(p, /words (go )?here/).count(), 0, "not after listening"); await done(p)
})
for (const edition of EDITIONS) test(`${edition}: a refill is answered by a person, a no needs a reason, and so does a yes to something critical`, async () => {
  const p = await board(edition, "refill"); for (const name of ["Approve", "Say no"]) assert.equal(await button(p, name).getAttribute("data-person-only"), "")
  await button(p, "Say no").click(); await button(p, "Send the no").click(); await p.getByText("Write a reason first").waitFor(); assert.deepEqual(await said(p), []); await p.getByRole("textbox").fill("Needs a visit first"); await button(p, "Send the no").click(); await p.waitForFunction(() => globalThis.said?.length); assert.deepEqual((await said(p))[0], { answer: "declined", reason: "Needs a visit first" }); await done(p)
  const q = await board(edition, "refill", "&critical"); await button(q, "Approve").click(); assert.deepEqual(await said(q), []); await q.getByRole("textbox", { name: "Why is it safe this time?" }).fill("Tested yesterday"); await button(q, "Approve").click(); await q.waitForFunction(() => globalThis.said?.length); assert.deepEqual((await said(q))[0], { answer: "approved", reason: "Tested yesterday" }); await done(q)
  const r = await board(edition, "refill"); await button(r, "Approve").click(); await r.waitForFunction(() => globalThis.said?.length); assert.deepEqual((await said(r))[0], { answer: "approved" }); await done(r)
})
for (const edition of EDITIONS) test(`${edition}: a late answer never replaces a newer one, and a failed search can be tried again`, async () => {
  const p = await board(edition, "finder"), box = p.getByLabel("Find a patient"); await box.fill("slow"); await p.waitForTimeout(320); await box.fill("rowan"); await button(p, /^Rowan Sample/).waitFor(); await p.waitForTimeout(700); assert.equal(await button(p, /^Slow Sample/).count(), 0)
  assert.match(await button(p, /^Rowan Sample/).getAttribute("aria-label"), /14 Mar 1968, DEMO-0042/); await box.fill("nobody"); await p.getByText("Nobody found").waitFor(); await box.fill("lost"); await p.getByText("The search didn’t work.").waitFor(); await p.evaluate(() => { globalThis.fine = true }); await button(p, "Try again").click(); await button(p, /^Rowan Sample/).waitFor(); await done(p)
})
for (const edition of EDITIONS) test(`${edition}: a phone shows one clinician at a time, and the days of the week`, async () => {
  const p = await open(edition, "schedule", { width: 390, height: 844, hasTouch: true }); await button(p, /^9:40 AM to 10:20 AM, Rowan Sample, blood pressure$/).waitFor(); assert.ok(await button(p, /Mia Test/).isHidden()); await button(p, "Dr. Sample").click(); assert.ok(await button(p, /Mia Test/).isVisible()); await button(p, /^Thursday 31 December/).click(); assert.equal(await button(p, /Mia Test/).count(), 0); await done(p)
  const q = await open(edition, "schedule"), a = await button(q, /Mia Test/).boundingBox(), b = await button(q, /Sam Sample/).boundingBox(); assert.ok(a.x + a.width <= b.x + 1, "two at the same time stand side by side"); await done(q)
})
test("visits are placed so that none hides another", () => {
  const v = (id, start, minutes) => ({ id, column: "a", start, minutes, name: id }), at = (list) => Object.fromEntries(S.placeVisits(list, "09:00", "12:00").map((p) => [p.visit.id, [p.from, p.minutes, p.lane, p.lanes]]))
  assert.deepEqual(at([v("a", "09:00", 60), v("b", "09:30", 60), v("c", "10:00", 30), v("d", "10:30", 30)]), { a: [0, 60, 0, 2], b: [30, 60, 1, 2], c: [60, 30, 0, 2], d: [90, 30, 0, 1] }); assert.deepEqual(at([v("early", "08:00", 90), v("late", "11:30", 90), v("out", "07:00", 60)]), { early: [0, 30, 0, 1], late: [150, 30, 0, 1] })
})
test("it never says there are no allergies when nobody asked, and never shows a zero for what was not measured", () => {
  assert.equal(S.allergyLine().text, "Allergies not asked yet"); assert.equal(S.allergyLine([]).text, "Allergies not asked yet"); assert.equal(S.allergyLine("none").text, "No known allergies"); assert.equal(S.allergyLine(["penicillin", "latex", "nuts"]).text, "Allergic to penicillin, latex and nuts"); assert.equal(S.vitalWords({ id: "w", label: "Weight" }), "Weight, not measured"); assert.equal(S.clock("00:05"), "12:05 AM"); assert.equal(S.clock("13:40"), "1:40 PM")
})
