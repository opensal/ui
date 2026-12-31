// Signing in with two steps: every width, the keyboard, what goes to the server, what stays hidden, and what only a person can do.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { createServer } from "vite"
import { start } from "./server.mjs"

const EDITIONS = ["sdk", "base"], BOARDS = ["form", "second", "second&app", "codes", "password", "boxes", "lock", "confirm", "methods"]
let app, vite, S
before(async () => { app = await start(); vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } }); S = await vite.ssrLoadModule(resolve("registry/shared/staff-sign-in.ts")) })
after(async () => { await app?.stop(); await vite?.close() })
const open = async (edition, board, { width = 1280, height = 860, query = "", clock, ...options } = {}) => { const p = await app.browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", ...options }); if (clock) await p.clock.install(); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) p.wrong.push(m.text()) }); await p.goto(`${app.url}/${edition}/?board=staff-${board}${query}`); await p.locator("button, input").first().waitFor(); return p }
const said = (p) => p.evaluate(() => globalThis.said ?? []), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }, press = (p, name) => p.getByRole("button", { name, exact: true }).click(), code = async (p, text) => { await p.getByLabel("Number 1 of 6").click(); await p.keyboard.type(text) }, boxes = (p) => p.locator("[aria-label^='Number ']").evaluateAll((all) => all.map((e) => e.value).join(""))

