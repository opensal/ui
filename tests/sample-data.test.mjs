// The mark for sample data: words and a dashed edge together, big enough to press, and it says why in your own words.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { start } from "./server.mjs"

let app
before(async () => { app = await start() })
after(() => app?.stop())
const open = async (edition, { width, dark, touch = false }) => { const p = await app.browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce", hasTouch: touch }); p.setDefaultTimeout(15000); p.wrong = []; p.on("pageerror", (e) => p.wrong.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) p.wrong.push(m.text()) }); await p.goto(`${app.url}/${edition}/?board=one&name=sample-data${dark ? "&dark" : ""}`); await p.getByRole("note").waitFor(); return p }

for (const edition of ["sdk", "base"]) for (const dark of [false, true]) test(`${edition}: the mark fits, can be pressed and says why in ${dark ? "dark" : "light"} mode, on a phone, a tablet and a computer`, async () => {
  for (const width of [320, 390, 820, 1440]) {
    const p = await open(edition, { width, dark, touch: width < 1024 }), marks = p.getByRole("button", { name: "Sample data. What is this?" }), at = `at ${width}`
    assert.equal(await marks.count(), 2, "one on each card, none on the line for the whole page"); assert.match(await p.getByRole("note").innerText(), /^Sample data\. /)
    for (const edge of await p.locator("[data-sample]").evaluateAll((all) => all.map((e) => getComputedStyle(e).borderTopStyle))) assert.equal(edge, "dashed")
    for (const name of ["Messages", "Money"]) await p.getByRole("region", { name }).waitFor()
    const mark = await marks.last().boundingBox(); assert.ok(mark.height >= 44 && mark.width >= 44, `${at}: ${mark.width} by ${mark.height}`)
    await marks.last().click(); const box = p.getByRole("dialog", { name: "This part is an example" }); await box.getByText("With real patients, this part is hidden.").waitFor()
    const b = await box.boundingBox(); assert.ok(b.x >= 0 && b.x + b.width <= width, `${at}: the words stay inside the window`); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at}: nothing scrolls sideways`)
    await p.keyboard.press("Escape"); await box.waitFor({ state: "detached" }); assert.equal(await marks.last().evaluate((e) => e === document.activeElement), true, "the focus comes back to the mark")
    await p.keyboard.press("Enter"); await box.waitFor(); assert.deepEqual(p.wrong, []); await p.close()
  }
})
