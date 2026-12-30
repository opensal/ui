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
  await s.click(); await p.getByRole("option").nth(3).waitFor(); assert.equal(await p.getByRole("option").count(), 4)
  await p.getByRole("option", { name: "Severe" }).click(); await p.getByRole("option").first().waitFor({ state: "detached" }); assert.match(await s.innerText(), /Severe/)
  await s.focus(); await p.keyboard.press("Enter"); await p.getByRole("option", { name: "Severe" }).waitFor()
  // The list opens on the choice already picked. It is on screen a moment before it has the focus.
  await p.waitForFunction(() => { const a = document.activeElement; return (document.getElementById(a?.getAttribute("aria-activedescendant") ?? "") ?? a)?.textContent?.includes("Severe") && (a.getAttribute("role") !== "combobox" || a.hasAttribute("aria-activedescendant")) })
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter")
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
both("Sidebar folds with its button and the [ key, and keeps every name", "nav", async (p) => {
  const open = p.locator("[data-spec=Open]"), side = open.locator("aside"), wide = () => side.evaluate((e) => e.offsetWidth)
  assert.equal(await wide(), 256); assert.equal(await open.getByRole("link", { name: "Rowan Sample 9:30" }).getAttribute("aria-current"), "page")
  const fold = open.getByRole("button", { name: "Fold the sidebar" }); assert.equal(await fold.getAttribute("aria-controls"), await side.getAttribute("id")); await fold.click()
  await p.waitForFunction(() => document.querySelector("[data-spec=Open] aside").offsetWidth === 65)
  for (const name of ["Home", "Inbox 3 waiting", "Results 1 critical", "Referrals 2 waiting", "Settings"]) assert.equal(await open.getByRole("link", { name, exact: true }).count(), 1, name)
  await open.getByRole("link", { name: "Schedule" }).hover(); await p.getByRole("tooltip").getByText("Schedule").waitFor()
  await open.getByRole("button", { name: "Patients today" }).click(); await open.getByRole("link", { name: "Rowan Sample 9:30" }).waitFor()
  await p.evaluate(() => document.activeElement?.blur()); await p.keyboard.press("["); await open.getByRole("button", { name: "Open the sidebar" }).waitFor(); await p.keyboard.press("["); await fold.waitFor()
})
both("Sidebar lists close, the search opens yours, and the clinic can be switched", "nav", async (p) => {
  const open = p.locator("[data-spec=Open]"), list = open.getByRole("button", { name: "Patients today" })
  assert.equal(await list.getAttribute("aria-expanded"), "true"); await list.click(); assert.equal(await open.getByRole("link", { name: /Rowan/ }).count(), 0); assert.equal(await list.getAttribute("aria-expanded"), "false")
  await open.getByRole("button", { name: "Find a patient" }).click(); assert.equal(await log(p), "search")
  await open.getByRole("button", { name: "Example Clinic. Switch clinic" }).click(); await p.getByRole("menuitem", { name: /^Sample Clinic/ }).click(); await open.getByRole("button", { name: "Sample Clinic. Switch clinic" }).waitFor()
})
both("Pagination and links", "wave2", async (p) => {
  await p.getByRole("button", { name: "Next page" }).click(); assert.equal(await p.getByRole("button", { name: "Page 3" }).getAttribute("aria-current"), "page"); assert.equal(await p.getByRole("button", { name: "Page 4" }).count(), 1)
  await p.getByRole("button", { name: "Page 9" }).click(); assert.ok(await p.getByRole("button", { name: "Next page" }).isDisabled())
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
both("Date of birth is typed or picked, says the age, and says what is wrong", "wave3", async (p) => {
  const box = p.getByLabel("Date of birth", { exact: true }), says = (t) => p.getByText(t).waitFor(), open = p.getByRole("button", { name: /^Date of birth, open the calendar/ }), d = p.getByRole("dialog", { name: "Date of birth" }); await says("14 March 1968, 58 years old")
  await box.fill(""); await box.pressSequentially("3142025"); assert.equal(await box.inputValue(), "03/14/2025"); await says("14 March 2025, 21 months old"); await box.fill("2026-12-20"); await says("20 December 2026, 4 days old")
  await box.fill("02/30/2001"); await says("February 2001 has 28 days."); assert.equal(await box.getAttribute("aria-invalid"), "true"); await box.fill("12/25/2026"); await says("This day has not come yet"); await box.fill("14 mar 68"); await box.press("Tab"); assert.equal(await box.inputValue(), "03/14/1968")
  await box.fill(""); await open.click(); await d.waitFor(); await p.waitForFunction(() => document.activeElement?.dataset.pick === "1986"); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowUp"); assert.equal(await p.evaluate(() => document.activeElement.dataset.pick), "1980"); await d.getByRole("button", { name: "2026", exact: true }).click()
  assert.ok(await d.getByRole("button", { name: "December 2026" }).isEnabled()); await d.getByRole("button", { name: "Back to the years" }).click(); await d.getByRole("button", { name: "1968", exact: true }).click(); await d.getByRole("button", { name: "March 1968" }).click(); await d.locator("[data-day='1968-03-14']").click(); await d.waitFor({ state: "hidden" }); await says("14 March 1968, 58 years old")
})
both("A day in a form is typed or picked, and its calendar jumps to any year", "wave3", async (p) => {
  const box = p.getByLabel("Plan starts", { exact: true }), d = p.getByRole("dialog", { name: "Plan starts" }); await p.getByText("Wed, 1 Jan", { exact: true }).waitFor(); await box.fill("11/20/2026"); await p.getByText("Fri, 20 Nov", { exact: true }).waitFor()
  await box.press("Alt+ArrowDown"); await d.waitFor(); await d.getByRole("button", { name: "November 2026, choose a year" }).click(); await d.getByRole("button", { name: "2019", exact: true }).click(); await d.getByRole("button", { name: "June 2019" }).click(); await d.locator("[data-day='2019-06-03']").click(); assert.equal(await box.inputValue(), "06/03/2019")
  await box.fill("06/0"); await box.press("Tab"); await p.getByText("Finish the date, like 03/14/1968").waitFor(); await box.fill(""); await p.getByText("Finish the date").waitFor({ state: "detached" })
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

// Clinical blocks: the record
// Found by its words, because Base UI hides the rest of the page from screen readers while a list is open.
const send = (b) => b.locator("button", { hasText: "Send for review" }).click()
both("Allergies: asks for a name, warns about doubles, never picks a severity, and shows new ones as pending", "record", async (p, spec) => {
  const b = spec("Allergies"), sum = spec("Rowan Sample"); await send(b); await b.getByText("Add what the patient reacts to").waitFor(); assert.equal(await b.locator("[aria-pressed=true]").count(), 0)
  await b.getByLabel("Allergic to").fill(" peniCillin "); await b.getByText("Already on this list").waitFor(); await send(b); assert.equal(await b.getByRole("listitem").count(), 2)
  await b.getByLabel("Allergic to").fill("Latex"); await b.getByLabel("Reaction").fill("Rash"); await send(b); await b.getByText("Latex sent for review.").waitFor(); const row = b.getByRole("listitem").nth(2); await row.getByText("Pending review").waitFor(); await row.getByText("Rash. Reported today").waitFor(); await sum.getByText("Latex").waitFor()
  assert.equal(await b.getByRole("button", { name: "Withdraw Penicillin" }).count(), 0); await b.getByRole("button", { name: "Withdraw Latex" }).click(); await b.getByText("Latex").waitFor({ state: "detached" }); assert.equal(await sum.getByText("Latex").count(), 0)
})
both("A save that fails keeps the words and sends the same key again", "record", async (p, spec) => {
  const b = spec("Allergies"), keys = async () => (await p.getByTestId("keys").textContent()).split(" ").filter(Boolean); await b.getByLabel("Allergic to").fill("Offline test"); await b.getByLabel("Reaction").fill("Hives"); await b.getByRole("button", { name: "Severe" }).click(); await send(b); await b.getByText("The clinic could not be reached.").waitFor()
  assert.equal(await b.getByLabel("Allergic to").inputValue(), "Offline test"); assert.equal(await b.getByLabel("Reaction").inputValue(), "Hives"); assert.equal(await b.getByRole("button", { name: "Severe" }).getAttribute("aria-pressed"), "true"); assert.equal(await b.getByRole("listitem").count(), 2)
  await send(b); await b.getByText("Offline test sent for review.").waitFor(); await b.getByText("Hives, severe. Reported today").waitFor(); const [one, two] = await keys(); assert.ok(one.length > 8); assert.equal(one, two)
  await b.getByRole("button", { name: "Add allergy" }).click(); await b.getByLabel("Allergic to").fill("Latex"); await send(b); await b.getByText("Latex sent for review.").waitFor(); assert.notEqual((await keys())[2], one)
})
both("Problems: free text is refused, and a pick keeps its code", "record", async (p, spec) => {
  const b = spec("Problems"), q = b.getByRole("combobox", { name: "Problem" }), item = p.locator("[data-slot=combobox-item]"); await q.click(); await q.pressSequentially("head"); await p.getByText("Nothing matches").waitFor(); await send(b); await b.getByText("so its code is kept").waitFor(); assert.equal(await b.getByRole("listitem").count(), 3)
  await q.fill("g43"); await item.first().waitFor(); assert.equal(await item.count(), 1); await item.first().click(); assert.equal(await q.inputValue(), "Migraine"); await b.getByLabel("Since").fill("19"); await send(b); await b.getByText("Write the year, like 2019").waitFor(); await b.getByLabel("Since").fill("2015"); await send(b); await b.getByText("G43.909, since 2015. Reported today").waitFor(); await spec("Rowan Sample").getByText("Migraine").waitFor()
  await b.getByRole("button", { name: "Add problem" }).click(); await q.fill("diab"); await item.first().click(); await b.getByText("Already on this list").waitFor()
})
both("Reported medicine: a dose is written safely or not sent, and it never becomes a prescription", "record", async (p, spec) => {
  const b = spec("Reported medicine"), dose = b.getByLabel("Dose, mg"); await b.getByLabel("Medicine", { exact: true }).fill("Aspirin")
  for (const [typed, said] of [[".5", "Write 0.5"], ["5.0", "Write 5"], ["5.", "Write 5"], ["2.50", "Write 2.5"], ["05", "Write 5"], ["abc", "Numbers only"], ["5 mg", "Numbers only"], ["0", "Cannot be 0"], ["0.0", "Write 0"]]) { await dose.fill(typed); await b.getByText(said, { exact: true }).waitFor(); await send(b); assert.equal(await b.getByRole("listitem").count(), 1, typed) }
  await dose.fill("81"); await b.getByRole("button", { name: "Twice" }).click(); await send(b); await b.getByText("Aspirin 81 mg sent for review.").waitFor(); await b.getByText("Twice a day. Reported today").waitFor(); assert.equal(await spec("Prescriptions").getByText("Aspirin").count(), 0)
})
both("Prescriptions are read only, and allergies can't be hidden from the summary", "record", async (p, spec) => {
  const r = spec("Prescriptions"), s = spec("Rowan Sample"); assert.equal(await r.locator("input, textarea, select").count(), 0); assert.equal(await r.getByRole("button").count(), 2); await r.getByRole("button", { name: "Ended" }).click(); await r.getByText("Naproxen").waitFor(); assert.equal(await r.getByText("Lisinopril").count(), 0)
  assert.equal(await s.getByRole("button", { name: "Allergies" }).count(), 0); await s.getByRole("button", { name: "Past visits" }).click(); assert.equal(await s.getByText("Blood test").count(), 0); await s.getByRole("button", { name: "Past visits" }).click(); await s.getByText("Blood test").waitFor()
})

// Clinical blocks: the visit
const act = (b) => (text) => b.getByRole("button", { name: text, exact: true }).click(), log2 = (p) => p.getByTestId("log").textContent()
both("Booking: a time that was just taken books nothing, and a visit can be moved or cancelled after asking", "visit", async (p, spec) => {
  const b = spec("Booking"), go = act(b), book = b.getByRole("button", { name: "Book visit" }); await b.getByRole("button", { name: "2:30 PM" }).waitFor(); assert.ok(await book.isDisabled()); await go("2:30 PM"); await b.getByText("2:30 PM with Dr. Test").waitFor(); await go("Book visit"); await b.getByRole("alert").getByText("Nothing was booked.").waitFor(); assert.ok(await book.isDisabled()); assert.ok(await b.getByRole("button", { name: "2:30 PM, taken" }).isDisabled()); assert.equal(await log2(p), "")
  await go("9:30 AM"); await go("Book visit"); await b.getByText("Tuesday 5 January, 9:30 AM").waitFor(); await go("Change"); await go("10:00 AM"); await go("Change visit"); await b.getByText("Tuesday 5 January, 10:00 AM").waitFor(); assert.match(await log2(p), /booked .*09:30\|moved .*10:00/)
  await go("Cancel visit"); await b.getByText("Cancel this visit?").waitFor(); await go("Keep it"); assert.doesNotMatch(await log2(p), /cancelled/); await go("Cancel visit"); await go("Yes, cancel"); await b.getByText("Pick a time").waitFor(); assert.match(await log2(p), /cancelled$/)
  await b.getByRole("combobox", { name: "Clinician" }).click(); await p.getByRole("option", { name: "Dr. Test" }).click(); await b.getByText("Full").first().waitFor(); assert.ok(await b.getByRole("button", { name: /Full$/ }).first().isDisabled())
})
both("Intake: every question needs an answer, and editing keeps what was written", "visit", async (p, spec) => {
  const b = spec("Intake"), go = act(b); await go("Next"); await go("Next"); await b.getByText("Choose an answer to go on.").waitFor(); await go("Yes"); await go("Next"); await b.getByText("Add at least one").waitFor(); await b.getByLabel("What are you allergic to?").fill("Latex"); await go("Next"); await go("No"); await go("Next"); await b.getByText("None reported").waitFor()
  await go("Edit allergies"); assert.equal(await b.getByLabel("What are you allergic to?").inputValue(), "Latex"); await go("Next"); await go("Next"); await go("Send to clinic"); await b.getByText("1 answer waits for a clinician").waitFor(); assert.equal(JSON.parse(await log2(p)).allergicTo, "Latex")
  await go("Start again"); await go("Next"); await go("Yes"); await b.getByLabel("What are you allergic to?").fill("Latex"); await go("No"); await go("Next"); await go("No"); await go("Next"); await go("Send to clinic"); await b.getByText("A clinician reads your answers").waitFor(); assert.equal(JSON.parse((await log2(p)).split("|")[1]).allergicTo, "", "an answer that was changed to No leaves nothing behind")
})
both("Note: AI text stays out until added, must be checked by a person, and nobody can sign here", "visit", async (p, spec) => {
  const b = spec("Note for Rowan Sample"), go = act(b), says = b.getByLabel("What the patient says", { exact: true }), pick = async (name, option) => { await b.getByRole("combobox", { name }).click(); await p.getByRole("option", { name: option }).click() }; assert.doesNotMatch(await says.inputValue(), /ibuprofen/)
  await go("Add to note"); assert.match(await says.inputValue(), /Feels well\. Taking ibuprofen/); await b.getByText("AI text, not checked").waitFor(); await pick("Who signs it", "Dr. Test"); await go("Send to clinician to sign"); await b.getByText("Check the AI text first").waitFor(); assert.equal(await log2(p), "")
  await pick("Template", "Phone call"); assert.match(await says.inputValue(), /ibuprofen/); assert.match(await b.getByLabel("What you found").inputValue(), /136\/82/); assert.equal(await b.getByLabel("Plan").inputValue(), "")
  await b.getByRole("button", { name: "I have checked what the patient says" }).click(); await pick("Who signs it", "Choose a clinician"); await go("Send to clinician to sign"); await b.getByText("Choose who signs it.").waitFor(); await pick("Who signs it", "Dr. Test"); await go("Send to clinician to sign"); await b.getByText("Dr. Test has the note").waitFor(); assert.ok(await says.isDisabled()); assert.equal(await b.getByRole("button", { name: /^sign/i }).count(), 0); assert.equal(await log2(p), "sent to Dr. Test")
  await go("Take it back to edit"); assert.ok(await says.isEnabled())
})

// Clinical blocks: vitals and results
both("Vitals: impossible numbers are stopped, and empty means not measured", "measure", async (p, spec) => {
  const b = spec("Vitals"), go = act(b), row = (n) => b.getByRole("group", { name: n, exact: true }), box = (n) => b.getByRole("textbox", { name: n, exact: true })
  await box("Systolic").fill(""); await b.getByText("Add both numbers").waitFor(); await go("Save vitals"); await b.getByText("Not saved. Fix blood pressure first.").waitFor(); await box("Systolic").fill("80"); await b.getByText("The first number must be higher").waitFor(); await box("Systolic").fill("136")
  await box("Pulse").fill("abc"); await row("Pulse").getByText("Numbers only").waitFor(); await box("Pulse").fill("740"); await row("Pulse").getByText("Check this number").waitFor(); await go("Save vitals"); assert.equal(await log2(p), ""); await box("Pulse").fill(""); assert.equal(await b.getByText("Not measured").count(), 3)
  await go("°C"); assert.equal(await box("Temperature").inputValue(), "36.7"); await row("Temperature").getByText("Normal").waitFor(); await go("°F"); assert.match(await box("Temperature").inputValue(), /^98(\.1)?$/)
  await box("Weight").fill("195"); await b.getByText("15.4 lb more than last time").waitFor(); await go("kg"); assert.equal(await box("Weight").inputValue(), "88.5"); await b.getByText("kg more than last time").waitFor()
})
both("Vitals: a critical reading is measured again before it is saved, and a new number asks again", "measure", async (p, spec) => {
  const b = spec("Vitals"), go = act(b), box = (n) => b.getByRole("textbox", { name: n, exact: true }); await box("Systolic").fill("192"); await box("Diastolic").fill("124"); await go("Save vitals"); await b.getByText("Blood pressure 192/124 is critical.").waitFor(); assert.equal(await log2(p), "")
  await go("Measured twice, it is right"); await box("Systolic").fill("193"); await go("Save vitals"); await b.getByText("Blood pressure 193/124 is critical.").waitFor(); assert.equal(await log2(p), ""); await go("Measured twice, it is right"); await go("Save vitals"); await b.getByText("Saved 4 readings. Not measured: breathing, weight.").waitFor()
  const saved = JSON.parse(await log2(p)); assert.deepEqual(saved.confirmed, ["systolic", "diastolic"]); assert.deepEqual(saved.r.find((r) => r.id === "systolic"), { id: "systolic", value: 193, unit: "mmHg", level: "critical" }); assert.ok(!saved.r.some((r) => r.id === "weight")); await spec("Vitals trend").getByText("193").waitFor(); await go("Save vitals"); await b.getByText("Nothing to save yet").waitFor()
})
both("Lab results: a critical one needs a note, and a preliminary one can't be acknowledged", "measure", async (p, spec) => {
  const b = spec("Lab results"), go = act(b); await go("Acknowledge chemistry"); await b.getByLabel("What did you do about it?").waitFor(); assert.equal(await log2(p), ""); await go("Acknowledge chemistry"); await b.getByText("A critical result needs a note").waitFor(); assert.equal(await log2(p), "")
  await b.getByLabel("What did you do about it?").fill("Called the patient"); await go("Acknowledge chemistry"); await b.getByText("Acknowledged by Dr. Test, today at 9:31 AM. Called the patient").waitFor(); assert.equal(await log2(p), "ack chem: Called the patient"); assert.equal(await b.getByRole("button", { name: /^Acknowledge / }).count(), 0)
  await go("Outside range"); assert.equal(await b.getByRole("row").getByText("Sodium").count(), 0); await b.getByRole("row").getByText("Potassium").waitFor(); await b.getByRole("button", { name: /^Lipids/ }).click(); await go("Outside range"); await b.getByText("Everything in this panel is inside its range.").waitFor()
  await b.getByRole("button", { name: /^Urine/ }).click(); await b.getByText("You can acknowledge this once it is final.").waitFor(); assert.equal(await b.getByRole("button", { name: /^Acknowledge / }).count(), 0)
  await b.getByRole("button", { name: /^Blood count/ }).click(); await go("Acknowledge blood count"); await b.getByText("Acknowledged by Dr. Test").waitFor()
})

// Clinical blocks: care
both("Immunizations: an expired vial, a double and a missing arm all stop the save", "care", async (p, spec) => {
  const b = spec("Immunizations"), go = act(b), pick = async (option) => { await b.getByRole("combobox", { name: "Vaccine" }).click(); await p.getByRole("option", { name: option }).click() }, rows = () => b.locator("tbody tr").count(); assert.equal(await b.locator("[aria-pressed=true]").count(), 1)
  await go("Save"); await b.getByText("Choose the vaccine.").waitFor(); await pick("Pneumonia"); await b.getByText("Pneumonia is already recorded as given.").waitFor(); await pick("Flu, 2026 to 2027"); await b.getByLabel("Lot number").fill("FX3310"); await b.getByLabel("Expiry").fill("11/2026"); await b.getByText("This vial has expired. Do not give it.").waitFor(); await go("Save"); assert.equal(await rows(), 4)
  await b.getByLabel("Expiry").fill("12/2026"); assert.equal(await b.getByText("has expired").count(), 0); await go("Save"); await b.getByText("Choose which arm.").waitFor(); assert.equal(await rows(), 4); await go("Left"); await go("Save"); await b.getByText("Flu, 2026 to 2027 is on the record.").waitFor(); await b.getByRole("row", { name: /Flu, 2026 to 2027.*FX3310, left arm Given/ }).waitFor()
  await go("Record a vaccine"); await go("Elsewhere"); await pick("Tetanus"); await b.getByLabel("When").fill("2031"); await b.getByText("That is in the future").waitFor(); await go("Send for review"); assert.equal(await rows(), 5); await b.getByLabel("When").fill("2019"); await go("Send for review"); await b.getByText("sent for review.").waitFor(); assert.equal(await b.getByText("Pending review").filter({ visible: true }).count(), 2)
  await go("Record a vaccine"); await go("Not given"); await pick("Hepatitis B"); await go("Save"); await b.getByText("Choose why it was not given.").waitFor(); await go("Unwell today"); await go("Save"); await b.getByRole("row", { name: /Unwell today Not given/ }).waitFor()
})
both("Goals and care plan: the patient has to agree, and nobody ticks a task that has no owner", "care", async (p, spec) => {
  const g = spec("Goals"), go = act(g), c = spec("Care plan"); await g.getByRole("button", { name: "Mark as met: Get my sugar down" }).click(); assert.equal(await g.getByText("Met", { exact: true }).count(), 2); await g.getByRole("button", { name: "Reopen: Get my sugar down" }).click(); await go("Add goal"); await go("Add goal"); await g.getByText("Write the goal").waitFor(); await g.getByText("Agree it with the patient first").waitFor()
  await g.getByLabel("What do you want to do?").fill("Play with my dog"); await go("Add goal"); assert.equal(await g.getByRole("listitem").count(), 3); await g.getByRole("checkbox").click(); await g.getByLabel("By when").fill("By May 2027"); await go("Add goal"); await g.getByRole("listitem").getByText("Play with my dog").waitFor(); await g.getByText("By May 2027", { exact: true }).waitFor()
  await c.getByText("2 tasks have no owner").waitFor(); const task = c.getByRole("checkbox", { name: "Done: Ask about ibuprofen use" }); assert.ok(await task.isDisabled()); await c.getByRole("combobox", { name: "Owner for Ask about ibuprofen use" }).click(); await p.getByRole("option", { name: "Nurse Demo" }).click(); await c.getByText("1 task has no owner").waitFor(); assert.ok(await task.isEnabled())
  await c.getByRole("checkbox", { name: "Done: Book eye check" }).click(); assert.equal(await c.getByText("Overdue").count(), 0); await c.getByRole("button", { name: "Rowan" }).click(); await c.getByText("Nothing here for this person.").waitFor(); await c.getByRole("button", { name: "Everyone" }).click(); assert.ok(await c.getByRole("checkbox", { name: "Done: Book eye check" }).isChecked())
})
both("Consent: locked until read to the end, needs the signer's own name, and records the exact words", "care", async (p, spec) => {
  const b = spec("Consent"), go = act(b), yes = b.getByRole("button", { name: "Yes, I agree" }), save = b.getByRole("button", { name: "Save my answer" }), words = b.getByRole("region", { name: "Consent wording" }), read = (to) => words.evaluate((e, y) => { e.scrollTop = y }, to)
  assert.ok(await yes.isDisabled()); await read(40); await p.waitForTimeout(100); assert.ok(await yes.isDisabled()); await words.focus(); await p.keyboard.press("End"); await b.getByText("Do you agree?").waitFor(); assert.ok(await yes.isEnabled()); assert.equal(await b.getByRole("button", { name: /agree/ }).and(b.locator("[aria-pressed=true]")).count(), 0); assert.ok(await save.isDisabled())
  await yes.click(); await b.getByLabel("Type your full name to sign").fill("Rowan"); await b.getByText("Must match the name you signed in with").waitFor(); assert.ok(await save.isDisabled()); await b.getByLabel("Type your full name to sign").fill("rowan sample"); await save.click(); await b.getByText("You agreed to sharing with a specialist. Saved with the exact wording you read.").waitFor(); await b.getByText("Agreed today, version 3").waitFor(); assert.deepEqual(JSON.parse(await log2(p)), { id: "share", agree: true, name: "rowan sample", version: "3", words: 9 })
  await go("Withdraw sharing with a specialist"); await b.getByText("It stops now.").waitFor(); await go("Read and decide: sharing with a specialist"); assert.ok(await yes.isDisabled(), "locked again"); await read(9999); await go("No, I do not agree"); assert.equal(await b.getByLabel("Type your full name to sign").count(), 0); await save.click(); await b.getByText("Said no today, version 3").waitFor()
  await go("On Example EHR"); await b.getByText("Example EHR shows its own consent screen").waitFor(); assert.equal(await words.count(), 0)
})

// Specialty screens and parts
const told = (p) => p.getByTestId("log").textContent()
both("Tooth chart: a surface can be marked from the drawing or the list, and a failed save keeps it and sends the same key again", "specialty", async (p, spec) => {
  const t = spec("Teeth"), go = act(t), panel = t.getByRole("region", { name: "Selected tooth" }), save = panel.getByRole("button", { name: "Save finding" }); assert.ok(await save.isDisabled()); assert.equal(await panel.getByText("Unsaved").count(), 0)
  await go("Biting, Clear"); await panel.getByText("Unsaved").waitFor(); await panel.locator("svg g path").nth(3).click(); await go("Front side, Decay"); await go("Front side, Clear"); await t.getByRole("button", { name: "Tooth 14, Upper left first molar, decay, front side, decay, biting, not saved" }).waitFor()
  await t.getByRole("button", { name: /^Tooth 3,/ }).click(); await panel.getByRole("heading", { name: "Tooth 3" }).waitFor(); assert.equal(await panel.getByText("Unsaved").count(), 0); await t.getByRole("button", { name: /^Tooth 14,/ }).click(); await panel.getByText("Unsaved").waitFor()
  await save.click(); await panel.getByText("The clinic could not be reached.").waitFor(); await panel.getByText("Unsaved").waitFor(); await save.click(); await panel.getByText("Tooth 14 is saved.").waitFor(); assert.match(await told(p), /tooth 14 .*"occlusal":"decay".* same key true/)
  await go("Two-digit"); await panel.getByRole("heading", { name: "Tooth 26" }).waitFor(); await t.getByRole("button", { name: /^Tooth 11, Upper left|^Tooth 11, Upper right central incisor/ }).waitFor()
})
both("Questionnaires: a missing answer gives no score, a worrying one says to ask in person, and a missing score breaks the line", "specialty", async (p, spec) => {
  await spec("Unfinished").getByText("Not scored. An answer is missing.").waitFor(); await spec("Unfinished").getByText("No answer").waitFor(); assert.equal(await spec("Unfinished").getByText("Ask about this in person").count(), 0)
  await spec("Answers").getByText("of 27, minimal").waitFor(); await spec("Answers").getByText("Ask about this in person before the session ends.").waitFor(); await act(spec("Answers"))("Record what you asked"); assert.equal(await told(p), "asked")
  await act(spec("Scores"))("View as table"); await spec("Scores").getByRole("row", { name: "8 Dec Not filled in" }).waitFor(); await spec("Scores").getByRole("row", { name: "Today 11, moderate" }).waitFor()
})
both("Medicine review and results: nothing is chosen in advance, and only the lab calls a result high", "specialty", async (p, spec) => {
  const m = spec("Medicines"); assert.equal(await m.locator("[aria-pressed=true]").count(), 0); await m.getByText("1 of 1 left").waitFor(); await act(m)("Change"); await m.getByText("All 1 answered").waitFor(); assert.equal(await told(p), "Metformin change")
  assert.equal(await spec("Result").getByText("High", { exact: true }).count(), 0, "40 is over the range, but nobody called it high")
  await act(spec("Growth"))("Weight"); await spec("Growth").getByText("There are no reference curves for weight here").waitFor()
})
both("Gynecology: nothing is answered for her, spotting doesn't make a period longer, and an empty history says to ask", "specialty", async (p, spec) => {
  const c = spec("Choices"); assert.equal(await c.locator("[aria-pressed=true]").count(), 0); await c.getByText("1 of 1 left to ask").waitFor(); await act(c)("Maybe"); await c.getByText("All 1 answered").waitFor(); assert.equal(await told(p), "Tablets maybe")
  await spec("Cycles").getByRole("img", { name: "2 cycles, 29 days apart. 1 to 2 days of bleeding. Up to 1 heavy day." }).waitFor(); assert.equal(await spec("Cycles").locator("[data-kind=high]").count(), 0, "no line was given, so nothing is called high"); await spec("Screening").getByText("No tests on record. Ask her").waitFor()
})
both("Surgery: the patient can't be sent until every item is checked and the decision is made", "specialty", async (p, spec) => {
  const s = spec("Surgery"), send = s.getByRole("button", { name: "Send to operating room" }); assert.ok(await send.isDisabled()); await act(s)("Check: Contact lenses out"); assert.ok(await send.isDisabled(), "a decision is still open"); await act(s)("Record a decision"); await send.click(); assert.match(await told(p), /sent to the operating room$/)
  await act(s)("Fold the sidebar"); await p.waitForTimeout(400); assert.ok((await s.locator("aside").boundingBox()).width < 70); assert.equal(await s.getByRole("navigation", { name: "Breadcrumb" }).getByText("Dev Testcase").count(), 1)
})
/** What is wrong with each section of a screen, seen the way a person with a phone sees it. */
const inspect = () => [...document.querySelectorAll("[data-screen] [data-slot=card], [data-screen] header")].flatMap((card) => {
  const name = card.getAttribute("aria-label") ?? "Patient", edge = card.getBoundingClientRect(), wrong = [], words = [], walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT)
  for (let t = walk.nextNode(); t; t = walk.nextNode()) { const e = t.parentElement; if (!t.textContent.trim() || e.closest(".sr-only") || !e.checkVisibility()) continue; const r = document.createRange(); r.selectNodeContents(t); for (const b of r.getClientRects()) if (b.width > 2) words.push([t.textContent.trim().slice(0, 30), b, e]) }
  for (const [text, b, e] of words) { if (b.right > edge.right - (card.tagName === "HEADER" ? -1 : 7)) wrong.push(`${text} runs over the edge`); const svg = e.closest("svg"); if (svg && parseFloat(getComputedStyle(e).fontSize) * svg.getScreenCTM().a < 10.4) wrong.push(`${text} is too small`) }
  words.forEach(([a, p], i) => words.slice(i + 1).forEach(([b, q]) => { if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 5) wrong.push(`${a} covers ${b}`) }))
  for (const e of card.querySelectorAll("button, a, input, textarea")) { if (!e.checkVisibility()) continue; const more = getComputedStyle(e, "::after"), room = e.getBoundingClientRect().height + (more.position === "absolute" ? -2 * Math.min(0, parseFloat(more.top) || 0) : 0); if (room < 43.5) wrong.push(`${e.getAttribute("aria-label") ?? e.textContent} is ${room} tall to a finger`) }
  for (const e of card.querySelectorAll("*")) { if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1) wrong.push("scrolls sideways"); if (e.tagName === "TEXTAREA" && e.scrollHeight > e.clientHeight + 1) wrong.push("a note is cut off") }
  return wrong.map((w) => `${name}: ${w}`)
})
for (const edition of ["sdk", "base"]) for (const width of [320, 360, 390, 430, 820, 1100]) test(`${edition}: every section of every specialty screen works ${width} wide, with nothing cut off, covered or scrolled sideways`, async () => {
  const phone = width < 500, context = await app.browser.newContext({ viewport: { width, height: 844 }, ...(phone && { hasTouch: true, isMobile: true }) })
  for (const board of ["dentistry", "mental", "urology", "pediatrics", "surgery", "internal", "pregnancy", "gynecology"]) {
    const p = await context.newPage(); await p.goto(`${app.url}/${edition}/?board=${board}`); await p.addStyleTag({ content: "[data-screen] { width: 100% !important }" }); await p.locator("[data-screen] main").waitFor(); await p.waitForTimeout(250)
    assert.deepEqual((await p.evaluate(inspect)).filter((w) => phone || !w.includes("finger")), [], board); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), board); await p.close()
  }
  await context.close()
})

