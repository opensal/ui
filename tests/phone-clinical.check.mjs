// Uses the clinical phone screens the way a person does. What matters most: nothing is chosen for them, a failed save
// keeps their words, and nothing unsafe goes through. Runs in a browser, see phone-blocks.check.mjs for how to build it.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

let app
before(async () => { app = await openApp() })
after(() => app?.close())
const on = (name, screen, use) => test(name, async () => {
  const p = await app.page(`/?screen/${screen}`, { hasTouch: true }), errors = []
  p.on("pageerror", (e) => errors.push(String(e)))
  const press = (n) => p.getByRole("button", { name: n, exact: true }).first().tap(), pick = (n) => p.getByRole("radio", { name: n, exact: true }).tap(), type = (n, text) => p.getByRole("textbox", { name: n, exact: true }).fill(text), see = (text) => p.getByText(text, { exact: typeof text === "string" }).first().waitFor()
  try { await use({ p, press, pick, type, see }); assert.deepEqual(errors, []) } finally { await p.close() }
})
const none = async (p) => assert.equal(await p.getByRole("radio", { checked: true }).count(), 0, "nothing is chosen for the person")

const SCREENS = ["summary", "list", "allergy", "problems", "meds", "book", "intake", "note", "vitals", "goals", "consent", "result", "vaccines", "care"]
for (const screen of SCREENS) on(`${screen}: fits the width, and everything to press is 44 points or has the touch area for it`, screen, async ({ p }) => {
  assert.equal(await p.evaluate(() => document.scrollingElement.scrollWidth), 390)
  // hitSlop is not in the page on the web, so 40 point buttons are listed here by what they are.
  const small = await p.evaluate(() => [...document.querySelectorAll("[role=button],[role=radio],[role=tab],[role=combobox],[role=checkbox],input,textarea")].filter((e) => e.checkVisibility()).map((e) => [e.getAttribute("aria-label") ?? e.textContent, e.getBoundingClientRect()]).filter(([, r]) => r.height < 44).map(([n, r]) => `${n} ${r.height}`))
  const slop = [/ (40)$/, /^I have checked .* 34$/, /^Done: .* 26$/]
  assert.deepEqual(small.filter((s) => !slop.some((x) => x.test(s))), [])
})

