// The ClinikAPI connection, against a pretend server that follows the public API's documentation. No real clinic is involved.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { after, test } from "node:test"
import { createServer } from "vite"

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const load = (f) => vite.ssrLoadModule(resolve(`registry/shared/data/${f}.ts`)), { createClinikApiAdapter, clinicInstant, clinicTime } = await load("clinikapi"), { adapterChecks } = await load("conformance")
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`, CLINIC = id(1), ROWAN = id(42), ADA = id(17), DR = id(301), DR2 = id(302), FOLLOW = id(201), NEW = id(202)
const SCOPES = ["patients:read", "allergies:read", "allergies:write", "conditions:read", "conditions:write", "medications:read", "medications:write", "appointments:read", "appointments:write", "appointments.availability:read", "notes:read"]

/** What the published reference says about each address the connection uses. Every call in this file is held to it. */
const { operations } = JSON.parse(readFileSync("tests/clinikapi-contract.json", "utf8")), RULES = Object.entries(operations).map(([name, rule]) => { const [method, path] = name.split(" "); return { ...rule, name, method, fixed: !path.endsWith("}"), like: new RegExp(`^${path.replace(/\{\w+\}/g, "[^/]+")}$`) } }).sort((a, b) => b.fixed - a.fixed)
const used = new Set()
function inReference(method, path, query, body, key) {
  const rule = RULES.find((r) => r.method === method && r.like.test(path)); assert.ok(rule, `${method} ${path} is not in the reference`); used.add(rule.name)
  for (const q of query.keys()) assert.ok(rule.query?.includes(q), `${rule.name} takes no ${q}`)
  for (const field of Object.keys(body ?? {})) assert.ok(rule.body?.includes(field), `${rule.name} takes no ${field}`)
  for (const field of rule.required ?? []) assert.ok(field in (body ?? {}), `${rule.name} needs ${field}`)
  if (rule.needsKey) assert.ok(key, `${rule.name} needs an idempotency key`)
}
function pretendClinic({ scopes = SCOPES, granted = scopes, automatic = false } = {}) {
  let n = 1000; const seen = [], keys = new Map(), busy = new Set(), base = { review_status: "confirmed", verification_status: "confirmed", clinical_status: "active", accepted_by: "clinic", submission_id: null }
  const rows = {
    allergies: [{ ...base, id: id(501), entry: "structured", substance: { text: "Penicillin", code: { system: "rxnorm", code: "7980" } }, reactions: [{ manifestation: ["hives"], severity: "mild" }, { manifestation: ["swelling"], severity: "severe" }] }, { ...base, id: null, entry: "legacy_text", clinical_status: null, substance: { text: "Peanuts", code: null }, reactions: [] }, { ...base, id: null, submission_id: id(502), review_status: "rejected", verification_status: "unconfirmed", entry: "structured", substance: { text: "Rejected thing" }, reactions: [] }, { ...base, id: id(503), entry: "structured", verification_status: "refuted", substance: { text: "Refuted thing" }, reactions: [] }, { ...base, id: id(501), submission_id: id(504), review_status: "pending", entry: "structured", substance: { text: "Penicillin" }, reactions: [] }, { ...base, id: id(505), accepted_by: "automatic", verification_status: "unconfirmed", entry: "structured", substance: { text: "Latex" }, reactions: [] }],
    conditions: [{ ...base, id: id(511), title: "Asthma", code: { system: "icd-10-cm", code: "J45.909" }, onset_date: "2019-05-01" }, { ...base, id: id(512), title: "Old thing", clinical_status: "resolved" }],
    "medication-statements": [{ ...base, id: id(521), medication: { text: "Ibuprofen", code: null }, dosage: { text: "400 mg", frequency: "As needed" }, status: "active" }, { ...base, id: id(522), medication: { text: "Stopped thing" }, status: "stopped" }],
    prescriptions: [{ id: id(531), medication: { name: "Lisinopril" }, dosage: "20 mg", frequency: "Once a day", status: "dispensed", prescribed_at: null }],
    notes: [{ id: id(541), title: "Follow-up", is_signed: false }],
    appointments: [{ id: id(601), patient_id: ROWAN, service_id: FOLLOW, clinician_id: DR, start_at: "2027-01-12T15:30:00Z", timezone: "America/New_York", status: "scheduled" }, { id: id(602), patient_id: ADA, service_id: FOLLOW, clinician_id: DR, start_at: "2027-01-13T15:30:00Z", timezone: "America/New_York", status: "scheduled" }],
  }
  const reply = (status, body) => new Response(JSON.stringify(body), { status }), problem = (status, code) => reply(status, { status, code, title: code, detail: "SECRET DETAIL Rowan", request_id: "req_1" })
  const fetch = async (url, init) => {
    const u = new URL(url), path = u.pathname.replace(/^\/v1/, ""), body = init.body && JSON.parse(init.body), key = init.headers["idempotency-key"]; seen.push({ method: init.method, path, query: u.searchParams, body, key, init })
    inReference(init.method, path, u.searchParams, body, key)
    assert.equal(u.host, "api.clinikehr.com"); if (init.headers.authorization !== "Bearer ehr_test_x") return problem(401, "invalid_key")
    if (path === "/me") return reply(200, { key_id: "k", clinic_id: null, scopes }); if (path === "/connections") return reply(200, { data: [{ clinic_id: CLINIC, granted_scopes: granted }], has_more: false, next_cursor: null })
    const [, , clinic, kind, item, act] = path.split("/"), scope = { "medication-statements": "medications", prescriptions: "medications" }[kind] ?? kind; if (clinic !== CLINIC) return problem(404, "not_found"); const needs = kind === "appointments" && ["services", "clinicians", "availability"].includes(item) ? "appointments.availability:read" : `${scope}:${init.method === "GET" ? "read" : "write"}`; if (!granted.includes(needs)) return problem(403, "scope_missing")
    if (kind === "patients") return item === ROWAN ? reply(200, { data: { id: ROWAN, first_name: "Rowan", last_name: "Sample", gender: "female", date_of_birth: "1968-03-14", mrn: "DEMO-0042" } }) : problem(404, "not_found")
    if (init.method !== "GET" && kind !== "appointments") {
      if (!key) return problem(400, "invalid_request"); if (body.patient_id !== ROWAN) return problem(404, "not_found")
      const before = keys.get(key); if (before) return before.words === init.body ? reply(202, { data: before.data, idempotent_replay: true }) : problem(409, "idempotency_key_reused")
      const { patient_id, ...payload } = body, sub = id(++n), data = { submission_id: sub, patient_id, review_status: automatic ? "confirmed" : "pending", result_record_id: automatic ? id(++n) : null, payload }; keys.set(key, { words: init.body, data })
      const wire = kind === "conditions" ? { title: body.title, code: body.code ? { system: body.code_system, code: body.code } : null } : kind === "allergies" ? { substance: body.substance ?? { text: "No known allergies" }, reactions: body.reactions ?? [], entry: "structured" } : { medication: body.medication, dosage: body.dosage, status: "active" }
      rows[kind].push({ ...base, ...wire, id: data.result_record_id, submission_id: sub, review_status: data.review_status, verification_status: "unconfirmed", accepted_by: automatic ? "automatic" : null }); return reply(202, { data })
    }
    if (kind === "appointments" && item === "services") return reply(200, { data: [{ id: FOLLOW, name: "Follow-up", duration_minutes: 30, is_active: true }, { id: NEW, name: "New problem", duration_minutes: 45, is_active: true }, { id: id(203), name: "Gone", is_active: false }] })
    if (kind === "appointments" && item === "clinicians") return reply(200, { data: [{ id: DR, display_name: "Dr. Test" }, { id: DR2, display_name: "Dr. Mock" }] })
    if (kind === "appointments" && item === "availability") return reply(200, { timezone: "America/New_York", data: ["09:00", "09:30"].flatMap((time) => [DR, DR2].filter((d) => !u.searchParams.get("clinician_id") || d === u.searchParams.get("clinician_id")).map((clinician_id) => ({ clinician_id, date: "2027-01-12", time, capacity: 1 }))) })
    if (kind === "appointments" && item) {
      const a = rows.appointments.find((x) => x.id === item); if (!a) return problem(404, "not_found"); if (init.method === "GET") return reply(200, { data: a }); if (!key) return problem(400, "invalid_request")
      if (act === "cancel") a.status = "cancelled"; else Object.assign(a, body); return reply(200, { data: a })
    }
    if (kind === "appointments" && init.method === "POST") { if (!key) return problem(400, "invalid_request"); const b4 = keys.get(key); if (b4) return reply(200, { data: b4.data }); const at = `${body.clinician_id} ${body.start_at}`; if (busy.has(at)) return problem(409, "slot_taken"); busy.add(at); const a = { id: id(++n), timezone: "America/New_York", status: "scheduled", ...body }; rows.appointments.push(a); keys.set(key, { data: a }); return reply(200, { data: a }) }
    const who = u.searchParams.get("patient_id"); if (who !== ROWAN) return problem(404, "not_found")
    const all = (rows[kind] ?? []).filter((r) => (!r.patient_id || r.patient_id === who) && (u.searchParams.get("review_status") === "all" || !r.review_status || r.review_status === "confirmed")), from = Number(u.searchParams.get("starting_after") ?? 0)
    return reply(200, { data: all.slice(from, from + 3), has_more: all.length > from + 3, next_cursor: all.length > from + 3 ? String(from + 3) : null })
  }
  return { seen, rows, fetch, make: (o) => createClinikApiAdapter({ apiKey: "ehr_test_x", clinicId: CLINIC, fetch, ...o }) }
}
const everything = async (a, type) => { const all = []; let cursor; do { const r = await a.list(ROWAN, type, { cursor }); assert.ok(r.ok, r.error?.kind); all.push(...r.value.items); cursor = r.value.next } while (cursor); return all }

for (const [name, options] of [["ClinikAPI", {}], ["ClinikAPI, only allowed to read allergies", { scopes: ["patients:read", "allergies:read", "allergies:write"], granted: ["patients:read", "allergies:read"] }]])
  for (const c of adapterChecks({ make: () => pretendClinic(options).make(), patientId: ROWAN, forbiddenPatientId: ADA, otherPatientId: ADA })) test(`${name}: ${c.name}`, c.run)

test("the chart shows what the clinic holds: plain names and unreviewed records too, never what was rejected or ruled out", async () => {
  const a = pretendClinic().make(), allergies = await everything(a, "allergies")
  assert.deepEqual(allergies.map((x) => [x.substance.text, x.severity, x.source]), [["Penicillin", "severe", undefined], ["Peanuts", undefined, undefined], ["Latex", undefined, "No clinician has reviewed this yet"]])
  assert.equal(allergies[0].reaction, "hives, swelling"); assert.deepEqual(allergies[0].substance.codings, [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "7980" }])
  assert.deepEqual(await everything(a, "problems"), [{ id: id(511), problem: { text: "Asthma", codings: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "J45.909" }] }, since: "2019" }]); assert.deepEqual((await everything(a, "reportedMedicines")).map((m) => m.medicine.text), ["Ibuprofen"])
  assert.deepEqual((await everything(a, "visits")).map((v) => [v.reason, v.at, v.clinician]), [["Follow-up", "2027-01-12T10:30", "Dr. Test"]])
})
test("what is sent keeps every word and code, and invents nothing", async () => {
  const c = pretendClinic(), a = c.make(), add = async (type, record, k) => { const r = await a.add(ROWAN, type, record, { idempotencyKey: k }); return { r, body: c.seen.at(-1).body } }
  assert.deepEqual((await add("problems", { problem: { text: "Asthma", codings: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "J45.909" }] }, since: "2019" }, "1")).body, { patient_id: ROWAN, title: "Asthma", code: "J45.909", code_system: "icd-10-cm", notes: "Since 2019, as reported." })
  assert.deepEqual((await add("allergies", { substance: { text: "Dust", codings: [{ system: "http://clinic.example/codes", code: "D1" }] }, severity: "severe" }, "2")).body, { patient_id: ROWAN, substance: { text: "Dust", code: { system: "local", code: "D1" } }, note: "Severity as reported: severe. The reaction was not given." })
  assert.equal((await add("allergies", { substance: { text: "Wool" }, reaction: "Rash", severity: "unknown" }, "3")).body.note, "The person is not sure how severe it is."); assert.deepEqual((await add("allergies", { substance: { text: "NKDA" } }, "4")).body, { patient_id: ROWAN, no_known_allergies: true })
  const count = c.seen.length, tooLong = await a.add(ROWAN, "allergies", { substance: { text: "Wool" }, reaction: "x".repeat(101) }, { idempotencyKey: "5" }); assert.equal(tooLong.error.kind, "invalid"); assert.equal(c.seen.length, count, "nothing is cut short and sent")
  assert.equal((await pretendClinic({ automatic: true }).make().add(ROWAN, "allergies", { substance: { text: "Wool" } }, { idempotencyKey: "6" })).value.outcome, "applied")
})
test("a visit is only moved or cancelled for the patient it belongs to", async () => {
  const c = pretendClinic(), a = c.make(), slot = (await a.slots(ROWAN, { serviceId: FOLLOW, clinicianId: null })).value[1]; assert.equal(slot.start, "2027-01-12T09:30"); assert.equal(slot.id, `${DR}|2027-01-12T14:30:00Z`)
  for (const visit of [id(602), id(999), "../patients", `${id(601)}/cancel`]) { assert.equal((await a.cancelVisit(ROWAN, visit)).error.kind, "not_found_or_not_permitted"); assert.equal((await a.book(ROWAN, { serviceId: FOLLOW, slotId: slot.id, replaces: visit }, { idempotencyKey: "k" })).error.kind, "not_found_or_not_permitted") }
  assert.ok(!c.seen.some((s) => s.method !== "GET"), "nothing was written"); assert.equal((await a.book(ROWAN, { serviceId: NEW, slotId: slot.id, replaces: id(601) }, { idempotencyKey: "k" })).error.kind, "invalid")
  assert.ok((await a.book(ROWAN, { serviceId: FOLLOW, slotId: slot.id, replaces: id(601) }, { idempotencyKey: "k" })).ok); assert.equal(c.rows.appointments[0].start_at, "2027-01-12T14:30:00Z"); assert.ok((await a.cancelVisit(ROWAN, id(601))).ok); assert.equal(c.rows.appointments[0].status, "cancelled")
  for (const slotId of ["", "|", `${DR}|2027-01-12`, `x|2027-01-12T14:30:00Z`]) assert.equal((await a.book(ROWAN, { serviceId: FOLLOW, slotId }, { idempotencyKey: "z" })).error.kind, "invalid")
})
test("the clinic tells the patient about a visit, unless your app says it does that itself", async () => {
  const bodies = async (options) => { const c = pretendClinic(), a = c.make(options), slots = (await a.slots(ROWAN, { serviceId: FOLLOW, clinicianId: null })).value; await a.book(ROWAN, { serviceId: FOLLOW, slotId: slots[0].id }, { idempotencyKey: "n1" }); await a.book(ROWAN, { serviceId: FOLLOW, slotId: slots[1].id, replaces: id(601) }, { idempotencyKey: "n2" }); await a.cancelVisit(ROWAN, id(601)); return c.seen.filter((s) => s.method !== "GET").map((s) => Object.fromEntries(Object.entries(s.body).filter(([k]) => /notif/.test(k)))) }
  assert.deepEqual(await bodies(), [{}, {}, {}], "nothing is said, so a choice the clinic made before stands"); assert.deepEqual(await bodies({ notifyPatient: true }), [{}, {}, {}])
  assert.deepEqual(await bodies({ notifyPatient: false }), [{ notify_patient: false }, { email_notifications: false, sms_notifications: false, voice_notifications: false }, { notify_patient: false }])
})
test("ids from a caller can't reach another address, and the key goes nowhere but the header", async () => {
  const c = pretendClinic(), a = c.make(); for (const bad of ["../../me", "x", "", `${ROWAN}?x=1`, `${ROWAN}/..`]) { assert.equal((await a.patient(bad)).error.kind, "not_found_or_not_permitted"); assert.equal((await a.list(bad, "allergies")).error.kind, "not_found_or_not_permitted") }
  assert.equal(c.seen.length, 0); for (const type of ["constructor", "__proto__", "labs"]) assert.equal((await a.list(ROWAN, type)).error.kind, "unsupported"); await a.capabilities(); await a.list(ROWAN, "allergies")
  for (const s of c.seen) { assert.ok(!`${s.path}${s.query}${JSON.stringify(s.body)}`.includes("ehr_test_x")); assert.equal(s.init.redirect, "error"); assert.equal(s.init.cache, "no-store") }
})
test("a refused key is told to you, not to the person as a sign-in problem, and never with details", async () => {
  const told = [], a = pretendClinic({ granted: ["patients:read"] }).make({ onProblem: (p) => told.push(p) }), r = await a.list(ROWAN, "allergies"); assert.equal(r.error.kind, "unsupported"); assert.deepEqual(told, [{ code: "scope_missing", status: 403, requestId: "req_1" }]); assert.ok(!JSON.stringify([r, told]).includes("SECRET"))
  assert.equal((await createClinikApiAdapter({ apiKey: "k", clinicId: CLINIC, fetch: async () => { throw new Error("SECRET") } }).patient(ROWAN)).error.kind, "unreachable")
})
test("booking needs the permission to see free times too, and a prescription says when it was not given out", async () => {
  const few = SCOPES.filter((x) => x !== "appointments.availability:read"); assert.equal((await pretendClinic({ scopes: few }).make().capabilities()).value.booking, false); assert.equal((await pretendClinic().make().capabilities()).value.booking, true)
  const p = pretendClinic(); p.rows.prescriptions.push({ id: id(532), medication: { name: "Metformin" }, status: "out_of_stock", prescribed_at: null }, { id: id(533), medication: { name: "Old" }, status: "cancelled", prescribed_at: null }); assert.deepEqual((await everything(p.make(), "prescriptions")).map((x) => x.status), [undefined, "Out of stock"])
  assert.equal((await load("clinikehr")).createClinikEhrAdapter, createClinikApiAdapter, "the earlier name is the same thing")
})
test("it refuses to run where a person could read the key", () => { globalThis.document = {}; try { assert.throws(() => createClinikApiAdapter({ apiKey: "k", clinicId: CLINIC }), /on your server/) } finally { delete globalThis.document } assert.throws(() => createClinikApiAdapter({ apiKey: "k", clinicId: "../x" }), /clinicId/) })
test("a time on the clinic's clock is the right instant all year, in any zone", () => {
  assert.equal(clinicInstant("2027-01-12T09:00", "America/New_York"), "2027-01-12T14:00:00Z"); assert.equal(clinicInstant("2027-07-12T09:00", "America/New_York"), "2027-07-12T13:00:00Z"); assert.equal(clinicInstant("2027-03-14T02:30", "America/New_York"), null, "the clocks skip this time"); assert.equal(clinicInstant("2027-01-12T09:00", "Africa/Lagos"), "2027-01-12T08:00:00Z")
  for (const zone of ["America/New_York", "America/Los_Angeles", "Africa/Lagos", "Asia/Kolkata", "Asia/Kathmandu", "Australia/Lord_Howe", "Pacific/Auckland", "Pacific/Apia", "UTC"]) for (let i = 0; i < 365 * 24; i += 7) { const at = new Date(Date.UTC(2027, 0, 1, i)).toISOString(), local = clinicTime(at, zone), back = clinicInstant(local, zone); assert.ok(back && clinicTime(back, zone) === local, `${zone} ${local}`) }
})
test("every address in the reference file is used here, with the permissions the pretend clinic asks for", () => {
  assert.deepEqual([...used].sort(), Object.keys(operations).sort()); assert.deepEqual([...new Set(RULES.map((r) => r.permission).filter(Boolean))].sort(), [...SCOPES].sort())
})