for (const edition of EDITIONS) for (const mode of ["light", "dark"]) test(`${edition}: every part fits and can be pressed in ${mode} mode, from 320 to 1920 wide`, async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [390, 844], [600, 900], [820, 1180], [1024, 768], [1280, 800], [1920, 1080]]) for (const board of BOARDS) {
    const touch = width < 1024, p = await open(edition, board, { width, height, hasTouch: touch, query: mode === "dark" ? "&dark" : "" }); if (board === "second&app") await p.getByRole("img", { name: /Code to scan/ }).waitFor()
    if (process.env.LOOK && edition === "sdk" && [390, 820, 1280].includes(width)) await p.screenshot({ path: `${process.env.LOOK}/${board.replace("&", "-")}-${width}-${mode}.png` })
    wrong.push(...(await p.evaluate((touch) => {
      const out = [], W = innerWidth; if (document.documentElement.scrollWidth > W + 1) out.push(`scrolls sideways, ${document.documentElement.scrollWidth}`)
      for (const e of document.querySelectorAll("body *")) {
        if (e.closest("svg, .sr-only, [aria-hidden=true], [inert]") || e.hidden) continue
        const r = e.getBoundingClientRect(), s = getComputedStyle(e), own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), on = e.matches("button, input"), name = (e.getAttribute("aria-label") || e.textContent || e.labels?.[0]?.textContent || "").trim().slice(0, 40)
        if (r.width < 2 || s.visibility === "hidden") continue
        if ((own || on) && (r.right > W + 1 || r.left < -1)) out.push(`off the side: ${name}`)
        if (own && s.display !== "inline" && e.scrollWidth > e.clientWidth + 2) out.push(`wider than its box: ${name}`)
        if (touch && on && !e.matches("[role=radio], [role=switch]") && r.height < 40 && !e.matches(".absolute")) out.push(`too small to press: ${name}, ${Math.round(r.height)}`)
        if (on && !name) out.push("no name")
      }
      return [...new Set(out)]
    }, touch)).map((w) => `${board} at ${width}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong, [])
})
for (const edition of EDITIONS) test(`${edition}: signing in goes one step at a time, and never says whether an email is known`, async () => {
  const p = await open(edition, "form"); await press(p, "Continue"); await p.getByText("Enter your email and your password.").waitFor(); assert.deepEqual(await said(p), [])
  await p.getByLabel("Work email").fill("dr.test@example.com"); await p.getByLabel("Password").fill("wrong"); await press(p, "Continue"); await p.getByText("The email or the password isn’t right.").waitFor(); await p.getByLabel("Password").fill("right"); await p.keyboard.press("Enter"); await p.getByRole("heading", { name: "Check your phone" }).waitFor(); assert.ok(await p.getByRole("heading", { name: "Check your phone" }).evaluate((e) => e === document.activeElement), "the new step is where a screen reader reads on")
  await press(p, "Continue"); await p.getByText("Type all 6 numbers.").waitFor(); await code(p, "000000"); await press(p, "Continue"); await p.getByText("That isn’t right.").waitFor(); assert.equal(await boxes(p), "", "a wrong code goes away"); await code(p, "464824"); await press(p, "Continue"); await p.waitForFunction(() => globalThis.said.includes("code 464824"))
  await press(p, "Use a backup code"); await p.getByLabel("Backup code").fill("4K7P-DEMO"); await press(p, "Continue"); await p.waitForFunction(() => globalThis.said.includes("backup 4K7P-DEMO")); await press(p, "Back"); await press(p, "Back"); assert.equal(await p.getByLabel("Password").inputValue(), "", "the password isn't kept")
  await p.getByLabel("Password").fill("passkey"); await press(p, "Continue"); await press(p, "Use my passkey"); await p.waitForFunction(() => globalThis.said.includes("passkey")); await press(p, "Back"); await press(p, "Forgot it?"); await p.getByLabel("Work email").fill("nobody@example.com"); await press(p, "Send the link"); await p.getByText("If that email belongs to somebody here").waitFor(); assert.ok(!p.url().includes("@")); await done(p)
  const q = await open(edition, "form", { query: "&fail" }); await q.getByLabel("Work email").fill("a@example.com"); await q.getByLabel("Password").fill("x"); await press(q, "Continue"); await q.getByText("Check your connection").waitFor(); assert.equal(await q.getByLabel("Password").inputValue(), "x"); await done(q)
})
for (const edition of EDITIONS) test(`${edition}: the code boxes work as one field`, async () => {
  const p = await open(edition, "boxes"); assert.equal(await boxes(p), "402"); await p.getByLabel("Number 4 of 6").click(); await p.keyboard.type("1a18"); assert.equal(await boxes(p), "402118"); await p.keyboard.press("Backspace"); await p.keyboard.press("Backspace"); assert.equal(await boxes(p), "4021"); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft")
  await p.evaluate(() => { const d = new DataTransfer(); d.setData("text", " 464 824 99"); document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })) }); assert.equal(await boxes(p), "464824", "pasting fills them all"); await p.getByLabel("Number 6 of 6").focus(); await p.keyboard.press("Tab"); assert.equal(await p.getByLabel("Number 1 of 6").getAttribute("autocomplete"), "one-time-code"); await done(p)
})
for (const edition of EDITIONS) test(`${edition}: a second step is set up, and the backup codes are never skipped`, async () => {
  const p = await open(edition, "second"); assert.equal(await p.getByText(/text message/i).count(), 0); await press(p, "Make a passkey"); assert.deepEqual(await said(p), ["passkey"]); await p.getByRole("radio", { name: "Sign-in app" }).click(); await p.getByText("DEMO DEMO DEMO DEMO").waitFor(); await p.getByRole("radio", { name: "Passkey" }).click(); await p.getByRole("radio", { name: "Sign-in app" }).click(); assert.equal((await said(p)).filter((x) => x === "start").length, 1, "one key, however often they look")
  assert.equal(await p.getByRole("img", { name: /Code to scan/ }).evaluate((e) => getComputedStyle(e).backgroundColor), "rgb(255, 255, 255)"); await code(p, "464824"); await press(p, "Continue"); await p.waitForFunction(() => globalThis.said.includes("code 464824")); await done(p)
  const c = await open(edition, "codes"); assert.equal(await c.locator("[data-agent-secret] li").count(), 8); await press(c, "Continue"); await c.getByText("Save the codes first.").waitFor(); const [file] = await Promise.all([c.waitForEvent("download"), press(c, "Download")]); assert.equal(file.suggestedFilename(), "backup-codes.txt"); await done(c)
  const n = await open(edition, "password"), field = n.getByLabel("New password"); assert.equal(await field.getAttribute("type"), "password"); await press(n, "Show the password"); assert.equal(await field.getAttribute("type"), "text"); await field.fill("test loves the garden"); await n.getByText("Hard to guess, without your name, not yet").waitFor(); await field.fill("a long and made-up phrase"); await n.getByText("Hard to guess, without your name, done").waitFor(); await done(n)
})
for (const edition of EDITIONS) test(`${edition}: a locked app shows nothing, lets nothing through, and keeps what was written`, async () => {
  const p = await open(edition, "lock", { query: "&idle", clock: true }); await p.getByLabel("Note").fill("Half written"); await p.clock.fastForward("14:00"); assert.equal(await p.getByRole("dialog").count(), 0); await p.getByLabel("Note").press("End"); await p.clock.fastForward("14:00"); assert.equal(await p.getByRole("dialog").count(), 0, "a touch starts the time again"); await p.clock.fastForward("02:00"); await p.getByRole("heading", { name: "Locked" }).waitFor(); assert.ok((await said(p)).includes("here"))
  assert.ok(await p.getByText("Potassium 6.2").evaluate((e) => !!e.closest("[inert]")), "a screen reader can't reach it"); assert.ok(await p.evaluate(() => { const c = document.elementFromPoint(40, 40); return !!c.closest("[data-slot=lock-screen]") && getComputedStyle(c.closest("[data-slot=lock-screen]")).backgroundColor.startsWith("rgb(") }), "nor can anybody see it"); for (let i = 0; i < 12; i++) { await p.keyboard.press("Tab"); assert.ok(await p.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest("[data-slot=lock-screen]")), "nor can the keyboard") } await p.keyboard.press("Escape"); await p.getByRole("heading", { name: "Locked" }).waitFor()
  await p.getByLabel("Password").fill("wrong"); await press(p, "Unlock"); await p.getByText("That isn’t right.").waitFor(); await p.getByLabel("Password").fill("right"); await press(p, "Unlock"); await p.getByRole("dialog").waitFor({ state: "detached" }); assert.equal(await p.getByLabel("Note").inputValue(), "Half written"); await press(p, "Behind"); assert.ok((await said(p)).includes("behind")); await done(p)
  const c = await open(edition, "lock", { query: "&idle&call", clock: true }); await c.clock.fastForward("40:00"); assert.equal(await c.getByRole("dialog").count(), 0, "a video visit doesn't lock"); await done(c)
})
for (const edition of EDITIONS) test(`${edition}: nothing goes on until it is them, and the last way in stays`, async () => {
  const p = await open(edition, "confirm"); await code(p, "000000"); await press(p, "Confirm"); await p.getByText("That isn’t right.").waitFor(); assert.ok(!(await said(p)).includes("confirmed")); await press(p, "Cancel"); await press(p, "Sign the note"); await code(p, "464824"); await press(p, "Confirm"); await p.waitForFunction(() => globalThis.said.includes("confirmed")); await done(p)
  const lost = await open(edition, "confirm", { query: "&fail" }); await press(lost, "Use my passkey"); await lost.getByText("Check your connection").waitFor(); assert.ok(!(await said(lost)).includes("confirmed")); await done(lost)
  const m = await open(edition, "methods"); await press(m, "Remove Passkey, Mac"); await m.getByText("Your only one").waitFor(); assert.equal(await m.getByRole("button", { name: /^Remove/ }).count(), 0); await press(m, "Sign out Safari on iPhone"); assert.ok((await said(m)).includes("out phone")); assert.equal(await m.getByRole("button", { name: "Sign out Chrome on a Mac" }).count(), 0); await done(m)
})
test("an agent is kept from every secret, and from every step that says who somebody is", async () => {
  for (const board of ["form", "second&app", "codes", "password", "boxes", "lock", "confirm", "methods"]) {
    const p = await open("sdk", board); const open_ = await p.evaluate(() => [...document.querySelectorAll("input:not([type=email]):not([hidden]):not([type=radio]):not([type=checkbox])")].filter((e) => !e.closest("[data-agent-secret]") && e.getAttribute("aria-label") !== "Note").map((e) => e.name || e.getAttribute("aria-label"))); assert.deepEqual(open_, [], board)
    const free = await p.evaluate(() => [...document.querySelectorAll("button:not([inert] *)")].filter((b) => /passkey|unlock|confirm|copy|download|show the/i.test(b.getAttribute("aria-label") ?? b.textContent) && !b.hasAttribute("data-person-only")).map((b) => b.textContent)); assert.deepEqual(free, [], board); await p.close()
  }
})
test("the rules for passwords and codes", () => {
  assert.ok(S.passwordIsFine("a long and made-up phrase")); for (const no of ["short", "Password-1234567", "aaaaaaaaaaaaaaaa", "qwerty qwerty qwerty"]) assert.ok(!S.passwordIsFine(no), no); assert.ok(!S.passwordIsFine("rowan likes gardens", ["Rowan Sample"])); assert.equal(S.digits("464 824", 6), "464824"); assert.equal(S.digits("12345678", 6), "123456"); assert.equal(S.inFours("ABCDEFGHIJ"), "ABCD EFGH IJ")
})
