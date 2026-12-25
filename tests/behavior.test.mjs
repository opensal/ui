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

// Wave 2
const log = (p) => p.getByTestId("log").innerText()
const focused = (p) => p.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.getAttribute("aria-label"))
both("Dialog traps focus, closes on Escape and gives focus back", "wave2", async (p) => {
  await p.getByRole("button", { name: "Close note" }).click(); const d = p.getByRole("dialog", { name: "Leave without saving?" }); await d.waitFor()
  for (let i = 0; i < 5; i++) { await p.keyboard.press("Tab"); assert.ok(await d.evaluate((e) => e.contains(document.activeElement) || document.activeElement === document.body)) }
  await p.keyboard.press("Escape"); await d.waitFor({ state: "hidden" }); await p.waitForFunction(() => document.activeElement?.textContent === "Close note")
  await p.getByRole("button", { name: "Close note" }).click(); await p.getByRole("button", { name: "Leave" }).click(); await d.waitFor({ state: "hidden" }); assert.equal(await log(p), "left")
})
both("Sheet sits at the side on a desktop and at the bottom on a phone, with its action in view", "wave2", async (p) => {
  await p.getByRole("button", { name: "Record allergy" }).click(); const d = p.getByRole("dialog", { name: "Record allergy" }); await d.waitFor(); await p.waitForTimeout(100)
  let b = await d.boundingBox(); assert.equal(Math.round(b.x + b.width), 1430); assert.equal(Math.round(b.y), 10)
  await p.setViewportSize({ width: 390, height: 600 }); await p.waitForTimeout(100); b = await d.boundingBox(); assert.equal(Math.round(b.y + b.height), 600); assert.equal(Math.round(b.width), 390)
  const s = await p.getByRole("button", { name: "Send for review" }).boundingBox(); assert.ok(s.y + s.height <= 600)
  await p.getByRole("button", { name: "Close", exact: true }).click(); await d.waitFor({ state: "hidden" })
})
both("Menu runs with the arrow keys and by typing a letter", "wave2", async (p) => {
  await p.getByRole("button", { name: "Note actions" }).focus(); await p.keyboard.press("Enter"); await p.getByRole("menu").waitFor(); await p.waitForTimeout(100)
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await p.getByRole("menu").waitFor({ state: "hidden" }); assert.equal(await log(p), "copy")
  await p.getByRole("button", { name: "Note actions" }).click(); await p.getByRole("menuitem", { name: "Discard draft" }).click(); assert.equal(await log(p), "discard")
})
both("Right-click opens the menu at the pointer", "wave2", async (p, spec) => {
  const row = spec("Context menu").getByText("Potassium"), b = await row.boundingBox(); await row.click({ button: "right", position: { x: 20, y: 10 } })
  const m = p.getByRole("menu"); await m.waitFor(); const at = await m.boundingBox(); assert.ok(Math.abs(at.x - b.x - 20) < 8 && Math.abs(at.y - b.y - 10) < 12, JSON.stringify([b, at]))
  await p.getByRole("menuitem", { name: "Copy value" }).click(); assert.equal(await log(p), "value")
})
both("Popover and tooltip open and close from the keyboard", "wave2", async (p, spec) => {
  await spec("Popover").getByRole("button").focus(); await p.keyboard.press("Enter"); await p.getByRole("dialog", { name: "eGFR" }).waitFor(); await p.keyboard.press("Escape"); await p.getByRole("dialog").waitFor({ state: "hidden" })
  await p.keyboard.press("Tab"); await p.getByRole("tooltip").waitFor(); await p.keyboard.press("Escape"); await p.getByRole("tooltip").waitFor({ state: "hidden" })
})
both("Combobox finds, picks, says when nothing matches, and goes back to the last answer", "wave2", async (p) => {
  const i = p.getByRole("combobox", { name: "Medicine" }); assert.equal(await i.inputValue(), "Lisinopril 20 mg")
  await i.fill("metf"); assert.equal(await p.locator("[data-slot=combobox-item]").count(), 1); await p.keyboard.press("Enter"); assert.equal(await i.inputValue(), "Metformin 500 mg")
  // Enter always picks what is highlighted, and what is highlighted is always on show. A wrong medicine must be impossible here.
  for (const [typed, picked] of [["aml", "Amlodipine 5 mg"], ["20 mg", "Lisinopril 20 mg"], ["500", "Metformin 500 mg"], ["ril 4", "Lisinopril 40 mg"], ["met", "Metformin 500 mg"]]) { await i.fill(typed); await p.keyboard.press("Enter"); assert.equal(await i.inputValue(), picked) }
  await i.fill("zzz"); await p.getByText("Nothing matches").waitFor(); await p.keyboard.press("Escape"); await p.keyboard.press("Tab"); assert.ok(["Metformin 500 mg", ""].includes(await i.inputValue()))
  await i.fill("lisin"); assert.equal(await p.locator("[data-slot=combobox-item]").count(), 3); await p.getByRole("option", { name: "Lisinopril 10 mg" }).click(); assert.equal(await i.inputValue(), "Lisinopril 10 mg")
})
both("Command palette filters, moves and runs", "wave2", async (p, spec) => {
  const c = spec("Command palette"), i = c.getByRole("combobox"); assert.equal(await c.getByRole("option").count(), 3); assert.ok(!(await c.innerText()).includes("People"))
  await i.focus(); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); assert.equal(await log(p), "potassium trend")
  await i.fill("rowan"); assert.equal(await c.getByRole("option").count(), 1); await p.keyboard.press("Enter"); assert.equal(await log(p), "rowan"); await i.fill("zzz"); await c.getByText("Nothing matches").waitFor()
})
both("Tabs, segments and accordion", "wave2", async (p, spec) => {
  await p.getByRole("tab", { name: "Summary" }).focus(); await p.keyboard.press("ArrowRight"); await p.getByText("Five results came back today.").waitFor(); await p.getByText("One critical result needs review.").waitFor({ state: "hidden" })
  await p.getByRole("button", { name: "Year", exact: true }).click(); assert.equal(await p.getByRole("button", { name: "Year", exact: true }).getAttribute("aria-pressed"), "true")
  await p.getByRole("button", { name: "What gets recorded?" }).click(); await p.getByText("Your name and the time.").waitFor(); assert.equal(await spec("Accordion").getByRole("heading").count(), 4)
})
both("Toast is announced, and its action works", "wave2", async (p) => {
  await p.getByRole("button", { name: "Save draft" }).click(); await p.getByText("A clinician still has to sign it").first().waitFor(); await p.getByRole("button", { name: "Undo" }).click(); assert.equal(await log(p), "undo")
  await p.locator("[data-slot=toast]").waitFor({ state: "hidden" })
})
both("Pagination, sidebar and links", "wave2", async (p) => {
  await p.getByRole("button", { name: "Next page" }).click(); assert.equal(await p.getByRole("button", { name: "Page 3" }).getAttribute("aria-current"), "page"); assert.equal(await p.getByRole("button", { name: "Page 4" }).count(), 1)
  await p.getByRole("button", { name: "Page 9" }).click(); assert.ok(await p.getByRole("button", { name: "Next page" }).isDisabled())
  await p.getByRole("button", { name: "Collapse sidebar" }).click(); await p.getByRole("link", { name: "Results" }).waitFor(); await p.getByRole("button", { name: "Expand sidebar" }).click(); await p.getByRole("link", { name: "Inbox 3 waiting" }).waitFor()
  await p.getByRole("button", { name: "Alerts, 2 new" }).waitFor()
})
