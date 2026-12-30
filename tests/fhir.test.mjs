// The FHIR connection and the SMART sign-in, against a pretend record system that follows the public standards. No real one is involved.
import assert from "node:assert/strict"
import { generateKeyPairSync } from "node:crypto"
import { resolve } from "node:path"
import { after, test } from "node:test"
import { createServer } from "vite"
import { ADA, BASE, fhirServer, GHOST, ROWAN, smartServer } from "./fhir-server.mjs"

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const load = (f) => vite.ssrLoadModule(resolve(`registry/shared/data/${f}.ts`)), { createFhirAdapter, allowedBy } = await load("fhir"), { createSmart, memoryStore } = await load("smart"), { adapterChecks } = await load("conformance"), { createClinicalHandler } = await load("server"), { createHttpAdapter } = await load("http")
const make = (s, o) => createFhirAdapter({ baseUrl: BASE, timeZone: "America/New_York", token: () => "t", fetch: s.fetch, ...o }), key = (k = "k1") => ({ idempotencyKey: k })
const everything = async (a, type, id = ROWAN) => { const all = []; let cursor; do { const r = await a.list(id, type, { cursor }); assert.ok(r.ok, `${type}: ${r.error?.kind}`); all.push(...r.value.items); cursor = r.value.next } while (cursor); return all }

const KINDS = [["FHIR", {}, {}], ["FHIR, two to a page", { size: 2 }, {}], ["FHIR that can't check for a repeat, and answers a save with an address", { conditional: false, quiet: true, include: false }, {}], ["FHIR, one patient chosen at sign-in", {}, { patientId: ROWAN }], ["FHIR, only allowed to read allergies", {}, { scopes: "openid launch patient/AllergyIntolerance.rs patient/Patient.r" }], ["FHIR, reading only", {}, { saves: false }], ["FHIR with little in it", { can: { MedicationStatement: "", Encounter: "", DocumentReference: "", Consent: "", Goal: "s", Condition: "s", Appointment: "" } }, {}]]
for (const [name, server, options] of KINDS) for (const c of adapterChecks({ make: () => make(fhirServer(server), options), patientId: ROWAN, forbiddenPatientId: options.patientId ? ADA : GHOST, ...(!options.patientId && { otherPatientId: ADA }) })) test(`${name}: ${c.name}`, c.run)

test("the chart shows what is on the record in the server's own words, and never what was a mistake or is over", async () => {
  const a = make(fhirServer()), allergies = await everything(a, "allergies")
  assert.deepEqual(allergies.map((x) => [x.substance.text, x.reaction, x.severity, x.source]), [["Penicillin", "Hives, Anaphylaxis", "severe", "High risk"], ["Allergy with no name (code 102263004)", undefined, undefined, undefined], ["Latex", undefined, undefined, "Not confirmed"]])
  assert.deepEqual(allergies[0].substance.codings, [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "7980", display: "Penicillin G" }])
  assert.deepEqual((await everything(a, "problems")).map((p) => [p.problem.text, p.since, p.source]), [["Type 2 diabetes", "2019", undefined], ["Asthma", "age 12", "In remission"]])
  assert.deepEqual((await everything(a, "reportedMedicines")).map((m) => [m.medicine.text, m.dose, m.frequency]), [["Ibuprofen", "400 mg", "As needed"], ["Fish oil", undefined, undefined]])
  const drugs = await everything(a, "prescriptions"); assert.deepEqual(drugs.map((p) => [p.medicine.text, p.directions, p.prescriber, p.date, p.status, p.over]), [["Lisinopril 20 MG Oral Tablet", "One tablet, once a day", "Dr. Test", "2026-02-03", undefined, undefined], ["Warfarin", "Directions not given", undefined, undefined, undefined, true], ["Metformin", "Directions not given", undefined, undefined, "On hold", undefined]])
  // FHIR says how many refills were allowed. That isn't how many are left.
  assert.ok(drugs.every((d) => d.refills === undefined))
  assert.deepEqual((await everything(a, "immunizations")).map((i) => [i.vaccine.text, i.status, i.date, i.lot, i.arm, i.reason]), [["Flu, 2025 to 2026", "given", "2025-10-14", "FX2201", "left", undefined], ["Tetanus", "given", "June 2019", "T9", undefined, undefined], ["Shingles", "not_given", "2026", undefined, undefined, "Patient said no"]])
  assert.deepEqual((await everything(a, "goals")).map((g) => [g.text, g.detail, g.due]), [["Walk most days", "Aim: Steps, 6000 a day", "By 1 Mar 2027"]])
  assert.deepEqual((await everything(a, "consents")).map((c) => [c.name, c.status, c.detail]), [["Sharing with a specialist", "agreed", "Agreed 3 Feb 2026"], ["Research", "undecided", "On file. Read the document for what it allows"]])
  // On the clinic's own clock: 04:30 in London time is still the evening before in New York. A finished appointment isn't a second visit.
  assert.deepEqual((await everything(a, "visits")).map((v) => [v.reason, v.at, v.clinician]), [["Follow-up", "2027-01-05T10:30", "Dr. Test"], ["Office visit", "2026-11-02T23:30", "Dr. Test"]])
  assert.deepEqual((await everything(a, "notes")).map((n) => [n.title, n.status, n.date]), [["Progress note", "signed", "2026-11-02"], ["Letter", "filed", undefined]])
  assert.deepEqual((await a.patient(ROWAN)).value, { name: "Rowan Sample", sex: "Female", birthDate: "1968-03-14", recordNumber: "DEMO-0042" }); assert.deepEqual((await a.patient(ADA)).value, { name: "Ada Example" })
})

