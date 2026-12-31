// The health apps, on the example app built for the web. Build it first: npm run check:phone does.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"
import { STEPS } from "./phone-apps.steps.mjs"

const DESIGN = JSON.parse(readFileSync("tests/design/canvas-phone-apps.json", "utf8")), SCREENS = Object.keys(DESIGN.light).filter((n) => !n.includes(","))
const code = (f) => readFileSync(`tests/design/${f}.js`, "utf8").replace("export function", "function"), SCRIPTS = [code("plain"), code("measure")]
let app
before(async () => { app = await openApp() })
after(() => app?.close())
const open = async (name, options) => { const p = await app.page(`/?screen/${name.split(",")[0]}`, { still: true, ...options }); p.setDefaultTimeout(15000); for (const s of STEPS[name] ?? []) await s(p); return p }
const has = async (p, text) => assert.ok(await p.getByText(text).first().isVisible(), `shows ${text}`)

test("every state in the steps list is one the design shows", () => { for (const n of Object.keys(STEPS)) assert.ok(DESIGN.light[n], n) })

for (const mode of ["light", "dark"]) test(`all ${SCREENS.length} screens and their main states match the design in ${mode} mode`, async () => {
  const wrong = []
  for (const name of Object.keys(DESIGN[mode])) {
    const p = await open(name, { colorScheme: mode })
    await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(0, 0); await p.waitForTimeout(STEPS[name] ? 250 : 50)
    const got = await p.evaluate(([a, b]) => new Function(`${a}\n${b}\nplain(document);return measure(document.body)`)(), SCRIPTS)
    wrong.push(...app.compare(DESIGN[mode][name], got).map((w) => `${name}: ${w}`)); await p.close()
  }
  assert.deepEqual(wrong.slice(0, 20), [])
})

test("nothing runs off the side or gets cut at four phone sizes", async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932]]) for (const name of SCREENS) {
    const p = await open(name, { viewport: { width, height } })
    wrong.push(...(await p.evaluate((w) => [...document.querySelectorAll("*")].flatMap((e) => {
      const cs = getComputedStyle(e); if (cs.visibility === "hidden" || ![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return []
      const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), text = e.textContent.slice(0, 30)
      for (let a = e.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX === "auto" && a.scrollWidth > a.clientWidth) return []
      return [...(b.left < -1 || b.right > w + 1 ? [`off the side: ${text}`] : []), ...(cs.overflow === "hidden" && e.scrollWidth > e.clientWidth + 1 ? [`cut: ${text}`] : []), ...(parseFloat(cs.fontSize) < 13 ? [`too small: ${text}`] : [])]
    }), width)).map((w) => `${name} at ${width}: ${w}`)); await p.close()
  }
  assert.deepEqual(wrong, [])
})

test("everything you can press has a name and room for a finger, and each screen has a heading", async () => {
  // A day on the ring is small because a cycle has 29 of them. The calendar has the same days at 50 points.
  const SMALL = /^(Day \d+|Week \d+, .*|Place in the session)$/, wrong = []
  for (const name of SCREENS) {
    const p = await open(name)
    wrong.push(...(await p.evaluate(() => [...document.querySelectorAll('button, a, input, [role="button"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="slider"]')].filter((e) => e.getBoundingClientRect().width).map((e) => ({ name: (e.getAttribute("aria-label") ?? e.textContent ?? "").trim(), w: Math.round(e.offsetWidth), h: Math.round(e.offsetHeight) })))).filter((e) => !e.name || ((e.w < 44 || e.h < 44) && !SMALL.test(e.name))).map((e) => `${name}: ${e.name || "no name"}, ${e.w} by ${e.h}`))
    assert.ok(await p.getByRole("heading").count(), `${name} has a heading`); await p.close()
  }
  assert.deepEqual(wrong, [])
})

test("with less motion nothing moves by itself, and with motion every screen runs without an error", async () => {
  const wrong = []
  for (const name of SCREENS) {
    const calm = await open(name); assert.equal(await calm.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length), 0, name); await calm.close()
    const p = await app.page(`/?screen/${name}`, { reducedMotion: "no-preference" }); p.on("pageerror", (e) => wrong.push(`${name}: ${e}`)); await p.waitForTimeout(700); await p.close()
  }
  const p = await app.page("/?screen/classesplay", { reducedMotion: "no-preference" }), where = () => p.evaluate(() => [...document.querySelectorAll("[data-testid=figure] *")].slice(0, 12).map((e) => getComputedStyle(e).transform).join())
  const first = await where(); await p.waitForTimeout(500); assert.notEqual(await where(), first, "the figure moves")
  await p.getByRole("button", { name: "Pause" }).click(); await p.waitForTimeout(100); const held = await where(); await p.waitForTimeout(400); assert.equal(await where(), held, "and holds still when paused"); await p.close()
  assert.deepEqual(wrong, [])
})

