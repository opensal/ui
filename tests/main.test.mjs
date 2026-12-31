// The main screens: chart, video visit, home, intake and signing. They match the design, fit every width, and leave a person's decisions to a person.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { createServer } from "vite"
import { compare } from "./phone-app.mjs"
import { STEPS } from "./main.steps.mjs"
import { start } from "./server.mjs"

const json = (f) => JSON.parse(readFileSync(`tests/design/canvas-${f}.json`, "utf8")), DESIGN = { large: json("main"), phone: json("phone-main") }
const code = (f) => readFileSync(`tests/design/${f}.js`, "utf8").replace("export function", "function"), SCRIPTS = [code("plain"), code("measure")]
/** How tall each design is, where that isn't 900. */
const TALL = { "chart-visit": 1010, "chart-story": 960, "chart-body": 1010, "home-day": 1056, "home-floor": 850, "form-build": 940, "sign-words": 820, "sign-together": 830 }
/** On a phone the patient's half has its own screen. */
const PHONE = { "form-build": "fill-page", "form-paths": "fill-scale", "form-chart": "fill-body", "sign-fields": "sign-paper", "call-board": "call-board-patient" }
const NAMES = Object.keys(DESIGN.large.light).filter((n) => !n.includes(",")), ALL = [...NAMES, ...Object.values(PHONE)], EDITIONS = ["sdk", "base"]
let app
before(async () => { app = await start() })
after(() => app?.stop())
async function open(edition, board, { width = 1440, height = 900, full, dark, still = true, ...options } = {}) {
  const p = await app.browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", ...options }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); if (still) await p.addInitScript("window.setInterval = () => 0")
  await p.goto(`${app.url}/${edition}/?board=${board}${full ? "&full" : ""}${dark ? "&dark" : ""}`); await p.locator("[data-main] h1, [data-main] h2").filter({ visible: true }).first().waitFor(); await p.evaluate(() => document.fonts.ready); return p
}
const has = async (p, text) => assert.ok(await p.getByText(text).filter({ visible: true }).first().isVisible(), `shows ${text}`)
const draw = async (p, name) => { const b = await p.getByRole("img", { name }).boundingBox(); await p.mouse.move(b.x + 60, b.y + b.height / 2); await p.mouse.down(); for (let i = 1; i < 8; i++) await p.mouse.move(b.x + 60 + i * 14, b.y + b.height / 2 + (i % 2 ? -16 : 16)); await p.mouse.up() }

for (const edition of EDITIONS) for (const mode of ["light", "dark"]) for (const size of ["large", "phone"]) test(`${edition}: every main screen and state matches the ${size} design in ${mode} mode`, async () => {
  const wrong = [], phone = size === "phone", design = DESIGN[size][mode]
  for (const state of Object.keys(design)) {
    const name = state.split(",")[0], board = (phone && PHONE[name]) || name, p = await open(edition, board, { dark: mode === "dark", ...(phone ? { width: 390, height: 844 } : { height: TALL[name] ?? 900 }) })
    // The bars of a phone are part of the picture there.
    await p.addStyleTag({ content: `${phone ? ":root{--inset-top:45px;--inset-bottom:30px}" : ""} nav[aria-label=Breadcrumb],[data-slot=page-way]{visibility:hidden} *,*::before,*::after{transition:none!important;animation-duration:0s!important}` }); await p.waitForTimeout(120)
    const steps = STEPS[(phone ? "phone " : "") + state]; assert.ok(!state.includes(",") || steps, `how to reach ${state}`)
    for (const s of steps ?? []) { await s(p); await p.waitForTimeout(100) }
    await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(0, 0); await p.waitForTimeout(60)
    const got = await p.evaluate(([a, b, whole]) => new Function("whole", `${a}\n${b}\nplain(document);const m=document.querySelector("[data-main]"),d=m.querySelector("dialog[open] > *");return measure(innerWidth<700?(d?m.querySelector("dialog[open] > *"):m):d??(whole?m.querySelector("main"):m))`)(whole), [...SCRIPTS, /^(chart|home|sign-together)/.test(name)])
    // The page's own background is as tall as the window, not as the picture.
    const page = (o) => o.kind === "box" && o.at[0] === 0 && o.at[1] === 0 && o.at[2] >= (phone ? 390 : 1184) && o.at[3] >= 600
    wrong.push(...compare(design[state].filter((o) => !page(o)), got.filter((o) => !page(o))).map((w) => `${state}: ${w}`), ...p.wrong); await p.close()
  }
  assert.deepEqual(wrong.slice(0, 20), [])
})