test("lab results keep the lab's own digits, flags and corrections, and say so when one can't be read", async () => {
  for (const options of [{}, { include: false }, { size: 2 }]) {
    const panels = await everything(make(fhirServer(options)), "labs"); assert.deepEqual(panels.map((p) => [p.name, p.date, p.preliminary]), [["Biopsy", "2026-12-26", true], ["Blood chemistry", "2026-12-24", undefined], ["Potassium", "2026-11-02", undefined], ["Potassium", "2026-10-02", undefined], ["Loose test", "2026-09-01", undefined]])
    const by = Object.fromEntries(panels[1].results.map((r) => [r.name, r])); assert.equal(panels[1].taken, "Taken 24 Dec 2026, 7:40 AM"); assert.equal(panels[0].results[0].value, "None yet")
    assert.deepEqual([by.Potassium.value, by.Potassium.critical, by.Potassium.range, by.Potassium.history], ["6.2", true, { low: 3.5, high: 5.1 }, [{ label: "2 Oct 2026", value: 4.9 }, { label: "2 Nov 2026", value: 5.3 }]])
    // Two ranges for two ages: neither is drawn. High with no range is still high. Abnormal words are still abnormal.
    assert.equal(by.Sodium.range, undefined); assert.deepEqual([by.CRP.flag, by.CRP.range, by.CRP.corrected], ["high", undefined, "The lab corrected this result."]); assert.deepEqual([by.Culture.value, by.Culture.flag], ["Growth seen", "abnormal"]); assert.equal(by.Troponin.value, "<0.01"); assert.equal(by.Lactate.value, "Could not be read")
  }
  const raw = fhirServer({ twist: ({ method, type, id }) => (method === "GET" && type === "DiagnosticReport" && !id ? new Response('{"resourceType":"Bundle","entry":[{"resource":{"resourceType":"DiagnosticReport","id":"z","status":"final","category":[{"coding":[{"code":"LAB"}]}],"code":{"text":"Says \\"value\\": 7.0, here"},"subject":{"reference":"Patient/rowan-1"},"effectiveDateTime":"2026-12-01","contained":[{"resourceType":"Observation","id":"c","status":"final","code":{"text":"pH"},"valueQuantity":{"value":7.0,"unit":"pH"}}],"result":[{"reference":"#c"}]}}]}', { status: 200 }) : null) })
  const [z] = (await everything(make(raw), "labs")).filter((p) => p.id === "z"); assert.equal(z.results[0].value, "7.0"); assert.equal(z.name, 'Says "value": 7.0, here'); assert.equal(z.taken, "Taken 1 Dec 2026")
  const alone = await everything(make(fhirServer({ can: { Observation: "r" } })), "labs"); assert.equal(alone.find((p) => p.name === "Blood chemistry").results[0].earlier, "unknown")
})

