// The data connection: every adapter keeps the same rules, and the server proxy lets nothing through that it shouldn't.
import assert from "node:assert/strict"
import { resolve } from "node:path"
import { after, test } from "node:test"
import { createServer } from "vite"

const vite = await createServer({ configFile: false, logLevel: "silent", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const load = (f) => vite.ssrLoadModule(resolve(`registry/shared/data/${f}.ts`)), { createMockAdapter, MOCK_PATIENTS } = await load("mock"), { adapterChecks } = await load("conformance"), { createClinicalHandler } = await load("server"), { createHttpAdapter } = await load("http"), { errorWords, attempt } = await load("adapter")
const TODAY = "2026-12-24", HERE = "https://clinic.example/api/clinical", rowan = MOCK_PATIENTS.rowan, ada = MOCK_PATIENTS.ada, mock = (o) => createMockAdapter({ today: TODAY, ...o })

/** The proxy with a mock behind it. Ada is someone this person may not open. */
const proxied = (options = {}) => {
  const adapter = options.adapter ?? mock(), seen = [], handler = createClinicalHandler({ authorize: async (request, call) => { seen.push(call); return call.patientId === ada ? null : { adapter, context: { scope: "clinic-1" } } }, ...options })
  return { seen, handler, client: createHttpAdapter({ url: HERE, fetch: (url, init) => handler(new Request(url, { ...init, headers: { ...init.headers, origin: "https://clinic.example" } })) }) }
}
for (const [name, under] of [["mock", { make: () => mock(), patientId: rowan }], ["mock, two to a page", { make: () => mock({ pageSize: 2 }), patientId: rowan }], ["mock through the server proxy", { make: () => proxied().client, patientId: rowan, forbiddenPatientId: ada }]])
  for (const c of adapterChecks(under)) test(`${name}: ${c.name}`, c.run)

test("the checks catch an adapter that breaks a rule", async () => {
  const broken = {
    "every save is new": (a) => ({ ...a, add: (id, type, r, o) => a.add(id, type, r, { idempotencyKey: `${o.idempotencyKey}${Math.random()}` }).then((x) => (x.ok || x.error.kind !== "conflict" ? x : { ok: true, value: { outcome: "pending_review" } })) }),
    "pending is not said": (a) => ({ ...a, list: async (...x) => { const r = await a.list(...x); r.value?.items.forEach((i) => delete i.review); return r } }),
    "codes are lost": (a) => ({ ...a, list: async (...x) => { const r = await a.list(...x); return JSON.parse(JSON.stringify(r, (k, v) => (k === "codings" ? undefined : v))) } }),
    "forbidden is told apart": (a) => ({ ...a, patient: async (id) => (id === "secret" ? { ok: false, error: { kind: "signed_out" } } : a.patient(id)) }),
    "claims more than it has": (a) => ({ ...a, saveVitals: undefined }),
    "accepted can be removed": (a) => ({ ...a, withdraw: async () => ({ ok: true, value: null }) }),
    "books twice": (a) => ({ ...a, book: async () => ({ ok: true, value: { id: "same", outcome: "applied" } }) }),
    "a critical result needs no note": (a) => ({ ...a, acknowledge: async () => ({ ok: true, value: {} }) }),
  }
  for (const [name, spoil] of Object.entries(broken)) {
    let caught = 0
    for (const c of adapterChecks({ make: () => spoil(mock()), patientId: rowan, forbiddenPatientId: "secret" })) await c.run().catch(() => caught++)
    assert.ok(caught > 0, `${name} was not caught`)
  }
})
test("a lost answer can be sent again without a second record", async () => {
  let lose = true; const a = mock({ drop: (o) => o === "add" && lose }), record = { substance: { text: "Latex" } }, o = { idempotencyKey: "k1" }
  assert.equal((await a.add(rowan, "allergies", record, o)).error.kind, "unreachable"); lose = false; assert.ok((await a.add(rowan, "allergies", record, o)).ok)
  assert.equal((await a.list(rowan, "allergies")).value.items.filter((x) => x.substance.text === "Latex").length, 1); assert.equal((await a.add(rowan, "allergies", { substance: { text: "Wool" } }, o)).error.reason, "changed", "one key can't stand for two entries")
})
test("what the mock hands out can't be used to change its records", async () => { const a = mock(), first = await a.list(rowan, "allergies"); first.value.items[0].substance.text = "Changed"; assert.equal((await a.list(rowan, "allergies")).value.items[0].substance.text, "Penicillin") })

const post = (handler, body, headers = {}) => handler(new Request(HERE, { method: "POST", headers: { "content-type": "application/json", origin: "https://clinic.example", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) })), good = { operation: "patient", args: [rowan] }
test("the proxy answers its own site, and refuses forms, other sites, other methods and long bodies before anyone is asked", async () => {
  const { handler, seen } = proxied(); assert.equal((await post(handler, good)).status, 200); assert.equal(seen.length, 1); seen.length = 0
  assert.equal((await post(handler, good, { "content-type": "text/plain" })).status, 422); assert.equal((await post(handler, good, { "content-type": "application/x-www-form-urlencoded" })).status, 422); assert.equal((await post(handler, good, { origin: "https://evil.example" })).status, 404); assert.equal((await post(handler, good, { origin: "null" })).status, 404)
  assert.equal((await handler(new Request(`${HERE}?operation=patient`))).status, 405); assert.equal((await post(handler, { ...good, pad: "x".repeat(70000) })).status, 422); assert.equal((await post(handler, "{")).status, 422); assert.equal(seen.length, 0)
  assert.equal((await post(proxied({ origins: ["https://portal.example"] }).handler, good, { origin: "https://portal.example" })).status, 200)
})
test("only known calls get through, and nothing the caller sends becomes the context", async () => {
  const { handler, seen } = proxied()
  for (const operation of ["constructor", "__proto__", "toString", "delete", "sign", "", null, 7]) assert.equal((await post(handler, { operation, args: [rowan] })).status, 422, String(operation))
  for (const args of [[], [""], [7], [{ $ne: null }], [["demo-0042"]], ["x".repeat(201)], "demo-0042", [rowan, { scope: "clinic-2" }]]) assert.equal((await post(handler, { operation: "patient", args })).status, 422, JSON.stringify(args)); assert.equal(seen.length, 0)
  let got; const spy = { ...mock(), list: async (...a) => { got = a; return { ok: true, value: { items: [] } } } }; await post(proxied({ adapter: spy }).handler, { operation: "list", args: [rowan, "allergies"] }); assert.equal(got.length, 4); assert.equal(got[2], undefined); assert.equal(got[3].scope, "clinic-1")
})
test("refused and missing look exactly the same, and answers are never kept", async () => {
  const { handler } = proxied(), no = await post(handler, { operation: "patient", args: [ada] }), none = await post(handler, { operation: "patient", args: ["no-such-patient"] })
  assert.equal(no.status, none.status); assert.equal(await no.text(), await none.text()); assert.deepEqual([...no.headers], [...none.headers]); assert.equal(no.headers.get("cache-control"), "no-store")
})
test("an exception never carries its words to the caller, or to onError", async () => {
  const told = [], adapter = { ...mock(), list: async () => { throw new Error("db://user:secret@host Rowan Sample") } }, { handler } = proxied({ adapter, onError: (...a) => told.push(a) })
  const text = await (await post(handler, { operation: "list", args: [rowan, "allergies"] })).text(); assert.ok(!/secret|Rowan/.test(text)); assert.deepEqual(told, [["list"]])
  const crash = createClinicalHandler({ authorize: async () => { throw new Error("secret") }, onError: (...a) => told.push(a) }); const r = await post(crash, good); assert.equal(r.status, 503); assert.ok(!/secret/.test(await r.text())); assert.equal(told.length, 2)
})
test("the client puts nothing about a patient in the address, and won't send records without https", async () => {
  let sent; const a = createHttpAdapter({ url: HERE, headers: async () => ({ authorization: "Bearer session" }), fetch: async (url, init) => { sent = { url, init }; return new Response("<html>Sign in</html>") } })
  assert.equal((await a.patient(rowan)).error.kind, "unreachable", "a page that isn't an answer is not one"); assert.equal(sent.url, HERE); assert.equal(sent.init.redirect, "error"); assert.equal(sent.init.headers.authorization, "Bearer session")
  assert.throws(() => createHttpAdapter({ url: "http://clinic.example/api" }), /https/); createHttpAdapter({ url: "http://localhost:3000/api" }); createHttpAdapter({ url: "/api/clinical" })
})
test("every error has plain words, and an adapter that throws can't leak them", async () => {
  const said = [{ kind: "not_found_or_not_permitted" }, { kind: "unsupported" }, { kind: "conflict", reason: "changed" }, { kind: "conflict", reason: "not_pending" }, { kind: "conflict", reason: "taken" }, { kind: "conflict", reason: "already_exists" }, { kind: "rate_limited" }, { kind: "signed_out" }, { kind: "unreachable" }].map(errorWords); assert.equal(new Set(said).size, said.length); for (const s of said) assert.match(s, /^[A-Z].*\.$/)
  assert.deepEqual(await attempt(async () => { throw new Error("secret") }), { ok: false, error: { kind: "unreachable" } }); assert.equal((await attempt(() => undefined)).error.kind, "unsupported")
})
