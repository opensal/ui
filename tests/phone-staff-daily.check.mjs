// The daily work of a clinic on a phone and a tablet: every width, the inbox beside its message, and what only a person can do.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

const SCREENS = ["menulist", "daylist", "nextvisit", "inbox", "messagethread", "dictation", "schedule", "patientfinder", "patientbar", "vitaltiles", "refillrequest", "noconnection", "sampledata"]
let app
before(async () => { app = await openApp() })
after(() => app?.close())
const open = async (name, options) => { const p = await app.page(`/?screen/${name}`, { viewport: { width: 390, height: 844 }, ...options }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); return p }
const sent = (p) => p.evaluate(() => globalThis.lastSent ?? ""), button = (p, name) => p.getByRole("button", { name, exact: typeof name === "string" }), done = async (p) => { assert.deepEqual(p.wrong, []); await p.close() }

for (const mode of ["light", "dark"]) test(`everything fits and can be pressed in ${mode} mode, from a small phone to a tablet on its side`, async () => {
  const wrong = []
  for (const [width, height] of [[320, 640], [390, 844], [820, 1180], [1180, 820]]) for (const name of SCREENS) {
    const p = await open(name, { viewport: { width, height }, colorScheme: mode }); await p.locator("[role=heading], [role=button]").first().waitFor(); await p.waitForTimeout(120)
    wrong.push(...(await p.evaluate(() => {
      const out = [], W = document.documentElement.clientWidth, slides = (e) => { for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowX) && q.scrollWidth > q.clientWidth + 1) return true; return false }; if (document.documentElement.scrollWidth > W + 1) out.push("scrolls sideways")
      for (const e of document.querySelectorAll("[role=button], button, input, textarea, [role=heading], [role=tab]")) { const r = e.getBoundingClientRect(), n = (e.getAttribute("aria-label") ?? e.textContent).trim(); if (!r.width) continue; if (!slides(e) && (r.left < -1 || r.right > W + 1)) out.push(`off the side: ${n}`); if (!n) out.push(`no name: ${e.outerHTML.slice(0, 80)}`); if (!e.matches("[role=heading]") && r.height < 40) out.push(`too small: ${n}, ${Math.round(r.height)}`) }
      return out
    })).map((w) => `${name} at ${width}: ${w}`)); await done(p)
  }
  assert.deepEqual(wrong, [])
})
test("the inbox takes turns with its message on a phone, and stands beside it on a tablet", async () => {
  const p = await open("inbox"); await button(p, /^Ada Example/).click(); await p.getByText("Good morning Dr. Test.").waitFor(); assert.equal(await p.getByRole("heading", { name: "Inbox" }).count(), 0); await button(p, "Back to the inbox").click(); await p.getByRole("heading", { name: "Inbox" }).waitFor(); await done(p)
  const q = await open("inbox", { viewport: { width: 1180, height: 820 } }); await button(q, /^Ada Example/).click(); await q.getByText("Good morning Dr. Test.").waitFor(); assert.ok(await q.getByRole("heading", { name: "Inbox" }).isVisible()); assert.equal(await button(q, "Back to the inbox").count(), 0); await done(q)
})
test("words that didn't go stay in the box", async () => {
  const p = await open("messagethread"), box = p.getByLabel("Message to Ada Example"); await button(p, "Yes, they go together.").click(); assert.equal(await sent(p), "", "a suggestion sends nothing"); await p.evaluate(() => { globalThis.serverDown = true }); await button(p, "Send").click(); await p.getByText(/Your words are still here/).waitFor(); assert.equal(await box.inputValue(), "Yes, they go together.")
  await p.evaluate(() => { globalThis.serverDown = false }); await button(p, "Send").click(); await p.waitForFunction(() => globalThis.lastSent); assert.equal(await sent(p), "message Yes, they go together."); assert.equal(await box.inputValue(), ""); await done(p)
})
test("a part the software wrote is marked until somebody read it", async () => { const p = await open("dictation"); assert.equal(await button(p, /^I read it/).count(), 0); await button(p, "Stop and read it").click(); await button(p, "I read it: What they say").click(); assert.equal(await sent(p), "read says"); assert.equal(await p.getByText("Written by AI, read it").count(), 0); await done(p) })
test("the provider says which part the words go into, until listening ends", async () => { const p = await open("dictation"); assert.equal(await button(p, "Your words go here: What you found").getAttribute("aria-selected"), "true"); await button(p, "Put my words here: Assessment and plan").click(); assert.equal(await sent(p), "into plan"); await button(p, "Your words go here: Assessment and plan").waitFor(); assert.equal(await button(p, /^Your words go here/).count(), 1); await button(p, "Stop and read it").click(); assert.equal(await button(p, /words (go )?here/).count(), 0); await done(p) })
test("a no needs a reason", async () => { const p = await open("refillrequest"); await button(p, "Say no").click(); await button(p, "Send the no").click(); await p.getByText("Write a reason first").waitFor(); assert.equal(await sent(p), ""); await p.locator("textarea").fill("Needs a visit first"); await button(p, "Send the no").click(); await p.getByText("Declined by Dr. Test, just now. Needs a visit first").waitFor(); await done(p) })
test("a phone shows one clinician at a time, and a tablet shows them all", async () => { const p = await open("schedule"); assert.equal(await button(p, /Mia Test/).count(), 0); await button(p, "Dr. Sample").click(); await button(p, /Mia Test/).waitFor(); await done(p); const q = await open("schedule", { viewport: { width: 820, height: 1180 } }); await button(q, /Mia Test/).waitFor(); await button(q, /Rowan Sample/).waitFor(); await done(q) })
test("finding a patient says when nobody was found", async () => { const p = await open("patientfinder"); await p.getByLabel("Find a patient").fill("0042"); await p.waitForFunction(() => globalThis.lastSent === "search 0042"); await button(p, /^Ada Example/).waitFor({ state: "detached" }); await button(p, /^Rowan Sample/).waitFor(); await p.getByLabel("Find a patient").fill("zebra"); await p.getByText("Nobody found").waitFor(); await done(p) })
test("the tabs stand at the edge of a tablet, and at the bottom of a phone", async () => { for (const [width, height] of [[390, 844], [820, 1180], [1180, 820]]) { const p = await open("dailytabs", { viewport: { width, height } }), tab = p.getByRole("tab", { name: "Calendar" }); if (process.env.LOOK) await p.screenshot({ path: `${process.env.LOOK}/tabs-${width}.png` }); const box = await tab.boundingBox(); if (width < 744) assert.ok(box.y > height - 120); else assert.ok(box.x + box.width < 100 && box.height >= 44); await tab.click(); assert.equal(await tab.getAttribute("aria-selected"), "true"); await button(p, /Rowan Sample/).waitFor(); await done(p) } })
test("the mark for sample data says why, in a sheet", async () => { const p = await open("sampledata"), marks = button(p, "Sample data. What is this?"); assert.equal(await marks.count(), 2); const b = await marks.first().boundingBox(); assert.ok(b.height >= 44, `${b.height}`); await marks.first().click(); await p.getByRole("dialog", { name: "This part is an example" }).getByText("With real patients, this part is hidden.").waitFor(); await button(p, "Close").click(); await p.getByRole("dialog").waitFor({ state: "detached" }); await done(p) })