test("what is saved is complete, unconfirmed, and nothing in it is made up", async () => {
  const s = fhirServer(), a = make(s, { user: "Practitioner/dr-9" }), add = async (type, record, k) => { const r = await a.add(ROWAN, type, record, key(k)); assert.ok(r.ok, r.error?.kind); return s.sent.at(-1) }
  const allergy = await add("allergies", { substance: { text: "Peanuts" }, severity: "severe" }, "a"); assert.equal(allergy.verificationStatus.coding[0].code, "unconfirmed"); assert.equal(allergy.reaction, undefined); assert.match(allergy.note[0].text, /severe.*reaction was not given/); assert.deepEqual(allergy.recorder, { reference: "Practitioner/dr-9" }); assert.deepEqual(allergy.patient, { reference: `Patient/${ROWAN}` })
  const none = await add("allergies", { substance: { text: "No known allergies" } }, "b"); assert.equal(none.code.coding[0].code, "716186003")
  assert.equal((await add("problems", { problem: { text: "Migraine" }, since: "2020" }, "c")).onsetDateTime, "2020"); assert.equal((await add("problems", { problem: { text: "Back pain" }, since: "last winter" }, "d")).onsetString, "last winter")
  const med = await add("reportedMedicines", { medicine: { text: "Zinc" }, dose: "50 mg", frequency: "Every day" }, "e"); assert.deepEqual(med.dosage, [{ text: "50 mg, Every day", timing: { code: { text: "Every day" } }, doseAndRate: [{ doseQuantity: { value: 50, unit: "mg" } }] }]); assert.deepEqual(med.informationSource, { reference: `Patient/${ROWAN}` })
  const shot = await add("immunizations", { vaccine: { text: "Tetanus" }, status: "pending", date: "June 2015", place: "Abroad" }, "f"); assert.deepEqual([shot.occurrenceString, shot.primarySource, shot.reportOrigin.text, shot.performer], ["June 2015", false, "Abroad", undefined])
  const goal = await a.add(ROWAN, "goals", { text: "Sleep by 11", detail: "4 nights a week", due: "By June 2027" }, key("g")); assert.deepEqual(goal.value.record, { id: goal.value.record.id, text: "Sleep by 11", detail: "4 nights a week", due: "By June 2027" })
  assert.equal((await a.add(ROWAN, "goals", { text: " " }, key("h"))).error.kind, "invalid"); assert.equal((await a.add(ROWAN, "prescriptions", { medicine: { text: "x" } }, key("i"))).error.kind, "unsupported")
})

test("vital signs carry their codes and units, blood pressure is one measurement, and a critical one is measured twice", async () => {
  for (const options of [{}, { conditional: false }]) {
    let dead = true; const s = fhirServer({ ...options, lose: ({ type }) => type === "Observation" && s.sent.length === 2 && dead }), a = make(s), readings = [{ id: "systolic", value: 136, unit: "mmHg" }, { id: "pulse", value: 72, unit: "bpm" }, { id: "temperature", value: 98.6, unit: "°F" }, { id: "weight", value: 71.4, unit: "kg" }], o = { ...key("v"), confirmed: [] }
    // The second one is saved and its answer lost. Trying again makes the rest and repeats nothing.
    assert.equal((await a.saveVitals(ROWAN, readings, o)).error.kind, "unreachable"); dead = false; assert.deepEqual((await a.saveVitals(ROWAN, readings, o)).value, { outcome: "applied" }); assert.equal(s.sent.length, 4)
    const [bp, pulse, temp, weight] = s.sent; assert.equal(bp.code.coding[0].code, "85354-9"); assert.deepEqual(bp.component[0].valueQuantity, { value: 136, unit: "mmHg", system: "http://unitsofmeasure.org", code: "mm[Hg]" }); assert.equal(bp.component[1].dataAbsentReason.coding[0].code, "not-performed"); assert.equal(pulse.valueQuantity.code, "/min"); assert.equal(temp.valueQuantity.code, "[degF]"); assert.equal(weight.valueQuantity.code, "kg")
    assert.equal((await a.saveVitals(ROWAN, [{ id: "pulse", value: 190, unit: "bpm", level: "critical" }], o)).error.kind, "invalid"); assert.equal((await a.saveVitals(ROWAN, [{ id: "weight", value: 11, unit: "stone" }], { ...key("w"), confirmed: [] })).error.kind, "invalid")
  }
})