for (const edition of ["sdk", "base"]) for (const width of [390, 820]) test(`${edition}: the clinical blocks fit ${width} wide, and every status stays in view`, async () => {
  for (const board of ["record", "visit", "measure", "care"]) {
    const p = await app.browser.newPage({ viewport: { width, height: 900 } }); await p.goto(`${app.url}/${edition}/?board=${board}`)
    await p.addStyleTag({ content: "main { width: 100% !important; padding: 12px !important } main > div.grid { display: flex !important; flex-direction: column; align-items: stretch !important }" }); await p.locator("[data-slot=card]").first().waitFor(); await p.waitForTimeout(200)
    // Anything cut off on the right, unless it sits in a row of buttons that scrolls by itself.
    const cut = await p.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => e.checkVisibility() && !e.closest("[aria-label='Show tasks for']") && !e.closest("svg") && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().right > innerWidth + 1).map((e) => `${e.tagName} ${(e.getAttribute("aria-label") ?? e.textContent).slice(0, 40)}`)); assert.deepEqual(cut, [], board)
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), board)
    if (board === "care") for (const words of ["Not given", "Pending review", "Overdue"]) assert.ok(await p.getByText(words, { exact: true }).and(p.locator("[data-slot=tag], [data-slot=status], span")).filter({ visible: true }).count(), words)
    if (board === "measure") assert.ok(await p.getByRole("row", { name: /Potassium/ }).getByText("Critical").filter({ visible: true }).count()); await p.close()
  }
})

