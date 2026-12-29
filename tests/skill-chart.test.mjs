// The patient chart in the skill, built and used as written. People will paste it, so it has to hold up.
import assert from "node:assert/strict"
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { after, before, test } from "node:test"
import { build } from "vite"
import base from "../vite.docs.config.ts"
import { start } from "./server.mjs"

const DIR = "docs/chart-sample", OUT = "dist/chart-sample"
let app
before(async () => {
  rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true })
  const code = /```tsx\n([\s\S]*?)```/.exec(readFileSync("plugin/skills/build-a-patient-chart/SKILL.md", "utf8"))[1], as = "const adapter = createMockAdapter()"
  assert.ok(code.includes(as))
  // Only the backend changes: an older panel comes first, and the test can lose an answer.
  writeFileSync(`${DIR}/app.tsx`, code.replace(as, `const adapter = createMockAdapter({ drop: (o) => o === (window as never as { lose?: string }).lose, records: { "demo-0042": { labs: [{ id: "old", name: "Blood count", date: "2026-12-04", taken: "Taken 4 Dec", results: [{ id: "h", name: "Hemoglobin", value: "13.8", unit: "g/dL", range: { low: 12, high: 16 } }] }] } } })`))
  writeFileSync(`${DIR}/main.tsx`, `import { createRoot } from "react-dom/client"\nimport App from "./app"\nimport "../style.css"\ncreateRoot(document.getElementById("root")!).render(<App />)\n`)
  writeFileSync(`${DIR}/index.html`, `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>Chart</title></head><body><div id="root"></div><script type="module" src="./main.tsx"></script></body></html>`)
  try { await build({ ...base({ isSsrBuild: false }), configFile: false, logLevel: "error", root: DIR, publicDir: false, build: { outDir: resolve(OUT), emptyOutDir: true, chunkSizeWarningLimit: 4000 } }) } finally { rmSync(DIR, { recursive: true, force: true }) }
  app = await start(OUT)
})
after(async () => { await app?.stop() })
const open = async (options, first = "") => { const p = await app.browser.newPage(options), errors = []; p.on("pageerror", (e) => errors.push(String(e))); await p.addInitScript(`window.lose = ${JSON.stringify(first)}`); await p.goto(app.url + "/"); return { p, errors } }
const lose = (p, what) => p.evaluate((w) => { window.lose = w }, what), focused = (p) => p.evaluate(() => document.activeElement.textContent || document.activeElement.tagName)

test("it opens on the critical result, a failed acknowledgement says so, and focus is never lost", async () => {
  const { p, errors } = await open({ viewport: { width: 1280, height: 900 } }), press = p.getByRole("button", { name: "Acknowledge chemistry" })
  await press.click(); await p.getByLabel("What did you do about it?").fill("Called the patient"); await lose(p, "acknowledge"); await press.press("Enter"); await p.getByText("Not acknowledged yet. Check your connection and try again.").waitFor(); assert.equal(await p.getByLabel("What did you do about it?").inputValue(), "Called the patient")
  await lose(p, ""); await press.press("Enter"); await p.getByText("Acknowledged by Dr. Test, just now. Called the patient").waitFor(); assert.match(await focused(p), /^Acknowledged by/)
  await p.getByRole("button", { name: "Add allergy" }).press("Enter"); assert.equal(await p.evaluate(() => document.activeElement === document.querySelector('input[placeholder^="Medicine"]')), true, "the form takes the focus")
  await p.keyboard.type("Latex"); await p.getByRole("button", { name: "Send for review" }).press("Enter"); await p.getByText("Latex sent for review.").waitFor(); assert.equal(await focused(p), "Add allergy")
  await p.getByRole("button", { name: "Withdraw Latex" }).press("Enter"); await p.getByText("Latex", { exact: true }).waitFor({ state: "detached" }); assert.equal(await focused(p), "Add allergy"); assert.deepEqual(errors, []); await p.close()
})
test("a list that failed never looks like an empty one, and can be tried again", async () => {
  const { p } = await open({ viewport: { width: 1280, height: 900 } }, "list")
  await p.getByText("The lab results did not load.").waitFor(); await p.getByText("The allergies did not load.").waitFor(); assert.equal(await p.getByText(/None recorded|No results yet/).count(), 0)
  await lose(p, ""); await p.getByRole("button", { name: "Try again" }).first().click(); await p.getByText("Potassium").first().waitFor(); await p.close()
})
test("on a phone every button is 44 pixels to a finger, the name stays in view, and nothing scrolls sideways", async () => {
  const { p } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: "dark" }); await p.getByText("Penicillin").waitFor(); await p.getByRole("button", { name: "Add allergy" }).tap()
  const small = await p.locator("button").evaluateAll((all) => all.filter((b) => b.checkVisibility()).map((b) => { const a = getComputedStyle(b, "::after"), more = a.content !== "none" && a.position === "absolute" ? -parseFloat(a.top) - parseFloat(a.bottom) : 0; return [b.textContent.trim() || b.ariaLabel, b.getBoundingClientRect().height + more] }).filter(([, h]) => h < 44)); assert.deepEqual(small, [])
  assert.equal(await p.evaluate(() => document.scrollingElement.scrollWidth), 390); await p.evaluate(() => scrollTo(0, 9999)); await p.waitForTimeout(100); assert.ok((await p.getByRole("heading", { level: 1, name: "Rowan Sample" }).boundingBox()).y >= 0); await p.close()
})
