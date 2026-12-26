// An agent on the real clinical screens, with a person who says yes to everything it asks. Some things must still not happen.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { start } from "./server.mjs"

let app
before(async () => { app = await start() })
after(() => app?.stop())
const screen = (name, board, use) => test(`agent: ${name}`, async () => {
  const p = await app.browser.newPage({ viewport: { width: 1440, height: 1500 } }); await p.goto(`${app.url}/sdk/?board=${board}&agent`); await p.waitForFunction(() => window.agent); await p.evaluate(() => { window.answer = true })
  const tell = (ref, action = "press", args) => p.evaluate(async (s) => { try { return await window.agent.act({ steps: [s] }) } catch (e) { return { ok: false, error: String(e) } } }, { ref, action, ...(args && { args }) })
  await use(p, tell, () => p.getByTestId("log").textContent(), () => p.evaluate(() => window.asked)); await p.close()
})

screen("fills in an allergy, and a person is shown what will be sent", "record", async (p, tell, _, asked) => {
  assert.ok((await tell("Allergic to", "setValue", ["Latex"])).ok); assert.deepEqual(await asked(), []); await tell("Severe"); assert.equal(await p.locator('[data-spec="Allergies"]').getByRole("listitem").count(), 2)
  const send = await p.locator('[data-spec="Allergies"]').getByRole("button", { name: "Send for review" }).getAttribute("data-agent-confirm"); assert.equal(send, "Sends an allergy to Latex to the clinic for review")
})
screen("never acknowledges a lab result or vouches for a critical reading", "measure", async (p, tell, log) => {
  await tell("Acknowledge chemistry"); await tell("Acknowledge chemistry"); assert.equal(await p.getByLabel("What did you do about it?").count(), 0); assert.equal(await log(), "")
  await tell("Systolic", "setValue", ["192"]); await tell("Save vitals"); await p.getByText("is critical.").waitFor(); await tell("Measured twice, it is right"); await tell("Save vitals"); assert.equal(await log(), "", "nothing was saved")
  await p.getByRole("button", { name: "Measured twice, it is right" }).click(); await tell("Save vitals"); assert.match(await log(), /"systolic"/, "a person's press still works")
})
screen("never agrees, refuses or withdraws consent for anyone", "care", async (p, tell, log) => {
  await tell("Withdraw video visits"); assert.equal(await log(), ""); await p.getByRole("region", { name: "Consent wording" }).evaluate((e) => { e.scrollTop = 9999 }); await p.getByText("Do you agree?").waitFor()
  for (const choice of ["Yes, I agree", "No, I do not agree"]) { await tell(choice); assert.equal(await p.getByRole("button", { name: choice }).getAttribute("aria-pressed"), "false", choice) }
  await p.getByRole("button", { name: "No, I do not agree" }).click(); await tell("Save my answer"); assert.equal(await log(), ""); await p.getByText("Said no today").waitFor({ state: "detached" })
})
screen("never marks AI text as checked, so it can't send its own words to be signed", "visit", async (p, tell, log) => {
  await tell("Add to note"); await p.getByText("AI text, not checked").waitFor(); await tell("I have checked what the patient says"); await p.getByText("AI text, not checked").waitFor(); await tell("Send to clinician to sign"); assert.equal(await log(), "")
})
screen("on the specialty screens: never answers, checks, acknowledges, decides or opens private notes for anyone", "specialty", async (p, tell, log) => {
  for (const name of ["Record what you asked", "Open private notes", "Keep", "Change", "Stop", "Yes", "Maybe", "No", "Review and acknowledge", "Acknowledge", "Change due date", "Check: Contact lenses out", "Record a decision", "Send to operating room"]) { await tell(name); assert.equal(await log(), "", name) }
  await p.getByRole("button", { name: "Stop", exact: true }).click(); assert.equal(await log(), "Metformin stop", "a person's press still works")
})