test("a goal is marked on the newest version only, and everything else in it stays as it was", async () => {
  const s = fhirServer(), a = make(s), r = await a.setGoalMet(ROWAN, "g1", true); assert.equal(r.value.met, true); const put = s.seen.find((x) => x.method === "PUT"); assert.equal(put.headers["if-match"], 'W/"1"'); assert.deepEqual(JSON.parse(put.body).extension, [{ url: "https://ehr.example/keep-me", valueDecimal: 1 }]); assert.deepEqual(JSON.parse(put.body).target[0].detailQuantity, { value: 6000, unit: "a day" })
  const raced = fhirServer({ twist: ({ method, rows }) => { if (method === "PUT") rows.find((x) => x.id === "g1").meta.versionId = "7" } }); assert.deepEqual((await make(raced).setGoalMet(ROWAN, "g1", true)).error, { kind: "conflict", reason: "changed" }); assert.equal((await a.setGoalMet(ROWAN, "g9", true)).error.kind, "not_found_or_not_permitted")
})

test("it stops when a page can't be read, is about someone else, or is on another server", async () => {
  const told = [], ask = async (twist, type = "allergies", options) => { told.length = 0; const s = fhirServer({ twist }), r = await make(s, { onProblem: (p) => told.push(p), ...options }).list(ROWAN, type); return [r.ok ? r.value : r.error.kind, s] }, bundle = (entry, link) => new Response(JSON.stringify({ resourceType: "Bundle", entry, link }), { status: 200 }), on = (use) => ({ method, type, id }) => (method === "GET" && type === "AllergyIntolerance" && !id ? use() : null)
  assert.equal((await ask(on(() => bundle([{ resource: { resourceType: "AllergyIntolerance", id: "x", patient: { reference: `Patient/${ADA}` }, code: { text: "Not hers" } } }]))))[0], "not_found_or_not_permitted"); assert.deepEqual(told, [{ status: 200, code: "another-patient", resource: "AllergyIntolerance" }])
  assert.equal((await ask(on(() => bundle([{ resource: { resourceType: "AllergyIntolerance", id: "x", patient: { reference: `https://other.example/fhir/Patient/${ROWAN}` }, code: { text: "Another server's" } } }]))))[0], "not_found_or_not_permitted")
  assert.equal((await ask(on(() => bundle([{ search: { mode: "outcome" }, resource: { resourceType: "OperationOutcome", issue: [{ severity: "error", code: "suppressed" }] } }]))))[0], "unreachable")
  const [gone, s] = await ask(on(() => bundle([], [{ relation: "next", url: "https://evil.example/fhir/r4/AllergyIntolerance?x=1" }]))); assert.equal(gone, "unreachable"); assert.ok(s.seen.every((x) => new URL(x.url).origin === "https://ehr.example"))
  // The cursor comes back from a browser. It can't send the token somewhere else, or open someone else's chart.
  const t = fhirServer(), a = make(t); for (const cursor of ["0|https://evil.example/fhir/r4/AllergyIntolerance", "0|https://ehr.example/admin", "9|", "nonsense", `0|${BASE}/AllergyIntolerance?patient=${ADA}`, `0|${BASE}/Patient/${ADA}`]) { const r = await a.list(ROWAN, "allergies", { cursor }); assert.equal(r.ok, false, cursor) } assert.ok(t.seen.every((x) => x.url.startsWith(BASE)))
  for (const [status, kind] of [[401, "signed_out"], [403, "not_found_or_not_permitted"], [429, "rate_limited"], [500, "unreachable"], [400, "unreachable"]]) { assert.equal((await ask(({ type, sorry }) => (type === "AllergyIntolerance" ? sorry(status, "processing") : null)))[0], kind); assert.doesNotMatch(JSON.stringify(told), /SECRET|Rowan|rowan/) }
  assert.equal((await make(fhirServer({ version: "5.0.0" })).capabilities()).error.kind, "unsupported"); assert.equal((await make(fhirServer(), { token: () => null }).list(ROWAN, "allergies")).error.kind, "signed_out")
  const all = fhirServer(); await make(all, { token: () => "abc" }).list(ROWAN, "allergies"); assert.ok(all.seen.every((x) => x.redirect === "error")); assert.equal(all.seen.find((x) => x.url.endsWith("/metadata")).headers.authorization, undefined); assert.ok(all.seen.filter((x) => !x.url.endsWith("/metadata")).every((x) => x.headers.authorization === "Bearer abc"))
})

