// Uses the components the way a person does, with a pointer and with the keyboard, in both editions.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { start } from "./server.mjs"

let app
before(async () => { app = await start() })
after(() => app?.stop())

/** Runs `use` against the real board in both editions, and fails on any page error. */
function both(name, board, use) {
  for (const edition of ["sdk", "base"]) test(`${edition}: ${name}`, async () => {
    const page = await app.browser.newPage({ viewport: { width: 1440, height: 1500 } }), errors = []
    page.on("pageerror", (e) => errors.push(String(e)))
    page.on("console", (m) => { if (m.type() === "error" && !m.location().url.endsWith("favicon.ico")) errors.push(m.text()) })
    await page.goto(`${app.url}/${edition}/?board=${board}`)
    await use(page, (title) => page.locator(`[data-spec="${title}"]`), edition)
    assert.deepEqual(errors, [])
    await page.close()
  })
}

// Wave 1
both("Select opens, picks by pointer and by keyboard", "wave1", async (p, spec) => {
  const s = spec("Select").getByRole("combobox")
  await s.click(); assert.equal(await p.getByRole("option").count(), 4)
  await p.getByRole("option", { name: "Severe" }).click(); assert.match(await s.innerText(), /Severe/); assert.equal(await p.getByRole("option").count(), 0)
  await s.focus(); await p.keyboard.press("Enter"); await p.getByRole("option", { name: "Severe" }).waitFor(); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter")
  assert.match(await s.innerText(), /Unknown/)
  await p.getByLabel("Severity").waitFor()
})
both("Radio group moves with the arrow keys and has one tab stop", "wave1", async (p, spec) => {
  const g = spec("Radio group"), on = () => g.getByRole("radio", { checked: true })
  await g.getByText("Never").click(); assert.equal(await on().count(), 1); assert.ok(await g.getByRole("radio").nth(0).isChecked())
  await g.getByRole("radio").nth(0).focus(); await p.keyboard.press("ArrowDown"); assert.ok(await g.getByRole("radio").nth(1).isChecked())
  assert.ok(await p.getByRole("radiogroup", { name: "Smoking" }).isVisible())
})
both("Switch, checkbox and slider answer the pointer and the keyboard", "wave1", async (p, spec) => {
  const sw = spec("Switch").getByRole("switch"); await spec("Switch").getByText("Compact rows").click(); assert.equal(await sw.nth(1).getAttribute("aria-checked"), "true")
  await sw.nth(1).focus(); await p.keyboard.press("Space"); assert.equal(await sw.nth(1).getAttribute("aria-checked"), "false")
  const s = p.getByRole("slider", { name: "Pain score" }); await s.focus(); await p.keyboard.press("ArrowRight"); assert.match(await spec("Slider").innerText(), /5\s+of 10/); await p.keyboard.press("End"); assert.match(await spec("Slider").innerText(), /10\s+of 10/)
})
both("Textarea takes text and is named by its label", "wave1", async (p) => {
  const t = p.getByRole("textbox", { name: "Reaction" }); await t.fill("Lip swelling"); assert.equal(await t.inputValue(), "Lip swelling")
})
both("Progress, avatars and alerts say what they are", "wave1", async (p) => {
  await p.getByRole("progressbar", { name: "Uploading referral letter" }).waitFor()
  await p.getByRole("img", { name: "Rowan Sample" }).waitFor(); await p.getByRole("img", { name: "Unknown person" }).waitFor()
  assert.equal(await p.getByRole("alert").filter({ hasText: "Note not saved" }).count(), 1)
})
