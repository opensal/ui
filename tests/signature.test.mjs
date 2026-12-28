// Signing, in both editions: only a person can do it, only with their own name, and only after they agree.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { resolve } from "node:path"
import { createServer } from "vite"
import { start } from "./server.mjs"

let app, vite, S
before(async () => { app = await start(); vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } }); S = await vite.ssrLoadModule(resolve("registry/shared/signature.ts")) })
after(async () => { await app?.stop(); await vite?.close() })
const open = async (edition, query = "", size = { width: 390, height: 1400 }) => { const p = await app.browser.newPage({ viewport: size }); p.errors = []; p.on("pageerror", (e) => p.errors.push(String(e))); await p.goto(`${app.url}/${edition}/?board=sign${query}`); await p.waitForSelector("h1"); return p }
const mine = (p) => p.getByRole("region", { name: "Signature of Dr. Test" }), agree = (r) => r.getByRole("checkbox"), use = (r) => r.getByRole("button", { name: "Use this signature" }), log = (p) => p.getByTestId("log").innerText()
const draw = async (p, pad) => { const b = await pad.boundingBox(); await p.mouse.move(b.x + 40, b.y + 60); await p.mouse.down(); for (let i = 1; i < 30; i++) await p.mouse.move(b.x + 40 + i * 7, b.y + 60 + 25 * Math.sin(i / 3)); await p.mouse.up() }

for (const edition of ["sdk", "base"]) {
  test(`${edition}: a person draws, takes a stroke back, agrees and signs`, async () => {
    const p = await open(edition), r = mine(p), pad = r.getByRole("img", { name: /Signature pad/ })
    assert.ok(await use(r).isDisabled()); await agree(r).click(); assert.ok(await use(r).isDisabled(), "agreeing is not signing"); await agree(r).click()
    await draw(p, pad); assert.equal(await pad.getAttribute("aria-label"), "Signature pad, signed"); assert.ok(await use(r).isDisabled(), "a drawing is not signing either")
    await r.getByRole("button", { name: "Undo" }).click(); assert.equal(await pad.getAttribute("aria-label"), "Signature pad, empty"); await draw(p, pad); await r.getByRole("button", { name: "Blue ink" }).click()
    await agree(r).click(); await use(r).click(); await p.getByRole("img", { name: "Signature of Dr. Test" }).waitFor(); assert.deepEqual(JSON.parse(await log(p)), { kind: "drawn", ink: "blue", fine: true }); assert.deepEqual(p.errors, []); await p.close()
  })
  test(`${edition}: with the keyboard alone, a name that is typed right counts, and another name doesn't`, async () => {
    const p = await open(edition), r = mine(p), name = r.getByLabel("Your full name"); await r.getByRole("button", { name: "Type", exact: true }).focus(); await p.keyboard.press("Enter")
    await agree(r).focus(); await p.keyboard.press("Space"); assert.equal(await agree(r).getAttribute("aria-checked"), "true")
    await name.fill("Dr. Toast"); assert.ok(await r.getByText("Type it as it is on the paper: Dr. Test").isVisible()); assert.ok(await use(r).isDisabled())
    await name.fill(" dr.  test "); await r.getByRole("button", { name: "Style 3" }).focus(); await p.keyboard.press("Enter"); await use(r).focus(); await p.keyboard.press("Enter")
    await p.getByText("Signed", { exact: true }).waitFor(); assert.deepEqual(JSON.parse(await log(p)), { kind: "typed", ink: "black", fine: true }); await p.close()
  })
  test(`${edition}: when saving fails, it says nothing was signed, and the signature is still there`, async () => {
    const p = await open(edition), r = p.getByRole("region", { name: "Signature of Rowan Sample" }); assert.equal(await r.getByRole("button", { name: "Saved" }).count(), 0, "a saved one is only offered when there is one")
    await r.getByRole("button", { name: "Type", exact: true }).click(); await r.getByLabel("Your full name").fill("Rowan Sample"); await agree(r).click(); await use(r).click(); await r.getByRole("alert").waitFor(); assert.match(await r.getByRole("alert").innerText(), /Nothing was signed/); assert.equal(await r.getByLabel("Your full name").inputValue(), "Rowan Sample"); await p.close()
  })
  test(`${edition}: it fits phones, and every control is big enough for a finger`, async () => {
    const p = await open(edition, "", { width: 320, height: 1500 }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await mine(p).getByRole("button", { name: "Type", exact: true }).click(); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    for (const b of await mine(p).getByRole("button", { name: /ink|Style/ }).all()) { const s = await b.boundingBox(); assert.ok(s.height >= 44) } await p.close()
  })
}
test("an agent can't draw, type, choose, agree or sign, even with someone who says yes to everything", async () => {
  const p = await open("sdk", "&agent"); await p.waitForFunction(() => window.agent); await p.evaluate(() => { window.answer = true })
  const tell = (ref, action = "press", args) => p.evaluate(async (s) => { try { return await window.agent.act({ steps: [s] }) } catch (e) { return { ok: false, error: String(e) } } }, { ref, action, ...(args && { args }) })
  for (const ref of ["Saved", "Type", "Blue ink", "I am Dr. Test. I want to sign this way, and it counts the same as signing on paper.", "Use this signature", "Bigger"]) await tell(ref)
  const r = mine(p); assert.equal(await agree(r).getAttribute("aria-checked"), "false"); assert.equal(await r.getByRole("button", { name: "Draw" }).getAttribute("aria-pressed"), "true"); assert.equal(await r.getByRole("button", { name: "Black ink" }).getAttribute("aria-pressed"), "true"); assert.equal(await p.getByRole("dialog").count(), 0)
  await r.getByRole("button", { name: "Type", exact: true }).click(); await tell("Your full name", "setValue", ["Dr. Test"]); assert.equal(await r.getByLabel("Your full name").inputValue(), ""); assert.equal(await log(p), ""); await p.close()
})
test("a server can tell a real signature from something else", () => {
  const drawn = { kind: "drawn", strokes: [S.strokeOutline([[10, 10], [20, 25], [40, 30]])], ink: "black" }; assert.ok(S.isSignature(drawn)); assert.ok(S.isSignature({ kind: "typed", name: "Dr. Test", hand: "pen", ink: "blue" }))
  for (const bad of [null, "x", {}, { ...drawn, ink: "red" }, { ...drawn, strokes: [] }, { ...drawn, strokes: ['M0 0"/><script>'] }, { ...drawn, strokes: ["url(https://x.example)"] }, { ...drawn, strokes: Array(201).fill("M0 0Z") }, { kind: "typed", name: "  ", hand: "pen", ink: "blue" }, { kind: "typed", name: "A", hand: "other", ink: "blue" }]) assert.ok(!S.isSignature(bad), JSON.stringify(bad)?.slice(0, 80))
  assert.ok(S.sameName(" rowan  SAMPLE", "Rowan Sample")); assert.ok(!S.sameName("", "")); assert.ok(!S.sameName("Rowan", "Rowan Sample"))
})