test("the medicine app shows the dose and has no way to change it", async () => {
  for (const name of ["dosetoday", "doselog"]) {
    const p = await open(name); await has(p, /^5 mg/); await p.getByRole("img", { name: "Set by your prescriber" }).waitFor()
    for (const role of ["textbox", "slider", "spinbutton", "combobox"]) assert.equal(await p.getByRole(role).count(), 0, `${name} has no ${role}`)
    assert.equal(await p.getByRole("button", { name: /dose|mg/i }).count(), 0, "no button changes the dose"); await p.close()
  }
  const p = await open("dosetoday"); await p.getByRole("button", { name: "Call my clinic" }).waitFor(); await p.getByRole("radio", { name: "Very sick" }).click(); await has(p, /If you cannot keep fluids down, call your clinic/); await p.close()
  const log = await open("doselog, logged"); await log.getByRole("button", { name: "Undo" }).click(); await log.getByRole("button", { name: "I took it" }).waitFor(); await log.close()
})

test("an estimate is always called one", async () => {
  for (const name of ["cycletoday", "cyclecalendar"]) { const p = await open(name); await has(p, "Estimates are a guide only. Do not use them to prevent pregnancy."); await p.close() }
  const day = await open("cyclecalendar"); await day.getByRole("button", { name: "30 December, fertile days, estimated" }).click(); await has(day, /The real days can be earlier or later/); await day.close()
  const food = await open("foodphoto"); await has(food, "AI estimate, please check"); await has(food, /^Likely 460 to 620 kcal$/); await food.close()
})

test("what others can see, and what repeats, is off until the person turns it on", async () => {
  const walk = await open("trailswalk"), share = walk.getByRole("switch", { name: /^Share where I am/ }); assert.equal(await share.getAttribute("aria-checked"), "false"); await walk.getByRole("button", { name: "Get help" }).waitFor(); await walk.close()
  const refill = await open("pharmacyrefill"); assert.equal(await refill.getByRole("switch", { name: /^Refill for me each month/ }).getAttribute("aria-checked"), "false"); await refill.close()
  const data = await open("healthconnect, nothing on"); assert.ok(await data.getByRole("button", { name: "Turn on at least one" }).isDisabled()); await data.close()
})

test("help from a person is on screen whatever the weather is, and nothing scolds", async () => {
  const p = await open("companionmood")
  for (const w of ["Sunny", "Cloudy", "Rainy", "Stormy"]) { await p.getByRole("radio", { name: w }).click(); assert.ok(await p.getByRole("button", { name: /^Talk to a person now/ }).isVisible(), w) }
  await p.close()
  for (const name of SCREENS) { const q = await open(name), text = await q.evaluate(() => document.body.innerText); assert.doesNotMatch(text, /streak|you failed|behind|too much food|over your limit|bad day|guilt/i, name); await q.close() }
})

test("the breathing guide says each step in words, and stops at the end", async () => {
  const p = await app.page("/?screen/companionbreathe"); await p.getByRole("button", { name: "Start" }).click(); await has(p, "Breathe in"); await p.waitForTimeout(4200); await has(p, "Breathe out"); await p.getByRole("button", { name: "Pause" }).click(); await has(p, "Paused"); await p.close()
})

test("lines you drag work with a finger", async () => {
  const p = await open("meditationhome"), line = await p.getByRole("slider", { name: "Minutes" }).boundingBox()
  await p.mouse.move(line.x + 60, line.y + 20); await p.mouse.down(); await p.mouse.move(line.x + line.width - 17, line.y + 20, { steps: 5 }); await p.mouse.up(); await has(p, "Start, 30 minutes"); await p.close()
  const trail = await open("trailsinfo"), hill = await trail.getByRole("slider", { name: "Move along the trail" }).boundingBox(); await trail.mouse.click(hill.x + 8, hill.y + 40); await has(trail, "0.0 km, 420 m high"); await trail.close()
})
