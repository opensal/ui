// The CMS-1500 and its maps: nothing is lost on the way, nothing wrong goes out, and only a person sends.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { resolve } from "node:path"
import { createServer } from "vite"
import { start } from "./server.mjs"

let app, vite, C, F, X, H, S, SAMPLE
before(async () => {
  app = await start(); vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  const load = (f) => vite.ssrLoadModule(resolve(`registry/shared/claims/${f}.ts`)); [C, F, X, H, S] = [await load("claim"), await load("cms-1500"), await load("x12-837"), await load("fhir"), await load("stedi")]; SAMPLE = (await load("sample")).SAMPLE_CLAIM
})
after(async () => { await app?.stop(); await vite?.close() })
const copy = (x) => structuredClone(x), child = () => { const c = copy(SAMPLE); c.patient = { name: { last: "Demo", first: "Theo" }, born: "2020-05-09", sex: "M", address: c.patient.address, account: "C2210R1" }; c.insured = { ...c.insured, relation: "Child", name: { last: "Demo", first: "Ada" } }; return c }
/** A claim that uses every box there is. */
const everything = () => ({ ...child(), other: { name: { last: "Demo", first: "Kim" }, policy: "DM80233", plan: "Demo Mutual" }, related: { job: true, auto: true, autoState: "NY", other: true, codes: ["W2", "D9"] }, started: { on: "2026-12-01", what: "439" }, otherDate: { on: "2026-12-02", what: "454" }, offWork: { from: "2026-12-03", to: "2026-12-10" }, hospital: { from: "2026-12-04", to: "2026-12-06" }, referring: { role: "DN", name: { last: "Placeholder", first: "Kai" }, npi: "1234567893", otherId: "0B12" }, note: "Second page follows", outsideLab: { charge: 4500 }, again: { code: "7", original: "881202207" }, approval: "A1182", signed: { patient: "Signature on file", patientOn: "2026-12-28", insured: "Signature on file", clinicianOn: "2026-12-28" }, lines: [{ from: "2026-12-27", to: "2026-12-28", place: "10", code: "99214", modifiers: ["25", "95"], diagnoses: ["E87.5", "E11.22"], charge: 18550, units: 2, emergency: true, screening: true, npi: "1234567893" }] })
/** The form is in capitals without dots, dashes or the payer's number, so compare it like that. */
const printed = (c) => { const flat = (v, k) => (typeof v === "string" ? (["kind", "relation"].includes(k) ? v : ["member", "id", "approval"].includes(k) ? v.toUpperCase().replace(/[\s-]/g, "") : k === "phone" ? v.replace("-", " ") : v.toUpperCase()) : Array.isArray(v) ? v.map((x) => flat(x, k)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([n, x]) => [n, n === "diagnoses" ? x.map((d) => d.replace(".", "")) : flat(x, n)])) : v); const x = flat(c, ""); return x }

