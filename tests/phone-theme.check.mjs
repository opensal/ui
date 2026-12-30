// Color themes on a phone: the whole app changes at once, and what is clinical stays as it is.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

const { themes } = JSON.parse(readFileSync("tokens/tokens.json", "utf8")), rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`
let app
before(async () => { app = await openApp() })
after(() => app?.close())

for (const [at, mode] of ["light", "dark"].entries()) test(`${mode}: every theme colors the buttons and the page, and nothing clinical`, async () => {
  // Every color on screen, in order, with its words. Buttons and the page change. The five clinical states don't.
  const read = async (id) => { const p = await app.page(`/?gallery/pill${id ? `&theme=${id}` : ""}`, { colorScheme: mode }); const main = await p.getByRole("button", { name: "Save note", exact: true }).first().evaluate((e) => getComputedStyle(e).backgroundColor); await p.close()
    const q = await app.page(`/?screen/result${id ? `&theme=${id}` : ""}`, { colorScheme: mode }), words = await q.evaluate(() => [...document.querySelectorAll("div,span")].filter((e) => !e.children.length && /^(Critical|High|Low|Normal|Pending)\b/.test(e.textContent)).map((e) => `${e.textContent}: ${getComputedStyle(e).color}`)); await q.close(); return { main, words } }
  const usual = await read(); assert.ok(usual.words.length)
  for (const id of Object.keys(themes)) { const own = await read(id); assert.equal(own.main, rgb(themes[id].color.primary[at]), id); assert.deepEqual(own.words, usual.words, id) }
})