test("scopes in both spellings mean what the standard says, and nothing is offered that wasn't allowed", async () => {
  const v1 = allowedBy("patient/AllergyIntolerance.read user/Goal.write patient/Consent.*"), v2 = allowedBy(["patient/Observation.rs?category=x|laboratory", "patient/*.c", "launch", "patient/Goal.sr"]); assert.deepEqual([v1("AllergyIntolerance", "s"), v1("AllergyIntolerance", "c"), v1("Goal", "c"), v1("Goal", "r"), v1("Consent", "d"), v1("Condition", "s")], [true, false, true, false, true, false]); assert.deepEqual([v2("Observation", "s"), v2("Observation", "u"), v2("Condition", "c"), v2("Goal", "s")], [true, false, true, false]); assert.equal(allowedBy(undefined), null)
  const can = (await make(fhirServer(), { scopes: "patient/Patient.r patient/AllergyIntolerance.crs patient/Goal.rs patient/Condition.c" }).capabilities()).value; assert.deepEqual(can.add, { allergies: "applied", problems: "applied" }); assert.deepEqual(Object.entries(can.read).filter(([, v]) => v).map(([k]) => k), ["allergies", "goals"]); assert.equal(can.goalMet, false); assert.equal(can.vitals, false)
  // Can be made, but not looked through, on a server that can't check for a repeat: then a lost answer could make two.
  assert.deepEqual((await make(fhirServer({ conditional: false }), { scopes: "patient/Condition.c" }).capabilities()).value.add, {})
})

test("it refuses to run where a person could read the token", () => {
  assert.throws(() => createFhirAdapter({ baseUrl: "http://ehr.example/fhir", timeZone: "UTC" }), /https/); assert.throws(() => createFhirAdapter({ baseUrl: BASE, timeZone: "Mars/Base" }), /time zone/)
  globalThis.document = {}; try { assert.throws(() => createFhirAdapter({ baseUrl: BASE, timeZone: "UTC" }), /server/); assert.throws(() => smart(smartServer()), /server/) } finally { delete globalThis.document }
})

/* ---------- Signing in ---------- */
const APP = "https://app.example", SECRET = "a-long-secret-for-tests-only-0123456789", SCOPES = "openid fhirUser offline_access patient/*.cruds"
const smart = (s, { server = {}, ...o } = {}) => createSmart({ servers: [{ id: "city", name: "City Hospital", fhirUrl: `${BASE}/`, clientId: "app-1", ...server }], callbackUrl: `${APP}/smart/callback`, home: "/chart", failed: "/sign-in", scopes: SCOPES, store: memoryStore(), secret: SECRET, fetch: s.fetch, ...o })
const jarOf = () => { const all = new Map(); return { take: (r) => { for (const c of r.headers.getSetCookie()) { const [, k, v] = /^([^=]+)=([^;]*)/.exec(c); if (/Max-Age=0/.test(c)) all.delete(k); else all.set(k, v) } return r }, ask: (path, init = {}) => new Request(new URL(path, APP), { ...init, headers: { cookie: [...all].map(([k, v]) => `${k}=${v}`).join("; "), ...init.headers } }), all } }
const from = (s, m, how = `/smart/launch?iss=${encodeURIComponent(BASE)}&launch=xyz`) => async (jar, change) => { const out = jar.take(await (how.includes("launch?") ? m.launch(jar.ask(how)) : m.start(jar.ask(how)))), to = out.headers.get("location"); return { out, to, back: to.startsWith("https://ehr") ? jar.take(await m.callback(jar.ask(s.agree(to, change)))) : null } }

for (const [name, how, launch] of [["from inside the record system", undefined, "xyz"], ["from the app's own page", "/smart/start?server=city", null]]) test(`a person signs in ${name}, and no token reaches the browser`, async () => {
  const s = smartServer(), m = smart(s), jar = jarOf(), { out, to, back } = await from(s, m, how)(jar), q = new URL(to).searchParams
  assert.equal(q.get("launch"), launch); assert.equal(q.get("scope").split(" ").includes(launch ? "launch" : "launch/patient"), true); assert.equal(q.get("redirect_uri"), `${APP}/smart/callback`); assert.equal(back.headers.get("location"), "/chart"); assert.deepEqual([...jar.all.keys()], ["__Host-smart"])
  const set = back.headers.getSetCookie().find((c) => c.startsWith("__Host-smart=")); for (const part of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) assert.ok(set.includes(part), part)
  const session = await m.session(jar.ask("/me")); assert.deepEqual([session.server, session.patientId, session.encounterId, session.user, session.needsPatientBanner], [{ id: "city", name: "City Hospital" }, ROWAN, "enc-1", "Practitioner/dr-9", true]); assert.doesNotMatch(JSON.stringify([session, [...jar.all], out.headers.get("location"), back.headers.get("location")]), /access-|refresh-/); assert.equal(await m.session(new Request(`${APP}/me`)), null)
})

