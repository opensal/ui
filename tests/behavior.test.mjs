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
  const i = p.getByRole("combobox", { name: "Medicine" }), lit = p.locator("[data-slot=combobox-item][data-highlighted]"); assert.equal(await i.inputValue(), "Lisinopril 20 mg")
  await i.fill("metf"); assert.equal(await p.locator("[data-slot=combobox-item]").count(), 1); await lit.waitFor(); await p.keyboard.press("Enter"); assert.equal(await i.inputValue(), "Metformin 500 mg")
  // Enter always picks what is highlighted, and what is highlighted is always on show. A wrong medicine must be impossible here.
  for (const [typed, picked] of [["aml", "Amlodipine 5 mg"], ["20 mg", "Lisinopril 20 mg"], ["500", "Metformin 500 mg"], ["ril 4", "Lisinopril 40 mg"], ["met", "Metformin 500 mg"]]) {
    await i.fill(typed); await lit.waitFor(); await p.keyboard.press("Enter"); assert.equal(await i.inputValue(), picked)
    // Even an Enter that beats the list may pick the right one or nothing, and never another.
    await i.fill(typed); await p.keyboard.press("Enter"); assert.ok([picked, typed].includes(await i.inputValue()))
  }
  await i.fill("metf"); await lit.waitFor(); await p.keyboard.press("Enter"); assert.equal(await i.inputValue(), "Metformin 500 mg")
  // Text that was never chosen must not stay behind looking like an answer.
  await i.fill("zzz"); await p.getByText("Nothing matches").waitFor(); await p.keyboard.press("Tab"); await p.waitForFunction((e) => e.value === "Metformin 500 mg", await i.elementHandle(), { timeout: 3000 })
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

// Wave 3
const lit = (p, title) => p.locator(`[data-spec="${title}"] [data-day][aria-pressed=true]`)
both("Calendar moves by pointer and by keyboard, across months", "wave3", async (p, spec) => {
  const c = spec("Calendar"), at = () => p.evaluate(() => document.activeElement.dataset.day)
  assert.equal(await c.locator("[data-day][tabindex='0']").count(), 1)
  await c.locator("[data-day='2026-12-17']").focus(); await p.keyboard.press("ArrowRight"); assert.equal(await at(), "2026-12-18")
  await p.keyboard.press("ArrowDown"); assert.equal(await at(), "2026-12-25"); await p.keyboard.press("Enter"); assert.equal(await lit(p, "Calendar").getAttribute("data-day"), "2026-12-25")
  await p.keyboard.press("End"); assert.equal(await at(), "2026-12-31"); await p.keyboard.press("ArrowRight"); await c.getByText("January 2027").waitFor()
  await p.waitForFunction(() => document.activeElement.dataset.day === "2027-01-01"); await p.keyboard.press("PageUp"); await c.getByText("December 2026").waitFor()
  await c.getByRole("button", { name: "Thursday 24 December 2026, today, visit booked" }).waitFor(); await c.getByRole("button", { name: "Next month" }).click(); await c.getByText("January 2027").waitFor()
})
both("Date picker opens, refuses the past and weekends, and gives focus back", "wave3", async (p) => {
  const t = p.getByRole("button", { name: /^Next visit/ }), d = p.getByRole("dialog", { name: "Next visit" }); await t.click(); await d.waitFor()
  assert.ok(await d.locator("[data-day='2027-01-09']").isDisabled()); assert.ok(await d.getByRole("button", { name: "Next month" }).isEnabled())
  await d.getByRole("button", { name: "Previous month" }).click(); assert.ok(await d.locator("[data-day='2026-12-23']").isDisabled()); assert.ok(await d.getByRole("button", { name: "Previous month" }).isDisabled())
  await d.getByRole("button", { name: "Next month" }).click(); await d.locator("[data-day='2027-01-12']").click(); await d.waitFor({ state: "hidden" }); assert.match(await t.innerText(), /12 Jan 2027/)
  await t.click(); await d.waitFor(); await p.keyboard.press("Escape"); await d.waitFor({ state: "hidden" }); await p.waitForFunction(() => document.activeElement.tagName === "BUTTON")
})
both("Date of birth shows the age, and refuses a date that is not real", "wave3", async (p) => {
  const day = p.getByLabel("Day", { exact: true }), year = p.getByLabel("Year", { exact: true }); await p.getByText("58 years old").waitFor()
  await day.fill("32"); await p.getByText("Check this date. It is not a real past date.").waitFor(); await day.fill("25"); await year.fill("2025"); await p.getByText("1 year old", { exact: true }).waitFor(); await year.fill("2027"); await p.getByText("not a real past date").waitFor()
})
both("Time picker skips taken times, and carousel moves one card", "wave3", async (p, spec) => {
  const t = spec("Time picker"); assert.ok(await t.getByRole("button", { name: "9:30 AM, taken" }).isDisabled()); await t.getByRole("button", { name: "2:30 PM" }).click(); await t.getByText("2:30 PM").waitFor()
  const c = spec("Carousel"); assert.ok(await c.getByRole("button", { name: "Previous card" }).isDisabled()); await c.getByRole("button", { name: "Next card" }).click(); await c.getByRole("button", { name: "Next card" }).click(); assert.ok(await c.getByRole("button", { name: "Next card" }).isDisabled()); assert.equal(await c.locator("[inert]").count(), 2)
})
both("Resizable panels follow the drag and the arrow keys, within limits", "wave3", async (p) => {
  const h = p.getByRole("separator", { name: "Resize the results list" }), now = async () => Number(await h.getAttribute("aria-valuenow")); await h.focus(); await p.keyboard.press("ArrowRight"); assert.equal(await now(), 44)
  const b = await h.boundingBox(); await p.mouse.move(b.x + 6, b.y + 100); await p.mouse.down(); await p.mouse.move(b.x + 400, b.y + 100); assert.equal(await now(), 62); await p.mouse.move(b.x - 400, b.y + 100); assert.equal(await now(), 28); await p.mouse.up(); await p.mouse.move(b.x, b.y); assert.equal(await now(), 28)
})
both("Date range takes two picks, in either order, and waits for the last day", "wave3", async (p, spec) => {
  const r = spec("Date-range picker"), show = r.getByRole("button", { name: "Show results" }); await r.getByText("29 days", { exact: true }).waitFor()
  await r.locator("[data-day='2026-11-10']").click(); await r.getByText("Pick the last day").waitFor(); assert.ok(await show.isDisabled())
  await r.locator("[data-day='2026-11-03']").click(); await r.getByText("Pick the last day").waitFor(); await r.locator("[data-day='2026-12-02']").click(); await r.getByText("30 days", { exact: true }).waitFor(); assert.ok(await show.isEnabled())
  assert.ok(await r.locator("[data-day='2026-12-25']").isDisabled()); await r.getByRole("button", { name: "Last 7 days" }).click(); await r.getByText("7 days", { exact: true }).waitFor(); assert.equal(await r.getByRole("button", { name: "Last 7 days" }).getAttribute("aria-pressed"), "true")
})
both("Data table sorts, filters, searches and selects, and critical results stay on top", "wave3", async (p, spec) => {
  const t = spec("Data table"), names = () => t.locator("tbody th b").allInnerTexts(), head = (n) => t.getByRole("columnheader", { name: n, exact: true })
  await t.getByRole("button", { name: "Patient" }).click(); assert.equal(await head("Patient").getAttribute("aria-sort"), "ascending"); assert.deepEqual((await names()).slice(0, 3), ["Rowan Sample", "Ada Example", "Ben Placeholder"])
  await t.getByRole("button", { name: "Patient" }).click(); assert.equal(await head("Patient").getAttribute("aria-sort"), "descending"); assert.deepEqual((await names()).slice(0, 2), ["Rowan Sample", "Hal Prototype"])
  await t.getByRole("button", { name: "Next page" }).click(); await t.getByText("7 to 9 of 9").waitFor(); await t.getByRole("button", { name: /^Results/ }).click(); await t.getByText("1 to 5 of 5").waitFor()
  await t.getByLabel("Search patients").fill("0103"); assert.deepEqual(await names(), ["Ben Placeholder"]); await t.getByLabel("Search patients").fill("zzz"); await t.getByText("No patients match").waitFor(); await t.getByRole("button", { name: "Clear search and filter" }).click(); await t.getByText("1 to 6 of 9").waitFor()
  await t.getByRole("checkbox", { name: "Select every one of these patients" }).click(); await t.getByText("6 selected").waitFor(); await t.getByRole("checkbox", { name: "Select Rowan Sample" }).click(); await t.getByText("5 selected").waitFor(); await t.getByRole("button", { name: "Clear", exact: true }).click(); await t.getByRole("heading", { name: "Data table" }).waitFor()
})

