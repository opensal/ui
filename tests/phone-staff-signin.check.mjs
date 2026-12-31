// Signing in with two steps on a phone and a tablet: every width, what goes to the server, and what only a person can do. And reading a chart with a finger.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

const SCREENS = ["signinform", "secondstep", "backupcodes", "newpassword", "codeinput", "lockscreen", "confirmidentity", "signinmethods"]
let app
before(async () => { app = await openApp() })
after(() => app?.close())
const open = async (name, options) => { const p = await app.page(`/?screen/${name}`, { viewport: { width: 390, height: 844 }, ...options }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); return p }
const sent = (p) => p.evaluate(() => globalThis.lastSent ?? ""), press = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" }).last().click(), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }

for (const mode of ["light", "dark"]) test(`everything fits and can be pressed in ${mode} mode, from a small phone to a tablet on its side`, async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [390, 844], [820, 1180], [1180, 820]]) for (const name of SCREENS) {
    const p = await open(name, { viewport: { width, height }, colorScheme: mode }); if (process.env.LOOK && width !== 320) await p.screenshot({ path: `${process.env.LOOK}/${name}-${width}-${mode}.png` })
    wrong.push(...(await p.evaluate(() => {
      const out = [], W = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > W + 1) out.push("scrolls sideways")
      for (const e of document.querySelectorAll('[role=button], button, input, [role=switch], [role=heading], [role=radio]')) { const r = e.getBoundingClientRect(), n = (e.getAttribute("aria-label") ?? (e.textContent || e.getAttribute("aria-labelledby") || "")).trim(); if (!r.width) continue; if (r.left < -1 || r.right > W + 1) out.push(`off the side: ${n}`); if (!n) out.push(`no name: ${e.outerHTML.slice(0, 80)}`); if (!e.matches("[role=heading], [role=switch], [role=radio]") && r.height < 36) out.push(`too small: ${n}, ${Math.round(r.height)}`) }
      for (const e of document.querySelectorAll('[role=button] *')) if (e.children.length === 0 && e.textContent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`cut: ${e.textContent}`)
      return out
    })).map((w) => `${name} at ${width}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong, [])
})
test("a password, then six numbers, and a wrong one is said", async () => {
  const p = await open("signinform"); await p.getByLabel("Password").fill("wrong"); await press(p, "Continue"); await p.getByText("The email or the password isn’t right.").waitFor(); await p.getByLabel("Password").fill("fine"); await press(p, "Continue"); await p.getByText("Check your phone").waitFor(); assert.equal(await sent(p), "password dr.test@example.com", "the password itself is not kept")
  const box = p.getByLabel("Six-number code").or(p.locator("input")).last(); await box.fill("000000"); await press(p, "Continue"); await p.getByText("That isn’t right. Try again.").waitFor(); await box.fill("402118"); await press(p, "Continue"); await p.waitForTimeout(100); assert.equal(await sent(p), "code 402118"); await done(p)
})
test("nobody goes on without saying they saved the codes", async () => { const p = await open("backupcodes"); await press(p, "Continue"); await p.getByText("Save the codes first. You see them only once.").waitFor(); assert.notEqual(await sent(p), "done"); await p.getByRole("switch").click(); await press(p, "Continue"); await p.waitForTimeout(50); assert.equal(await sent(p), "done"); await done(p) })
test("the lock covers what is behind it until it is them", async () => { const p = await open("lockscreen"); await p.getByText("Potassium 6.2").waitFor({ state: "attached" }); await p.keyboard.press("Escape"); assert.ok(await p.getByRole("button", { name: /Face ID/ }).isVisible()); await press(p, /Face ID/); await p.getByRole("button", { name: /Face ID/ }).waitFor({ state: "detached" }); assert.equal(await sent(p), "face"); await done(p) })
test("a finger reads a chart, and what it says stays inside it", async () => {
  for (const width of [320, 390, 820]) {
    const p = await app.page("/?gallery/charts", { viewport: { width, height: 844 }, hasTouch: true }); const charts = p.getByRole("img", { name: /chart\. / }), n = await charts.count(); assert.ok(n > 0)
    for (let i = 0; i < n; i++) { const c = charts.nth(i); await c.scrollIntoViewIfNeeded(); const r = await c.boundingBox(); for (const at of [0.3, 0.95]) { await p.mouse.click(r.x + r.width * at, r.y + Math.min(60, r.height / 3)); await p.waitForTimeout(80); const tip = p.getByRole("status").last(); if (!(await tip.count())) continue; const t = await tip.boundingBox(); assert.ok(t.x >= r.x - 1 && t.x + t.width <= r.x + r.width + 1, `chart ${i} at ${width}: ${t.x} to ${t.x + t.width} in ${r.x} to ${r.x + r.width}`); assert.doesNotMatch(await tip.innerText(), /undefined|NaN/) } }
    await p.close()
  }
})