for (const edition of EDITIONS) for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932], [600, 900], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1920, 1080]]) test(`${edition}: every main screen works ${width} wide, with nothing cut off or scrolled sideways`, async () => {
  const wrong = []
  for (const name of ALL) {
    const touch = width < 1024, p = await open(edition, name, { width, height, full: true, hasTouch: touch })
    wrong.push(...(await p.evaluate((touch) => {
      const out = [], W = innerWidth; if (document.documentElement.scrollWidth > W + 1) out.push(`the page scrolls sideways, ${document.documentElement.scrollWidth}`)
      const scrolls = (e) => { for (let x = e.parentElement; x; x = x.parentElement) { if (/auto|scroll/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth) return true; if (x.dataset.main !== undefined) return false } return false }
      for (const e of document.querySelectorAll("[data-main] *")) {
        if (e.closest("svg, .sr-only, [inert], [aria-hidden=true]")) continue
        const r = e.getBoundingClientRect(), s = getComputedStyle(e), own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), name = (e.getAttribute("aria-label") || document.getElementById(e.getAttribute("aria-labelledby"))?.textContent || e.textContent || "").trim().slice(0, 40), press = e.matches("button, a[href], input, textarea, [role=slider]")
        if (r.width < 2 || r.height < 2 || s.visibility === "hidden" || e.parentElement.getBoundingClientRect().width < 2) continue
        if ((own || press) && (r.right > W + 1 || r.left < -1) && !scrolls(e)) out.push(`off the side: ${name}`)
        if (own && e.scrollWidth > e.clientWidth + 2 && s.display !== "inline" && s.textOverflow !== "ellipsis" && !e.matches("textarea, input")) out.push(`wider than its box: ${name}`)
        // A status is 12 on a phone and a tablet, the smallest the design allows.
        if (own && parseFloat(s.fontSize) < (e.closest("[data-slot=status]") ? 12 : 13)) out.push(`too small to read: ${name}`)
        if (press && !name && !e.labels?.length) out.push(`no name: ${e.outerHTML.slice(0, 80)}`)
        if (touch && press && Math.min(r.width, r.height) < 24) out.push(`too small to press: ${name}, ${Math.round(r.width)} by ${Math.round(r.height)}`)
      }
      return [...new Set(out)]
    }, touch)).map((w) => `${name}: ${w}`), ...p.wrong); await p.close()
  }
  assert.deepEqual(wrong, [])
})

test("with less motion nothing moves by itself, and with motion every screen runs without an error", async () => {
  for (const name of ALL) {
    const calm = await open("sdk", name, { full: true }); await calm.waitForTimeout(250); assert.equal(await calm.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect.getComputedTiming().iterations === Infinity).length), 0, name); await calm.close()
    const p = await open("sdk", name, { full: true, still: false, reducedMotion: "no-preference" }); await p.waitForTimeout(400); assert.deepEqual(p.wrong, [], name); await p.close()
  }
})

