// The main screens in React Native, on the example app built for the web. Build it first: npm run check:phone does.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"
import { DRAW, SCREENS, STEPS } from "./phone-main.steps.mjs"

const DESIGN = JSON.parse(readFileSync("tests/design/canvas-phone-main.json", "utf8")), NAMES = Object.keys(DESIGN.light).filter((n) => !n.includes(","))
const code = (f) => readFileSync(`tests/design/${f}.js`, "utf8").replace("export function", "function"), SCRIPTS = [code("plain"), code("measure")]
let app
before(async () => { app = await openApp() })
after(() => app?.close())
const open = async (state, options) => { const p = await app.page(`/?screen/${SCREENS[state.split(",")[0]]}`, { still: true, ...options }); p.setDefaultTimeout(15000); for (const s of STEPS[state] ?? []) { await s(p); await p.waitForTimeout(100) } return p }
const has = async (p, text) => assert.ok(await p.getByText(text).filter({ visible: true }).first().isVisible(), `shows ${text}`)

test("every screen has a design, and every state in the steps list is one the design shows", () => { assert.deepEqual(Object.keys(SCREENS).sort(), [...NAMES].sort()); for (const n of Object.keys(DESIGN.light)) if (n.includes(",")) assert.ok(STEPS[n], n) })

for (const mode of ["light", "dark"]) test(`all ${NAMES.length} main screens and their states match the design in ${mode} mode`, async () => {
  const wrong = []
  for (const state of Object.keys(DESIGN[mode])) {
    const p = await open(state, { colorScheme: mode })
    // The web's slider is the browser's own, so the design has no boxes for it.
    await p.evaluate(() => { document.activeElement?.blur(); document.querySelectorAll("[role=slider]").forEach((e) => e.replaceChildren()) }); await p.mouse.move(0, 0); await p.waitForTimeout(250)
    const got = await p.evaluate(([a, b]) => new Function(`${a}\n${b}\nplain(document);const d=[...document.querySelectorAll("[role=dialog]")][0];return measure(d??document.body)`)(), SCRIPTS)
    const page = (o) => o.kind === "box" && o.at[0] === 0 && o.at[1] === 0 && o.at[2] >= 390 && o.at[3] >= 840
    wrong.push(...app.compare(DESIGN[mode][state].filter((o) => !page(o)), got.filter((o) => !page(o))).map((w) => `${state}: ${w}`)); await p.close()
  }
  assert.deepEqual(wrong.slice(0, 20), [])
})

test("nothing runs off the side or gets cut, from a small phone to a tablet", async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932], [820, 1180]]) for (const name of NAMES) {
    const p = await open(name, { viewport: { width, height } })
    wrong.push(...(await p.evaluate((w) => [...document.querySelectorAll("*")].flatMap((e) => {
      const cs = getComputedStyle(e); if (cs.visibility === "hidden" || e.closest("svg, title") || ![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return []
      const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), text = e.textContent.slice(0, 30)
      for (let a = e.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX === "auto" && a.scrollWidth > a.clientWidth) return []
      return [...(b.right > w + 1 && cs.textOverflow !== "ellipsis" || b.left < -1 ? [`off the side: ${text}`] : []), ...(cs.overflow === "hidden" && cs.textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 1 ? [`cut: ${text}`] : []), ...(parseFloat(cs.fontSize) < (e.previousElementSibling?.getAttribute("viewBox") === "0 0 16 16" ? 12 : 13) ? [`too small: ${text}`] : [])]
    }), width)).map((w) => `${name} at ${width}: ${w}`)); await p.close()
  }
  assert.deepEqual(wrong, [])
})

test("everything you can press has a name and room for a finger, and each screen has a heading", async () => {
  // These are drawn smaller and reach 44 with hitSlop, which a browser doesn't show.
  const SLOP = /^(Back|Let .* in|Language, .*|Clear)$/, wrong = []
  for (const name of NAMES) {
    const p = await open(name)
    wrong.push(...(await p.evaluate(() => [...document.querySelectorAll('button, a, input, textarea, [role="button"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="slider"]')].filter((e) => e.getBoundingClientRect().width).map((e) => ({ name: (e.getAttribute("aria-label") ?? e.textContent ?? "").trim(), w: Math.round(e.offsetWidth), h: Math.round(e.offsetHeight) })))).filter((e) => !e.name || Math.min(e.w, e.h) < (SLOP.test(e.name) ? 36 : 44)).map((e) => `${name}: ${e.name || "no name"}, ${e.w} by ${e.h}`))
    assert.ok(await p.getByRole("heading").count(), `${name} has a heading`); await p.close()
  }
  assert.deepEqual(wrong, [])
})

test("with less motion nothing moves by itself, and with motion every screen runs without an error", async () => {
  const wrong = []
  for (const name of NAMES) {
    const calm = await open(name); assert.equal(await calm.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length), 0, name); await calm.close()
    const p = await app.page(`/?screen/${SCREENS[name]}`, { reducedMotion: "no-preference" }); p.on("pageerror", (e) => wrong.push(`${name}: ${e}`)); await p.waitForTimeout(700); await p.close()
  }
  assert.deepEqual(wrong, [])
})

test("nobody is signed for", async () => {
  const p = await open("sign-fields"), use = p.getByRole("button", { name: "Use this" }); await p.getByLabel("Your signature, empty").waitFor(); assert.ok(await use.isDisabled()); await DRAW(p); assert.ok(await use.isEnabled()); await p.getByRole("button", { name: "Clear" }).click(); assert.ok(await use.isDisabled())
  await p.getByRole("button", { name: "Type it" }).click(); const box = p.getByLabel("Your full name"); assert.equal(await box.inputValue(), ""); await box.fill("Someone Else"); await use.click(); await has(p, /Type your name as it is on the paper: Rowan Sample/); assert.equal(await p.getByRole("button", { name: "Finish" }).count(), 0)
  await box.fill("rowan sample"); await use.click(); await p.getByRole("button", { name: "Finish" }).waitFor(); await p.close()
  const hand = await open("sign-together, handed over"), sign = hand.getByRole("button", { name: "Sign as witness" }); assert.ok(await sign.isDisabled()); await DRAW(hand); await sign.click(); await has(hand, /Lee signed/); await hand.close()
})

test("answers, choices and notes do what they say", async () => {
  const page = await open("form-build"), on = (n) => page.getByRole("checkbox", { name: n, exact: true }).getAttribute("aria-checked"); assert.equal(await on("Penicillin"), "true"); await page.getByRole("checkbox", { name: "None of these" }).click(); assert.equal(await on("Penicillin"), "false"); await page.close()
  const pain = await open("form-paths"), line = await pain.getByRole("slider").boundingBox(); await pain.mouse.click(line.x + line.width - 4, line.y + line.height / 2); await has(pain, "The worst ever"); await pain.close()
  const chart = await open("chart-visit, one accepted"); await has(chart, "Added to the chart"); await chart.close()
})