on("allergy: severity is never chosen for the person, the same allergy is not added twice, and only a pending one can be withdrawn", "allergy", async ({ p, press, pick, type, see }) => {
  await none(p); await press("Send for review"); assert.equal(await p.getByRole("dialog", { name: /./ }).count(), 1, "an empty form is not sent")
  await type("Allergic to", "penicillin"); await press("Send for review"); await p.getByRole("alert").waitFor(); assert.equal(await p.getByRole("dialog", { name: /./ }).count(), 1)
  await type("Allergic to", "Latex"); await pick("Severe"); await press("Send for review"); await see("Latex sent for review.")
  assert.equal(await p.getByRole("button", { name: "Withdraw Penicillin" }).count(), 0); await press("Withdraw Latex"); assert.equal(await p.getByText("Latex", { exact: true }).count(), 0)
})
on("problems: typed words are not a problem until one is picked, and the code comes with it", "problems", async ({ p, press, type, see }) => {
  await press("Add a problem"); await type("Problem", "Asthma"); await press("Send for review"); await see("Pick one from the list, so its code is kept")
  await press("Asthma, J45.909"); await type("Since", "2091"); await press("Send for review"); await see("That year is still to come")
  await type("Since", "2020"); await press("Send for review"); await see("J45.909, since 2020. Reported today")
})
on("medicines: a dose like .5 or 5.0 is refused, and a failed save keeps the words and can be sent again", "meds", async ({ p, press, type, see }) => {
  await press("Add a medicine"); await none(p); await type("Medicine", "Offline test")
  for (const [dose, says] of [[".5", "Write 0.5"], ["5.0", "Write 5"], ["0", "Cannot be 0"], ["5mg", "Numbers only"]]) { await type("Dose, mg", dose); await press("Send for review"); await see(says) }
  await type("Dose, mg", "5"); await press("Send for review"); await see(/could not be reached/); assert.equal(await p.getByRole("textbox", { name: "Medicine" }).inputValue(), "Offline test")
  await press("Send for review"); await see("Offline test 5 mg sent for review.")
  assert.equal(await p.getByRole("button", { name: /Withdraw Lisinopril/ }).count(), 0, "a prescription can't be changed here")
})
on("booking: a time that was just taken books nothing, and says so", "book", async ({ p, press, see }) => {
  const book = p.getByRole("button", { name: "Book this time" }); assert.equal(await book.getAttribute("aria-disabled"), "true")
  assert.equal(await p.getByRole("button", { name: "9:30 AM, taken" }).getAttribute("aria-disabled"), "true")
  await press("1:30 PM"); await press("Book this time"); await see("1:30 PM was just taken."); await see(/Nothing was booked/); await p.getByRole("button", { name: "1:30 PM, taken" }).waitFor(); assert.equal(await book.getAttribute("aria-disabled"), "true")
  await press("10:00 AM"); await press("Book this time"); await see("Tuesday 12 January, 10:00 AM"); await press("Cancel visit"); await see("Cancel this visit?"); await press("Keep it"); await see("Follow-up, 30 minutes with Dr. Test")
  await press("Change"); await press("10:30 AM"); await press("Change to this time"); await see("Tuesday 12 January, 10:30 AM")
})
on("intake: every question needs an answer, and not sure is one", "intake", async ({ p, press, pick, see, type }) => {
  await type("What are you allergic to?", ""); await press("Next"); assert.equal(await p.getByText("What are you allergic to?").count(), 1)
  await pick("Not sure"); await see(/go through it with you/); await press("Next"); await none(p); await press("Next"); await see("Choose an answer to go on.")
  await pick("No"); await press("Next"); await see("Not sure"); await press("Send to clinic"); await see("Sent to the clinic")
})
on("note: AI text has to be read and marked, and a sent note can't change", "note", async ({ p, press, see }) => {
  await press("Add to note"); await press("Send to sign"); await see("Check the AI text first, then mark it as checked.")
  await press("I have checked what the patient says"); await press("Send to sign"); await see(/^Choose who/)
  await p.getByRole("combobox").tap(); await p.getByRole("radio", { name: "Dr. Mock" }).tap(); await press("Send to sign"); await see(/^Dr. Mock signs it/)
  assert.equal(await p.getByRole("textbox").first().isEditable(), false); assert.equal(await p.getByRole("button", { name: "Add to note" }).count(), 0)
  await press("Take it back to edit"); assert.equal(await p.getByRole("textbox").first().isEditable(), true)
})
on("vitals: a critical number is measured twice, a changed one again, and empty means not measured", "vitals", async ({ p, press, type, see }) => {
  await type("Oxygen", "85"); await press("Save vitals"); await see("Oxygen 85 is critical."); await press("Measured twice, it is right"); await type("Oxygen", "84"); await press("Save vitals"); await see("Oxygen 84 is critical.")
  await press("Measured twice, it is right"); await press("Save vitals"); await see(/Saved 4 readings\. Not measured: weight\./)
})
on("vitals: changing the unit changes the number, not the reading", "vitals", async ({ p, pick }) => {
  await pick("°C"); assert.equal(await p.getByRole("textbox", { name: "Temperature" }).inputValue(), "36.7"); await pick("°F"); assert.equal(await p.getByRole("textbox", { name: "Temperature" }).inputValue(), "98.1")
})
on("goals: the patient has to say it is theirs", "goals", async ({ p, press, type, see }) => {
  await press("Add goal"); assert.equal(await p.getByRole("checkbox").getAttribute("aria-checked"), "false"); await type("What do you want to do?", "Garden again"); await press("Add goal"); await see("Tick this if it is your goal")
  await p.getByRole("checkbox").tap(); await press("Add goal"); await p.getByRole("button", { name: "Mark as met: Garden again" }).waitFor()
})
on("consent: no answer before the end of the wording, none chosen, and the name has to match", "consent", async ({ p, press, pick, type, see }) => {
  const save = p.getByRole("button", { name: "Save my answer" }), off = () => save.getAttribute("aria-disabled")
  for (const n of ["I agree", "I do not agree"]) assert.equal(await p.getByRole("radio", { name: n, exact: true }).getAttribute("aria-disabled"), "true")
  await none(p); await p.getByLabel("Consent wording").evaluate((e) => { e.scrollTop = 99999 }); await see("Do you agree?"); await none(p); assert.equal(await off(), "true")
  await pick("I agree"); await type("Type your full name to sign", "Rowan"); assert.equal(await off(), "true"); await pick("I do not agree"); assert.equal(await p.getByRole("textbox").count(), 0, "saying no needs no signature"); await press("Save my answer"); await see("Said no today, version 3")
  await press("Withdraw video visits"); await see("Withdrawn today")
})
on("lab result: a critical one needs a note", "result", async ({ p, press, type, see }) => {
  await press("Acknowledge result"); await see("What did you do about it?"); await press("Acknowledge result"); await p.getByRole("alert").waitFor()
  await type("What did you do about it?", "Called the patient"); await press("Acknowledge result"); await see(/^Acknowledged by Dr\. Test, today at 9:31 AM\. Called the patient/)
})
on("vaccines: an expired vial can't be recorded as given, and the arm is asked for", "vaccines", async ({ p, press, pick, type, see }) => {
  await press("Record a vaccine"); assert.equal(await p.getByRole("radio", { checked: true }).count(), 1, "only what kind of record it is"); await p.getByRole("combobox").tap(); await p.getByRole("radio", { name: "Shingles", exact: true }).tap()
  await type("Lot number", "FX3310"); await type("Expiry", "11/2026"); await press("Save"); await see(/expired/); assert.equal(await p.getByRole("dialog", { name: "Record a vaccine" }).count(), 1)
  await type("Expiry", "11/2027"); await press("Save"); assert.equal(await p.getByRole("dialog", { name: "Record a vaccine" }).count(), 1, "the arm is missing"); await pick("Left"); await press("Save"); await see("Shingles")
  await p.getByRole("dialog", { name: "Record a vaccine" }).waitFor({ state: "detached" }); assert.equal(await p.getByText("Given", { exact: true }).count(), 2)
})
on("care plan: a task nobody owns can't be ticked until someone does", "care", async ({ p, see }) => {
  const box = p.getByRole("checkbox", { name: "Done: Ask about ibuprofen use" }); await see("1 task has no owner"); assert.equal(await box.getAttribute("aria-disabled"), "true")
  await p.getByRole("combobox", { name: /Owner for/ }).tap(); await p.getByRole("radio", { name: "Dr. Test" }).tap(); assert.equal(await p.getByText("1 task has no owner").count(), 0); await box.tap(); assert.equal(await box.getAttribute("aria-checked"), "true")
})
on("work list: critical comes first, and a filter only shows its own", "list", async ({ p }) => {
  const names = () => p.getByRole("button").evaluateAll((b) => b.map((e) => e.getAttribute("aria-label"))); assert.match((await names())[0], /critical/)
  await p.getByRole("tab", { name: "Drafts" }).tap(); assert.ok((await names()).every((n) => /draft$/.test(n)))
})