// Charts
both("Every chart reads out each value by keyboard and by pointer, and turns into a table", "charts", async (p, spec) => {
  for (const [title, count] of [["Vitals trend", 13], ["Blood pressure", 8], ["Medication timeline", 8], ["Growth chart", 8], ["Line", 12], ["Bar", 6], ["Area", 14], ["Pie and donut", 4]]) {
    const c = spec(title), read = c.getByRole("status"), plot = c.getByRole("group"); await plot.focus(); const seen = new Set()
    for (let i = 0; i < count; i++) { await p.keyboard.press("ArrowRight"); seen.add(await read.innerText()); const r = await read.boundingBox(), b = await c.boundingBox(); assert.ok(r.x >= b.x - 1 && r.x + r.width <= b.x + b.width + 1, `${title}: the readout stays on the card`) }
    assert.equal(seen.size, count, title); await p.keyboard.press("ArrowRight"); assert.ok(seen.has(await read.innerText())); await p.keyboard.press("Escape"); assert.equal(await read.count(), 0)
    await p.keyboard.press("End"); await read.waitFor(); await p.keyboard.press("Home"); assert.equal(await read.innerText(), [...seen][0]); await p.keyboard.press("Escape")
    const area = c.locator("svg [fill=transparent]").first(), a = await area.boundingBox(); if (title !== "Pie and donut") { await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); assert.equal(await read.innerText(), [...seen][0], title); await p.mouse.move(0, 0) }
    await c.getByRole("button", { name: /as a table$/ }).click(); assert.equal(await c.locator("tbody tr").count(), count, title); assert.ok(await c.getByRole("region").evaluate((e) => e.scrollWidth <= e.clientWidth + 1)); await c.getByRole("button", { name: /as a table$/ }).click()
  }
})