test("what a person turned off on the app's own page is never asked for, and a made-up address asks for no more", async () => {
  const asks = async (q) => { const s = smartServer(), m = smart(s, { scopes: "openid fhirUser offline_access patient/Patient.r patient/AllergyIntolerance.crs patient/Condition.rs" }), { to } = await from(s, m, `/smart/start?server=city${q}`)(jarOf()); return new URL(to).searchParams.get("scope").split(" ").sort() }, base = ["fhirUser", "launch/patient", "openid", "patient/Patient.r"]
  assert.deepEqual(await asks("&see=AllergyIntolerance&add="), [...base, "patient/AllergyIntolerance.rs"].sort()); assert.deepEqual(await asks("&see=&add=AllergyIntolerance&keep=1"), [...base, "offline_access", "patient/AllergyIntolerance.c"].sort())
  assert.deepEqual(await asks("&see=Observation,*,patient/Condition.cruds&add=Condition"), base); assert.equal((await asks("")).length, 7)
})

test("signed in, the chart works end to end through the app's own route, for that patient only", async () => {
  const s = smartServer({ scope: "patient/Patient.r patient/AllergyIntolerance.crs openid" }), data = fhirServer({ token: () => s.state.access }), m = smart(s), jar = jarOf(); await from(s, m)(jar)
  const route = createClinicalHandler({ authorize: async (request) => { const c = await m.connection(request); return c && { adapter: createFhirAdapter({ ...c, timeZone: "America/New_York", fetch: data.fetch }) } } }), app = createHttpAdapter({ url: `${APP}/api/clinical`, fetch: (u, init) => route(jar.ask(u, { ...init, headers: { ...init.headers, origin: APP } })) })
  assert.deepEqual((await app.list(ROWAN, "allergies")).value.items.map((x) => x.substance.text).slice(0, 1), ["Penicillin"]); assert.equal((await app.list(ADA, "allergies")).error.kind, "not_found_or_not_permitted"); assert.equal((await app.patient(ADA)).error.kind, "not_found_or_not_permitted"); assert.equal((await app.list(ROWAN, "problems")).error.kind, "unsupported")
  assert.equal((await app.add(ROWAN, "allergies", { substance: { text: "Kiwi" } }, key())).value.outcome, "applied"); assert.deepEqual(data.sent[0].recorder, { reference: `${"Practitioner/dr-9"}` })
  const out = jar.take(await m.signOut(jar.ask("/smart/sign-out", { method: "POST", headers: { origin: APP } }))); assert.equal(out.status, 204); assert.deepEqual(s.log.revoked, ["refresh-1"]); assert.equal((await app.list(ROWAN, "allergies")).error.kind, "not_found_or_not_permitted")
})

test("the app proves who it is with nothing, a secret or a key, the way it was registered", async () => {
  const jar = jarOf(), a = smartServer({ secret: "s3cret" }); assert.equal((await from(a, smart(a, { server: { clientSecret: "s3cret" } }))(jar)).back.headers.get("location"), "/chart"); assert.equal(a.log.token[0].form.client_id, undefined)
  for (const [type, options] of [["ec", { namedCurve: "P-384" }], ["rsa", { modulusLength: 2048 }]]) { const pair = generateKeyPairSync(type, options), privateKey = { ...pair.privateKey.export({ format: "jwk" }), kid: "mine" }, b = smartServer({ publicKey: pair.publicKey.export({ format: "jwk" }) }), m = smart(b, { server: { privateKey } }); assert.equal((await from(b, m)(jarOf())).back.headers.get("location"), "/chart"); const keys = await (await m.keys()).json(); assert.equal(keys.keys[0].kid, "mine"); for (const k of ["d", "p", "q", "dp", "dq", "qi"]) assert.equal(keys.keys[0][k], undefined) }
})

