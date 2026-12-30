// Signing in through a hospital on a phone and a tablet: the design, every width, and what a person has to do themselves.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

const DESIGN = JSON.parse(readFileSync("tests/design/canvas-signin.json", "utf8")).phone, code = (f) => readFileSync(`tests/design/${f}.js`, "utf8").replace("export function", "function"), SCRIPTS = [code("plain"), code("measure")]
const SCREENS = { connect: ["connecthospital", 844], may: ["appaccess", 900], bar: ["openchart", 844], end: ["sessionended", 844] }
let app
before(async () => { app = await openApp() })
after(() => app?.close())
const open = async (name, options) => { const p = await app.page(`/?screen/${SCREENS[name][0]}`, { viewport: { width: 390, height: SCREENS[name][1] }, ...options }); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); return p }, sent = (p) => p.evaluate(() => globalThis.lastSent ?? ""), down = (p, no) => p.evaluate((v) => { globalThis.serverDown = v }, no), press = (p, name) => p.getByRole("button", { name }).last().click(), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }

for (const mode of ["light", "dark"]) test(`the four screens match the design in ${mode} mode`, async () => {
  const wrong = [], page = (o) => o.kind === "box" && o.at[0] === 0 && o.at[1] === 0 && o.at[2] >= 390
  for (const name of Object.keys(SCREENS)) {
    const p = await open(name, { colorScheme: mode }); await p.addStyleTag({ content: "[role=switch]>div:last-child,[role=switch]>div:last-child *{visibility:hidden}" }); await p.waitForTimeout(150)
    const got = await p.evaluate(([a, b]) => new Function(`${a}\n${b}\nplain(document);return measure(document.querySelector("[role=alertdialog]")??document.body)`)(), SCRIPTS)
    wrong.push(...app.compare(DESIGN[mode][name].filter((o) => !page(o)), got.filter((o) => !page(o))).map((w) => `${name}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong.slice(0, 20), [])
})
test("everything fits and can be pressed, from a small phone to a tablet on its side", async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [360, 740], [430, 932], [820, 1180], [1180, 820]]) for (const name of Object.keys(SCREENS)) {
    const p = await open(name, { viewport: { width, height } })
    wrong.push(...(await p.evaluate(() => {
      const out = [], W = document.documentElement.clientWidth
      for (const e of document.querySelectorAll('[role=button], button, input, [role=switch], [role=heading], [role=radio]')) { const r = e.getBoundingClientRect(), n = (e.getAttribute("aria-label") ?? e.textContent).trim(); if (!r.width) continue; if (r.left < -1 || r.right > W + 1) out.push(`off the side: ${n}`); if (!n) out.push("no name"); if (!e.matches("[role=heading]") && r.height < 40) out.push(`too small: ${n}`) }
      for (const e of document.querySelectorAll('[role=button] *, [role=switch] *')) if (e.children.length === 0 && e.textContent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`cut: ${e.textContent}`)
      return out
    })).map((w) => `${name} at ${width}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong, [])
})
test("a place opens, what isn't there says so, and a failure is told", async () => {
  const p = await open("connect"); await p.getByRole("textbox").or(p.getByRole("searchbox")).fill("oakfield heart"); await press(p, /Harbor Heart/); await p.waitForTimeout(50); assert.equal(await sent(p), "picked harbor")
  await down(p, true); await press(p, /Harbor Heart/); await p.getByText(/Check your connection/).waitFor(); await down(p, false); await p.getByRole("textbox").or(p.getByRole("searchbox")).fill("zzz"); await p.getByText("Nothing by that name").waitFor(); await press(p, "I can’t find mine"); assert.equal(await sent(p), "missing zzz"); await done(p)
})
test("the switches decide what goes on, and nothing goes on without one", async () => {
  const p = await open("may"), sw = (n) => p.getByRole("switch", { name: n }); assert.equal(await sw("Add what you write down").getAttribute("aria-checked"), "false")
  for (const n of ["Allergies", "Medicines", "Lab results"]) await sw(n).click(); await p.getByText("Turn on at least one thing to go on.").waitFor(); assert.equal(await p.getByRole("button", { name: "Continue to City Hospital" }).getAttribute("aria-disabled"), "true")
  await sw("Health conditions").click(); await p.getByRole("radio", { name: "Until I stop it" }).click(); await press(p, "Continue to City Hospital"); await p.waitForTimeout(50); assert.equal(await sent(p), "/smart/start?server=city&see=Condition&add=&keep=1"); await done(p)
})
test("another patient only opens when a person says so, and an ended sign-in covers the chart until they choose", async () => {
  const p = await open("bar"); assert.equal(await p.getByRole("alert").count(), 2); await press(p, "Stay with Rowan"); assert.equal(await sent(p), "stayed"); await press(p, "Open Ada’s chart"); assert.equal(await sent(p), "opened"); await press(p, "Stay signed in"); assert.equal(await sent(p), "kept"); await done(p)
  const q = await open("end"), box = q.getByRole("alertdialog"); await q.keyboard.press("Escape"); await q.mouse.click(195, 60); await q.waitForTimeout(100); assert.ok(await box.isVisible()); await down(q, true); await press(q, "Leave without saving"); await q.getByText(/Check your connection/).waitFor(); await down(q, false); await press(q, "Sign in again"); await box.waitFor({ state: "detached" }); assert.equal(await sent(q), "in"); await done(q)
})