test("a claim goes onto the form and comes back the same, with every box in use", () => {
  for (const c of [SAMPLE, child(), everything()]) { const f = F.toCms1500(c); assert.ok(Object.keys(f).every(F.isBox)); assert.deepEqual(F.fromCms1500(f, { payer: c.plan.payer.toUpperCase(), address: c.plan.address.toUpperCase() }), printed(c)) }
  const f = F.toCms1500(everything()); assert.equal(f["24.1.dx"], "AB"); assert.equal(f["24.1.charge"], "185 50"); assert.equal(f["28"], "185 50"); assert.equal(f["21A"], "E875"); assert.equal(f["3"], "05 09 2020"); assert.equal(f["24.1.from"], "12 27 26"); assert.equal(f["11d"], "Yes")
  assert.throws(() => F.toCms1500({ ...SAMPLE, lines: Array(7).fill(SAMPLE.lines[0]) }), /6 services/); assert.throws(() => F.toCms1500({ ...SAMPLE, diagnoses: Array(13).fill("I10") }), /12 diagnoses/); assert.equal(F.isBox("__proto__"), false); assert.equal(F.isBox("24.7.code"), false)
})
test("the checks find what an insurer would send back", () => {
  const known = { member: "SHP 009 118 0245", name: "Sample, Rowan, J", born: "1968-03-14", street: "14 Sample Street", approval: { needed: true, number: "A-1182" } }, good = { ...F.toCms1500(SAMPLE), "23": "A1182" }, bad = (x) => F.checkCms1500({ ...good, ...x }, known).filter((c) => !c.ok)
  assert.deepEqual(bad({}), []); assert.equal(F.checkCms1500(good, known).length, 7)
  for (const [x, box] of [[{ "1a": "SHP009118024" }, "1a"], [{ "2": "SAMPLE, ROBIN" }, "2"], [{ "3": "03 41 1968" }, "2"], [{ "5": "9 OLD ROAD" }, "5"], [{ "5z": "1000" }, "5"], [{ "13": "" }, "12"], [{ "24.1.dx": "C" }, "24"], [{ "24.1.code": "9921" }, "24"], [{ "24.2.charge": "50" }, "24"], [{ "28": "200 00" }, "24"], [{ "24.1.to": "12 27 26" }, "24"], [{ "23": "" }, "23"], [{ "33a": "1234567890" }, "33"], [{ "24.1.npi": "1" }, "33"], [{ "25": "12" }, "33"], [{ "11d": "Yes" }, "9"], [{ "22": "7" }, "22"], [{ "10b": "Yes" }, "10"]]) assert.deepEqual(bad(x).map((c) => c.box), [box], JSON.stringify(x))
  assert.deepEqual(bad({ ...bad({ "1a": "X" })[0].fix }), []); assert.deepEqual(bad({ "23": "" })[0].fix, { "23": "A1182" }); assert.equal(F.checkCms1500({}, {}).filter((c) => c.ok).length, 1, "an empty form passes nothing but the approval")
})
test("an 837P file has every segment in its place", () => {
  const send = { sender: { id: "CLINIC1", name: "Example Clinic", contact: "Frankie Desk", phone: "555-0100" }, receiver: { id: "CLEARING", name: "Example Clearinghouse" }, control: 42, test: true, on: { day: "2026-12-28", time: "10:30" } }, parse = (t) => t.split("~\n").filter(Boolean).map((s) => s.split("*")), get = (all, ...head) => all.filter((s) => head.every((h, i) => s[i] === h))
  const text = X.to837P([SAMPLE, child()], send), s = parse(text); assert.equal(text.split("~")[0].length, 105); assert.equal(s[0][15], "T"); assert.equal(s[0][13], "000000042"); assert.equal(get(s, "IEA")[0][2], "000000042"); assert.equal(get(s, "GS")[0][6], get(s, "GE")[0][2])
  assert.equal(Number(get(s, "SE")[0][1]), s.findIndex((x) => x[0] === "SE") - s.findIndex((x) => x[0] === "ST") + 1, "SE counts the segments")
  assert.deepEqual(get(s, "HL"), [["HL", "1", "", "20", "1"], ["HL", "2", "1", "22", "0"], ["HL", "3", "", "20", "1"], ["HL", "4", "3", "22", "1"], ["HL", "5", "4", "23", "0"]]); assert.deepEqual(get(s, "CLM")[0], ["CLM", "C2207R0", "235", "", "", "11:B:1", "Y", "A", "Y", "Y"]); assert.deepEqual(get(s, "HI")[0], ["HI", "ABK:E875", "ABF:E1122"])
  assert.deepEqual(get(s, "SV1")[0], ["SV1", "HC:99214:25", "185", "UN", "1", "", "", "1:2"]); assert.deepEqual(get(s, "NM1", "IL")[0], ["NM1", "IL", "1", "SAMPLE", "ROWAN", "J", "", "", "MI", "SHP0091180245"]); assert.deepEqual(get(s, "NM1", "QC")[0].slice(0, 5), ["NM1", "QC", "1", "DEMO", "THEO"]); assert.deepEqual(get(s, "PAT")[0], ["PAT", "19"]); assert.deepEqual(get(s, "AMT")[0], ["AMT", "F5", "25"])
  assert.deepEqual(get(s, "SBR").map((x) => [x[2], x[3], x[9]]), [["18", "EX-2200", "CI"], ["", "EX-2200", "CI"]]); const { other: _, outsideLab: _l, ...full } = everything(), t = parse(X.to837P([full], send)); assert.equal(get(t, "CLM")[0][11], "EM:AA:OA:NY"); assert.equal(get(t, "CLM")[0][5], "10:B:7"); assert.deepEqual(get(t, "REF").slice(1), [["REF", "G1", "A1182"], ["REF", "F8", "881202207"]]); assert.deepEqual(get(t, "DTP", "472")[0], ["DTP", "472", "RD8", "20261227-20261228"]); assert.equal(get(t, "SV1")[0][2], "185.5"); assert.equal(get(t, "SV1")[0][9], "Y"); assert.equal(get(t, "SV1")[0][11], "Y")
  const trick = copy(SAMPLE); trick.patient.address.street = "1 Main~NM1*85*2*EVIL"; assert.equal(parse(X.to837P([trick], send)).filter((x) => x[0] === "NM1" && x[1] === "85").length, 1, "a value can't start a segment")
  assert.throws(() => X.to837P([everything()], send), /second plan/); assert.throws(() => X.to837P([{ ...SAMPLE, outsideLab: { charge: 1 } }], send), /outside lab/); assert.throws(() => X.to837P([{ ...SAMPLE, plan: { ...SAMPLE.plan, payer: undefined } }], send), /no number/); assert.throws(() => X.to837P([SAMPLE], { ...send, control: 0 }), /control/)
})
test("FHIR gives the same claim back, and Stedi gets every box", () => {
  for (const c of [SAMPLE, child(), everything()]) { const f = H.fhirClaim.to(c, { created: "2026-12-28" }), back = H.fhirClaim.from(JSON.parse(JSON.stringify(f))), want = copy(c); want.diagnoses = want.diagnoses.map((d) => d.replace(".", "")); want.lines = want.lines.map((l) => ({ ...l, diagnoses: l.diagnoses.map((d) => d.replace(".", "")) })); delete want.plan.address; assert.deepEqual(back, want); const ids = new Set(f.contained.map((x) => `#${x.id}`)); for (const [, r] of JSON.stringify(f).matchAll(/"reference":"([^"]+)"/g)) assert.ok(ids.has(r), r) }
  const s = S.stediClaim.to(SAMPLE); assert.equal(s.insured.memberId, "SHP0091180245"); assert.equal(s.billing.totalCharge, "235.00"); assert.equal(s.patient, undefined); assert.deepEqual(s.serviceLines[0].diagnosisCodes, ["E875", "E1122"]); assert.equal(S.stediClaim.to(child()).patient.relationshipToInsured, "CHILD"); assert.throws(() => S.stediClaim.to(everything()), /second plan/)
})
test("a map of your own is a few lines, both ways", () => {
  const row = { who: { ln: "Sample" }, icd: ["I10"], cents: 100 }, c = C.fillClaim(row, { "patient.name.last": "who.ln", diagnoses: "icd", paid: (r) => r.cents, member: "not.there" }); assert.equal(c.patient.name.last, "Sample"); assert.deepEqual(c.diagnoses, ["I10"]); assert.equal(c.paid, 100); assert.equal(c.member, "")
  assert.deepEqual(C.mapClaim(c, { "a.b": "patient.name.last", dollars: (x) => x.paid / 100, none: "member" }), { a: { b: "Sample" }, dollars: 1 }); assert.throws(() => C.mapClaim(c, { "__proto__.x": "patient.name.last" }), /No such field/); assert.equal({}.x, undefined)
})

const open = async (edition, query = "", size = { width: 1280, height: 1600 }) => { const p = await app.browser.newPage({ viewport: size }); p.errors = []; p.on("pageerror", (e) => p.errors.push(String(e))); await p.goto(`${app.url}/${edition}/?board=claim${query}`); await p.getByRole("heading", { name: "Health insurance claim form" }).waitFor(); return p }
for (const edition of ["sdk", "base"]) {
  test(`${edition}: a wrong box is shown, put right by a person, and the claim goes`, async () => {
    const p = await open(edition), send = p.getByRole("button", { name: "Send claim" }); assert.ok(await send.isDisabled()); await p.getByText("6 of 7 pass").waitFor(); assert.ok(await p.getByText("The card photo shows 10 digits. The claim has 9.").isVisible())
    await p.getByRole("button", { name: "Use this fix" }).click(); await p.getByText("Ready to send").waitFor(); assert.equal(await p.getByLabel("Insured’s ID number", { exact: true }).inputValue(), "SHP0091180245")
    await p.getByLabel("Line 2, charge").fill("60 00"); await p.getByText("Box 28 is not the sum of the charges.").waitFor(); assert.ok(await send.isDisabled()); await p.getByRole("button", { name: "Use this fix" }).click(); await p.getByRole("radio", { name: "No" }).last().click(); await send.click()
    const claim = JSON.parse(await p.getByTestId("log").innerText()); assert.equal(claim.member, "SHP0091180245"); assert.equal(claim.plan.payer, "SAMPLE1"); assert.equal(claim.lines[1].charge, 6000); assert.equal(claim.acceptsAssignment, false); assert.deepEqual(p.errors, []); await p.close()
  })
  test(`${edition}: it explains every box, shows the electronic copy, and says when sending failed`, async () => {
    const p = await open(edition, "&fail"), help = p.getByRole("region", { name: "About this box" }); await p.getByRole("button", { name: /^Box 23,/ }).first().click(); await help.getByText("Approval number").waitFor(); assert.ok(await help.getByText("837P: 2300 REF G1").isVisible())
    await p.getByRole("button", { name: "Use this fix" }).click(); await p.getByRole("button", { name: "Send claim" }).click(); assert.match(await p.getByRole("alert").innerText(), /Nothing went to the insurer/); await p.getByRole("button", { name: "Electronic copy" }).click(); await p.getByText("99214:25, 93000").waitFor(); await p.close()
  })
  test(`${edition}: on a phone the boxes stand below each other and nothing runs off the page`, async () => {
    for (const width of [320, 390, 600, 820, 1024, 1440]) {
      const p = await open(edition, "", { width, height: 1400 }), at = (s) => p.locator(s).boundingBox(), id = p.getByLabel("Insured’s ID number", { exact: true }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `runs off at ${width}`)
      // No box may hide a part of what it says.
      const cut = await p.evaluate(() => [...document.querySelectorAll("[data-box] input")].filter((e) => e.offsetParent && e.value && e.scrollWidth > e.clientWidth + 1).map((e) => e.getAttribute("aria-label"))); assert.deepEqual(cut, [], `cut off at ${width}`)
      const a = await at('[data-box="1a"]'), b = await at('[data-box="2"]'), line3 = p.getByRole("group", { name: "Line 3", exact: true }), line4 = p.getByRole("group", { name: "Line 4", exact: true })
      if (width < 700) { assert.ok(b.y >= a.y + a.height - 1); for (const x of [id, p.getByRole("radio", { name: "Medicare" }), p.getByLabel("Line 1, charge"), p.getByRole("button", { name: "Send claim" })]) assert.ok((await x.boundingBox()).height >= 44, `too small for a finger at ${width}`); assert.ok(await line3.isVisible(), "the next empty one is ready"); assert.ok(!(await line4.isVisible()), "the rest waits") }
      else { assert.ok((await at('[data-box="1"]')).y === a.y, `the boxes are beside each other at ${width}`); assert.ok(await line4.isVisible()) }
      await p.close()
    }
  })
}
test("an agent can't send a claim or use a fix, even with someone who says yes to everything", async () => {
  const p = await open("sdk", "&agent"); await p.waitForFunction(() => window.agent); await p.evaluate(() => { window.answer = true }); for (const ref of ["Use this fix", "Send claim"]) await p.evaluate(async (r) => { try { await window.agent.act({ steps: [{ ref: r, action: "press" }] }) } catch { /* Refused. */ } }, ref)
  assert.equal(await p.getByLabel("Insured’s ID number", { exact: true }).inputValue(), "SHP009118024"); assert.equal(await p.getByTestId("log").innerText(), ""); await p.close()
})