test("a sign-in that was forged, repeated, refused or for something else goes nowhere", async () => {
  const s = smartServer(), m = smart(s), says = (r) => r.headers.get("location")
  assert.equal(says(await m.launch(new Request(`${APP}/x?iss=https://evil.example/fhir&launch=1`))), "/sign-in?problem=unknown_server"); assert.equal(says(await m.start(new Request(`${APP}/x?server=nobody`))), "/sign-in?problem=unknown_server")
  // Someone else's link, opened in this person's browser.
  const theirs = jarOf(), link = s.agree(says(theirs.take(await m.launch(theirs.ask(`/x?iss=${BASE}&launch=1`))))); assert.equal(says(await m.callback(jarOf().ask(link))), "/sign-in?problem=expired"); const almost = jarOf(); almost.all.set([...theirs.all.keys()][0], "a".repeat(43)); assert.equal(says(await m.callback(almost.ask(link))), "/sign-in?problem=expired"); assert.equal(s.log.token.length, 0); assert.equal(says(theirs.take(await m.callback(theirs.ask(link)))), "/chart"); assert.equal(says(await m.callback(theirs.ask(link))), "/sign-in?problem=expired")
  const no = jarOf(), to = says(no.take(await m.launch(no.ask(`/x?iss=${BASE}&launch=1`)))), r = await m.callback(no.ask(`/smart/callback?error=access_denied&error_description=<script>&state=${new URL(to).searchParams.get("state")}`)); assert.equal(says(r), "/sign-in?problem=not_allowed")
  for (const idToken of [{ aud: "someone-else" }, { iss: "https://evil.example" }, { nonce: "old" }, { exp: 1 }]) { const b = smartServer({ idToken }), j = jarOf(); assert.equal(says((await from(b, smart(b))(j)).back), "/sign-in?problem=server_trouble", JSON.stringify(idToken)); assert.equal(j.all.size, 0) }
  const older = smartServer({ openid: false }), o = smart(older), oj = jarOf(); await from(older, o)(oj); assert.equal((await o.session(oj.ask("/"))).user, "Practitioner/dr-9")
  const lost = smartServer({ patient: null }); assert.equal(says((await from(lost, smart(lost))(jarOf())).back), "/sign-in?problem=server_trouble", "rights to one patient, and no patient")
  assert.equal((await m.signOut(new Request(`${APP}/x`, { method: "POST", headers: { origin: "https://evil.example" } }))).status, 403); assert.equal((await m.signOut(new Request(`${APP}/x`))).status, 405)
  assert.throws(() => smart(s, { home: "//evil.example" }), /your own site/); assert.throws(() => smart(s, { home: "https://evil.example" }), /your own site/); assert.throws(() => smart(s, { secret: "short" }), /32/); assert.throws(() => smart(s, { server: { fhirUrl: "http://ehr.example" } }), /https/)
})

test("a token is renewed once, kept sealed, and a sign-in ends when it should", async () => {
  const kept = new Map(), store = { get: async (k) => kept.get(k) ?? null, set: async (k, v) => { kept.set(k, v) }, delete: async (k) => { kept.delete(k) } }, s = smartServer({ expires: 30 }), m = smart(s, { store }), jar = jarOf(); await from(s, m)(jar)
  assert.equal(kept.size, 1); for (const [k, v] of kept) assert.doesNotMatch(`${k} ${v}`, new RegExp(`access|refresh|rowan|${jar.all.get("__Host-smart")}`))
  const all = await Promise.all(Array.from({ length: 5 }, () => m.connection(jar.ask("/")))); assert.equal(s.log.token.filter((t) => t.form.grant_type === "refresh_token").length, 1); assert.equal(new Set(await Promise.all(all.map(async (c) => c.patientId))).size, 1)
  s.state.dead = true; assert.equal(await m.session(jar.ask("/")), null); assert.equal(kept.size, 0)
  const short = smartServer({ refresh: false, expires: 1 }), n = smart(short), j2 = jarOf(); await from(short, n)(j2); await new Promise((d) => setTimeout(d, 1100)); assert.equal(await n.session(j2.ask("/")), null)
  // An entry moved under another name, or changed, opens nothing.
  const b = smartServer(), k2 = new Map(), st = { get: async (k) => k2.get(k) ?? null, set: async (k, v) => { k2.set(k, v) }, delete: async (k) => { k2.delete(k) } }, mm = smart(b, { store: st }), j = jarOf(); await from(b, mm)(j); const [name, value] = [...k2][0]; k2.set(name, `${value.slice(0, -4)}AAAA`); assert.equal(await mm.session(j.ask("/")), null)
  const framed = smart(smartServer(), { embedded: true }); assert.match((await framed.launch(new Request(`${APP}/x?iss=${BASE}&launch=1`))).headers.getSetCookie()[0], /SameSite=None; Partitioned/)
})
