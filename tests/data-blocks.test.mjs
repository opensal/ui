// The blocks on a backend, with a slow and a bad connection.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { start } from "./server.mjs"

let app
before(async () => { app = await start() })
after(() => app?.stop())
const on = (name, use) => { for (const edition of ["sdk", "base"]) test(`${edition}: ${name}`, async () => {
  const p = await app.browser.newPage({ viewport: { width: 1440, height: 1600 } }), errors = []; p.on("pageerror", (e) => errors.push(String(e))); await p.goto(`${app.url}/${edition}/?board=data`); await use(p, p.getByTestId("chart"), p.getByTestId("same")); assert.deepEqual(errors, []); await p.close()
}) }

on("changing patient never shows one person's records under another's name", async (p, chart, same) => {
  await same.getByText("Rowan Sample: ready Type 2 diabetes").waitFor()
  // Watch every change the page makes, not only where it ends.
  await p.evaluate(() => { window.seen = []; const o = document.querySelector("[data-testid=same]"); new MutationObserver(() => window.seen.push(o.textContent)).observe(o, { childList: true, characterData: true, subtree: true }) })
  for (let i = 0; i < 4; i++) { await p.getByText("Ada", { exact: true }).click(); await p.waitForTimeout(i % 2 ? 30 : 120); await p.getByText("Rowan", { exact: true }).click(); await p.waitForTimeout(i % 2 ? 90 : 20) }
  await p.getByText("Ada", { exact: true }).click(); await same.getByText("Ada Example: ready").waitFor(); await p.waitForTimeout(700)
  assert.equal(await same.innerText(), "Ada Example: ready"); const mixed = (await p.evaluate(() => window.seen)).filter((t) => /^Ada/.test(t) && /diabetes/.test(t)); assert.deepEqual(mixed, []); assert.equal(await chart.getByText("Penicillin").count(), 0)
})
on("a lost answer keeps the words, and trying again records it once", async (p, chart) => {
  await chart.getByText("Penicillin").waitFor(); await p.getByText("Bad connection").click(); await chart.getByRole("button", { name: "Add allergy" }).click()
  const box = chart.getByLabel("Allergic to"); await box.fill("Latex"); await chart.getByRole("button", { name: "Send for review" }).click(); await chart.getByText("Check your connection and try again.").waitFor(); assert.equal(await box.inputValue(), "Latex")
  await chart.getByRole("button", { name: "Send for review" }).click(); await chart.getByText("Latex sent for review.").waitFor(); assert.equal(await chart.getByText("Latex", { exact: true }).count(), 1)
  await chart.getByRole("button", { name: "Withdraw Latex" }).click(); await chart.getByText("Latex", { exact: true }).waitFor({ state: "detached" })
})