for (const edition of EDITIONS) {
  test(`${edition}: nobody is signed for`, async () => {
    // Every pad starts empty, and the button stays off until a person draws.
    const p = await open(edition, "sign-paper", { width: 390, height: 844 }), use = p.getByRole("button", { name: "Use this" })
    await p.getByRole("img", { name: "Your signature, empty" }).waitFor(); assert.ok(await use.isDisabled()); assert.equal(await use.getAttribute("data-agent-confirm"), "Only a person can do this")
    await draw(p, "Your signature, empty"); assert.ok(await use.isEnabled()); await p.getByRole("button", { name: "Clear" }).click(); assert.ok(await use.isDisabled())
    await p.getByRole("button", { name: "Type it" }).click(); const box = p.getByLabel("Your full name"); assert.equal(await box.inputValue(), ""); assert.notEqual(await box.getAttribute("data-person-only"), null)
    await box.fill("Someone Else"); await use.click(); await p.getByRole("alert").filter({ hasText: "Rowan Sample" }).waitFor(); assert.equal(await p.getByRole("button", { name: "Finish" }).count(), 0, "another name does not sign")
    await box.fill("rowan  sample"); await use.click(); assert.notEqual(await p.getByRole("button", { name: "Finish" }).getAttribute("data-person-only"), null); await p.close()
    const words = await open(edition, "sign-words", { height: 820 }); for (let i = 0; i < 4; i++) await words.getByRole("button", { name: "I understand" }).click()
    assert.ok(await words.getByRole("img", { name: /signature, empty$/i }).isVisible()); await words.close()
  })
  test(`${edition}: a handed over screen shows only what that person signs, and gives nothing away`, async () => {
    for (const size of [{ width: 1440, height: 830 }, { width: 390, height: 844 }]) {
      const p = await open(edition, "sign-together", size); assert.equal(await p.getByRole("button", { name: /^Sign (as Dr\. Test|now)/ }).count(), 0, "the doctor signs last"); await p.getByRole("button", { name: /^Hand it to Lee/ }).click(); const sheet = p.getByRole("dialog", { name: "Lee, please sign" }); await sheet.waitFor()
      const box = await sheet.boundingBox(); assert.deepEqual([box.x, box.y, box.width, box.height], [0, 0, size.width, size.height], "it covers everything")
      const sign = sheet.getByRole("button", { name: "Sign as witness" }); assert.ok(await sign.isDisabled()); assert.notEqual(await sign.getAttribute("data-person-only"), null)
      await draw(p, /signature, empty$/i); await sign.click(); await sheet.waitFor({ state: "hidden" }); await has(p, "Lee signed as witness")
      assert.notEqual(await p.getByRole("button", { name: /^Sign as Dr\. Test|^Sign now/ }).first().getAttribute("data-person-only"), null); await p.close()
    }
  })
  test(`${edition}: what a patient says about medicines is not in the chart until a person chooses`, async () => {
    const p = await open(edition, "chart-visit", { height: 1010 }), use = p.getByRole("button", { name: /^Use hers/ }).first()
    assert.notEqual(await use.getAttribute("data-person-only"), null); assert.notEqual(await p.getByRole("button", { name: /^Keep the chart/ }).first().getAttribute("data-person-only"), null); await use.click(); await has(p, "Added to the chart"); await p.close()
  })
  test(`${edition}: words heard on a call stay out of the note until they are added`, async () => {
    const p = await open(edition, "call-note"), note = p.getByRole("textbox", { name: "She says" }); assert.doesNotMatch(await note.inputValue(), /in the evening/)
    const add = p.locator("button", { hasText: /^Add$/ }).nth(1); assert.ok(await add.getAttribute("data-agent-confirm")); await add.click(); assert.match(await note.inputValue(), /in the evening/)
    assert.ok(await p.getByRole("button", { name: /Leave/ }).first().getAttribute("data-agent-confirm")); await p.close()
  })
  test(`${edition}: a pain scale starts with no answer, and works with a finger and with keys`, async () => {
    const p = await open(edition, "fill-scale", { width: 390, height: 844 }), line = p.getByRole("slider")
    if (await p.getByText("Move the slider").count()) assert.equal(await line.getAttribute("aria-valuetext"), "No answer yet")
    await line.focus(); await p.keyboard.press("End"); await has(p, "The worst ever"); await p.keyboard.press("Home"); await has(p, "No pain"); await p.close()
  })
  test(`${edition}: "None of these" clears the others, and a missing answer is pointed at`, async () => {
    const p = await open(edition, "fill-page", { width: 390, height: 844 }), on = (n) => p.getByRole("button", { name: n, exact: true }).getAttribute("aria-pressed")
    assert.equal(await on("Penicillin"), "true"); await p.getByRole("button", { name: "None of these" }).click(); assert.equal(await on("Penicillin"), "false"); await p.getByRole("button", { name: "Latex" }).click(); assert.equal(await on("None of these"), "false")
    await p.getByLabel("What brings you in today?").fill(""); await p.getByRole("button", { name: "Next" }).click(); await p.getByRole("alert").filter({ hasText: "Please answer this one" }).waitFor(); await p.close()
  })
  test(`${edition}: nobody comes into a call until someone lets them in`, async () => {
    const p = await open(edition, "call-picture"), wait = p.getByRole("region", { name: "Sam is waiting" }); await wait.waitFor(); await p.getByRole("button", { name: /^Let / }).click(); await wait.waitFor({ state: "hidden" }); await p.close()
  })
  test(`${edition}: a field on a paper moves with the arrow keys, and a paper needs a place for everyone`, async () => {
    const p = await open(edition, "sign-fields"), field = p.getByRole("button", { name: /^Signature for Rowan Sample/ }), send = p.getByRole("button", { name: /^Send/ }); const from = await field.boundingBox(); await field.focus(); await p.keyboard.press("ArrowRight"); assert.ok((await field.boundingBox()).x > from.x + 4)
    assert.ok(await send.isDisabled(), "the doctor has no place yet"); for (const s of STEPS["sign-fields, ready"]) await s(p); assert.ok(await send.isEnabled()); await p.close()
  })
  test(`${edition}: publishing a form, sending papers and bringing someone in ask first`, async () => {
    for (const [name, button] of [["form-build", "Publish"], ["form-paths", "Publish"], ["form-chart", "Publish"], ["sign-fields", /^Send/], ["home-floor", /Bring Maya here/], ["chart-body", /^Add to/]]) { const p = await open(edition, name); assert.ok(await p.getByRole("button", { name: button }).first().getAttribute("data-agent-confirm"), `${name}: ${button}`); await p.close() }
  })
}

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const load = (f) => vite.ssrLoadModule(resolve(`registry/shared/main/${f}.ts`)), sign = await load("sign"), form = await load("form"), home = await load("home"), chart = await load("chart"), call = await load("call")
test("a paper can only be sent when everyone has a place to sign", () => {
  const who = [{ id: "a", name: "A", short: "A" }, { id: "b", name: "B", short: "B" }]; let f = sign.placeField([], who, "a", "Signature"); const half = sign.readyToSend(who, f); f = sign.placeField(f, who, "b", "Signature"); assert.notDeepEqual(sign.readyToSend(who, f), half)
  const m = sign.moveField(f, f[0].id, 9999, -9999)[0]; assert.ok(m.x + sign.fieldWidth(m) <= sign.PAGE.width && m.y >= 0, "a field stays on the page")
  assert.ok(sign.sameName(" rowan  SAMPLE ", "Rowan Sample")); assert.ok(!sign.sameName("Rowan", "Rowan Sample")); assert.ok(!sign.sameName("", "Rowan Sample")); assert.equal(sign.nextSigner([{ id: "a", signed: {} }, { id: "b" }]).id, "b")
})
test("answers, questions and paths", () => {
  assert.deepEqual(form.pickMany(["A", "B"], "None", "None"), ["None"]); assert.deepEqual(form.pickMany(["None"], "A", "None"), ["A"]); assert.deepEqual(form.pickMany(["A"], "A", "None"), [])
  assert.deepEqual(form.unanswered([{ id: "x", required: true }, { id: "y", required: true }, { id: "z" }], { x: "yes", y: [] }).map((q) => q.id), ["y"]); assert.equal(form.PAIN_WORDS.length, 11)
  const q = [{ id: "1" }, { id: "2" }, { id: "3" }]; assert.deepEqual(form.moveQuestion(q, "1", -1).map((x) => x.id), ["1", "2", "3"]); assert.deepEqual(form.moveQuestion(q, "1", 1).map((x) => x.id), ["2", "1", "3"])
})
test("times, rooms and lines", () => {
  assert.equal(home.clock(9.5), "9:30"); assert.equal(home.clock(12), "12:00"); assert.equal(home.clock(13.25, true), "1:15 PM"); assert.equal(home.freeRooms([{ id: "1" }]), "1 room is free."); assert.equal(call.callTime(754), "12:34"); assert.equal(call.callTime(60), "1:00")
  assert.equal(chart.leftToCheck([{ id: "1" }, { id: "2", choice: "chart" }]), "1 to check"); assert.equal(chart.leftToCheck([]), "All checked"); assert.equal(call.toSend([{ on: true }, { on: false }]), "1 thing to send")
})