both("Pills: one component keeps its own shape, toggles hold more than one answer, a tag goes away, and lists follow the field", "pill", async (p, spec) => {
  const on = (n) => spec("Switchers").getByRole("button", { name: n, exact: true }), pressed = async (n) => (await on(n).getAttribute("aria-pressed")) === "true"
  await on("Nausea").click(); assert.deepEqual([await pressed("Hives"), await pressed("Nausea"), await pressed("Swelling")], [true, true, false]); await on("Hives").focus(); await p.keyboard.press("Space"); assert.equal(await pressed("Hives"), false)
  await spec("Tags").getByRole("button", { name: "Remove Dr. Test" }).click(); assert.equal(await spec("Tags").getByText("Dr. Test").count(), 0)
  await spec("Fields").getByRole("combobox", { name: "Severity" }).click(); const row = p.getByRole("option", { name: "Severe" }); await row.waitFor(); assert.ok(await row.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) >= e.offsetHeight / 2)); await row.click()
  await spec("Fields").getByRole("button", { name: /^Next visit/ }).click(); const day = p.getByRole("dialog", { name: "Next visit" }).getByRole("button", { name: /^Tuesday 5 January/ }), b = await day.boundingBox(); assert.ok(Math.abs(b.width - b.height) <= 1, `${b.width} by ${b.height}`)
})
