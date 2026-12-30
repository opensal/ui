// A pretend FHIR R4 server and a pretend SMART sign-in, strict about the standard, with made-up people. Nothing leaves this process.
import { createHash, createPublicKey, generateKeyPairSync, sign as signWith, verify as verifyWith } from "node:crypto"

export const BASE = "https://ehr.example/fhir/r4", ROWAN = "rowan-1", ADA = "ada-2", GHOST = "ghost-3"
const T = "http://terminology.hl7.org/CodeSystem", LOINC = "http://loinc.org", one = (system, code, display) => ({ coding: [{ system, code, ...(display && { display }) }] }), who = (id) => ({ reference: `Patient/${id}` })
const lab = (id, patient, name, code, value, at, more = {}) => ({ resourceType: "Observation", id, status: "final", category: [one(`${T}/observation-category`, "laboratory")], code: { ...one(LOINC, code), text: name }, subject: who(patient), effectiveDateTime: at, valueQuantity: { value, unit: "mmol/L", system: "http://unitsofmeasure.org", code: "mmol/L" }, ...more })
const ALL = ["Patient", "AllergyIntolerance", "Condition", "MedicationStatement", "MedicationRequest", "Medication", "Immunization", "DiagnosticReport", "Observation", "Goal", "Consent", "Appointment", "Encounter", "DocumentReference"]

export function people() {
  const range = [{ low: { value: 3.5, unit: "mmol/L" }, high: { value: 5.1, unit: "mmol/L" } }]
  return [
    { resourceType: "Patient", id: ROWAN, identifier: [{ system: "urn:x", value: "999" }, { type: one(`${T}/v2-0203`, "MR"), value: "DEMO-0042" }], name: [{ use: "old", family: "Before" }, { use: "official", family: "Sample", given: ["Rowan"] }], gender: "female", birthDate: "1968-03-14" },
    { resourceType: "Patient", id: ADA, name: [{ text: "Ada Example" }], gender: "unknown", birthDate: "1991" },
    { resourceType: "AllergyIntolerance", id: "a1", patient: who(ROWAN), clinicalStatus: one(`${T}/allergyintolerance-clinical`, "active"), verificationStatus: one(`${T}/allergyintolerance-verification`, "confirmed"), criticality: "high", code: { ...one("http://www.nlm.nih.gov/research/umls/rxnorm", "7980", "Penicillin G"), text: "Penicillin" }, reaction: [{ manifestation: [{ text: "Hives" }], severity: "mild" }, { manifestation: [one("http://snomed.info/sct", "39579001", "Anaphylaxis")], severity: "severe" }] },
    { resourceType: "AllergyIntolerance", id: "a2", patient: who(ROWAN), code: { coding: [{ system: "http://snomed.info/sct", code: "102263004" }] } },
    { resourceType: "AllergyIntolerance", id: "a3", patient: { reference: `${BASE}/Patient/${ROWAN}` }, clinicalStatus: one("x", "active"), verificationStatus: one("x", "unconfirmed"), code: { text: "Latex" } },
    { resourceType: "AllergyIntolerance", id: "a4", patient: who(ROWAN), verificationStatus: one("x", "entered-in-error"), code: { text: "A mistake" } }, { resourceType: "AllergyIntolerance", id: "a5", patient: who(ROWAN), clinicalStatus: one("x", "resolved"), code: { text: "Outgrown" } },
    { resourceType: "AllergyIntolerance", id: "a6", patient: who(ADA), clinicalStatus: one("x", "active"), code: { text: "Ada's own" } },
    { resourceType: "Condition", id: "c1", subject: who(ROWAN), clinicalStatus: one("x", "active"), category: [one("x", "problem-list-item")], code: one("http://hl7.org/fhir/sid/icd-10-cm", "E11.9", "Type 2 diabetes"), onsetDateTime: "2019-04" },
    { resourceType: "Condition", id: "c2", subject: who(ROWAN), category: [one("x", "encounter-diagnosis")], code: { text: "Billed once" } }, { resourceType: "Condition", id: "c3", subject: who(ROWAN), clinicalStatus: one("x", "remission"), code: { text: "Asthma" }, onsetAge: { value: 12, unit: "years" } },
    { resourceType: "MedicationStatement", id: "m1", status: "active", subject: who(ROWAN), medicationCodeableConcept: { text: "Ibuprofen" }, dosage: [{ text: "As needed", doseAndRate: [{ doseQuantity: { value: 400, unit: "mg" } }] }] }, { resourceType: "MedicationStatement", id: "m2", status: "stopped", subject: who(ROWAN), medicationCodeableConcept: { text: "Old one" } },
    { resourceType: "MedicationRequest", id: "r1", status: "active", intent: "order", subject: who(ROWAN), medicationReference: { reference: "Medication/lis" }, authoredOn: "2026-02-03T15:00:00Z", requester: { display: "Dr. Test" }, dosageInstruction: [{ text: "One tablet, once a day", timing: { code: { text: "Once a day" } } }], dispenseRequest: { numberOfRepeatsAllowed: 3 } },
    { resourceType: "MedicationRequest", id: "r2", status: "active", intent: "plan", reportedBoolean: true, subject: who(ROWAN), medicationCodeableConcept: { text: "Fish oil" } }, { resourceType: "MedicationRequest", id: "r3", status: "stopped", intent: "order", subject: who(ROWAN), medicationReference: { reference: "#x", display: "Warfarin" } },
    { resourceType: "MedicationRequest", id: "r4", status: "draft", intent: "order", subject: who(ROWAN), medicationCodeableConcept: { text: "Not sent yet" } }, { resourceType: "MedicationRequest", id: "r5", status: "on-hold", intent: "order", subject: who(ROWAN), contained: [{ resourceType: "Medication", id: "in", code: { text: "Metformin" } }], medicationReference: { reference: "#in" } },
    { resourceType: "Medication", id: "lis", code: one("http://www.nlm.nih.gov/research/umls/rxnorm", "29046", "Lisinopril 20 MG Oral Tablet") },
    { resourceType: "Immunization", id: "i1", status: "completed", patient: who(ROWAN), vaccineCode: one("http://hl7.org/fhir/sid/cvx", "140", "Flu, 2025 to 2026"), occurrenceDateTime: "2025-10-14", lotNumber: "FX2201", site: one(`${T}/v3-ActSite`, "LA") }, { resourceType: "Immunization", id: "i2", status: "completed", patient: who(ROWAN), vaccineCode: { text: "Tetanus" }, occurrenceDateTime: "2019-06", lotNumber: "T9" }, { resourceType: "Immunization", id: "i3", status: "not-done", patient: who(ROWAN), vaccineCode: { text: "Shingles" }, occurrenceDateTime: "2026", statusReason: { text: "Patient said no" } },
    lab("o1", ROWAN, "Potassium", "2823-3", 6.2, "2026-12-24T12:40:00Z", { interpretation: [one(`${T}/v3-ObservationInterpretation`, "HH")], referenceRange: range }), lab("o2", ROWAN, "Sodium", "2951-2", 7.0, "2026-12-24T12:40:00Z", { referenceRange: [{ low: { value: 135, unit: "mmol/L" }, high: { value: 145, unit: "mmol/L" }, age: { high: { value: 18 } } }, { low: { value: 130, unit: "mmol/L" } }] }),
    lab("o3", ROWAN, "Potassium", "2823-3", 5.3, "2026-11-02T12:00:00Z", { referenceRange: range }), lab("o4", ROWAN, "Potassium", "2823-3", 4.9, "2026-10-02T12:00:00Z"), lab("o5", ROWAN, "CRP", "1988-5", 12, "2026-12-24T12:40:00Z", { interpretation: [one("x", "H")], status: "corrected" }), lab("o6", ROWAN, "Culture", "600-7", undefined, "2026-12-24T12:40:00Z", { valueQuantity: undefined, valueCodeableConcept: { text: "Growth seen" }, interpretation: [one("x", "A")] }),
    lab("o7", ROWAN, "Troponin", "6598-7", undefined, "2026-12-24T12:40:00Z", { valueQuantity: { value: 0.01, comparator: "<", unit: "ng/mL" } }), lab("o8", ROWAN, "Loose test", "1-1", 1.50, "2026-09-01T09:00:00Z"), lab("o9", ROWAN, "Mistake", "1-2", 1, "2026-09-01T09:00:00Z", { status: "entered-in-error" }),
    { resourceType: "DiagnosticReport", id: "d1", status: "final", category: [one(`${T}/v2-0074`, "LAB")], code: { text: "Blood chemistry" }, subject: who(ROWAN), effectiveDateTime: "2026-12-24T12:40:00Z", result: ["o1", "o2", "o5", "o6", "o7"].map((id) => ({ reference: `Observation/${id}` })).concat({ reference: "Observation/not-there", display: "Lactate" }) },
    { resourceType: "DiagnosticReport", id: "d2", status: "partial", category: [one(`${T}/v2-0074`, "LAB")], code: { text: "Biopsy" }, subject: who(ROWAN), issued: "2026-12-26T10:00:00Z" }, { resourceType: "DiagnosticReport", id: "d3", status: "cancelled", category: [one(`${T}/v2-0074`, "LAB")], code: { text: "Never done" }, subject: who(ROWAN) },
    { resourceType: "Goal", id: "g1", meta: { versionId: "1" }, lifecycleStatus: "active", description: { text: "Walk most days" }, subject: who(ROWAN), target: [{ measure: { text: "Steps" }, detailQuantity: { value: 6000, unit: "a day" }, dueDate: "2027-03-01" }], extension: [{ url: "https://ehr.example/keep-me", valueDecimal: 1.0 }] }, { resourceType: "Goal", id: "g9", meta: { versionId: "1" }, lifecycleStatus: "active", description: { text: "Ada's goal" }, subject: who(ADA) },
    { resourceType: "Consent", id: "k1", policyRule: { text: "Clinic policy" }, status: "active", scope: { text: "Privacy" }, category: [{ text: "Sharing with a specialist" }], patient: who(ROWAN), dateTime: "2026-02-03", provision: { type: "permit" } }, { resourceType: "Consent", id: "k2", policyRule: { text: "Clinic policy" }, status: "active", scope: { text: "Research" }, category: [{ coding: [{ code: "npp" }] }], patient: who(ROWAN) },
    { resourceType: "Appointment", id: "v1", status: "booked", start: "2027-01-05T15:30:00Z", end: "2027-01-05T16:00:00Z", reasonCode: [{ text: "Follow-up" }], participant: [{ actor: { reference: "Practitioner/dr", display: "Dr. Test" }, status: "accepted" }, { actor: { reference: `Patient/${ROWAN}`, display: "Rowan Sample" }, status: "accepted" }] }, { resourceType: "Appointment", id: "v2", status: "cancelled", start: "2027-01-06T15:30:00Z", end: "2027-01-06T16:00:00Z", participant: [{ actor: who(ROWAN), status: "accepted" }] }, { resourceType: "Appointment", id: "v3", status: "fulfilled", start: "2026-11-02T15:00:00Z", end: "2026-11-02T15:30:00Z", participant: [{ actor: who(ROWAN), status: "accepted" }] },
    { resourceType: "Encounter", id: "e1", status: "finished", class: { code: "AMB" }, type: [{ text: "Office visit" }], subject: who(ROWAN), period: { start: "2026-11-03T04:30:00Z" }, participant: [{ individual: { reference: "Practitioner/dr", display: "Dr. Test" } }] },
    { resourceType: "DocumentReference", id: "n1", status: "current", docStatus: "final", category: [one("x", "clinical-note")], type: { text: "Progress note" }, subject: who(ROWAN), date: "2026-11-02T20:00:00Z", content: [{ attachment: { contentType: "text/plain", url: "Binary/note" } }] }, { resourceType: "DocumentReference", id: "n2", status: "current", category: [one("x", "clinical-note")], type: { text: "Letter" }, subject: who(ROWAN), content: [{ attachment: { contentType: "text/plain", url: "Binary/note" } }] }, { resourceType: "DocumentReference", id: "n3", status: "superseded", category: [one("x", "clinical-note")], subject: who(ROWAN), content: [{ attachment: { contentType: "text/plain", url: "Binary/note" } }] },
  ]
}

/**
 * `size`: how many to a page. `conditional`: whether it takes If-None-Exist. `quiet`: a save answers with an address only. `can`: what each kind allows.
 * `lose`: return true to do the work and lose the answer. `token`: what it wants to see.
 */
export function fhirServer({ size = 50, conditional = true, quiet = false, include = true, version = "4.0.1", can = {}, token, lose, twist } = {}) {
  const rows = people(), seen = [], sent = []; let n = 0
  const reply = (status, body, headers = {}) => new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { "content-type": "application/fhir+json", ...headers } }), sorry = (status, code) => reply(status, { resourceType: "OperationOutcome", issue: [{ severity: "error", code, diagnostics: "SECRET DETAIL Rowan" }] })
  const patientOf = (r) => [r.patient, r.subject, ...(r.participant ?? []).map((p) => p.actor)].map((x) => x?.reference?.replace(`${BASE}/`, "")).filter(Boolean), codes = (r) => (r.category ?? []).flatMap((c) => c.coding ?? []), what = (type) => can[type] ?? (["Medication", "Patient"].includes(type) ? "r" : "crus")
  const fetch = async (url, init = {}) => {
    const u = new URL(url), headers = init.headers ?? {}, method = init.method ?? "GET", [type, id] = u.pathname.replace("/fhir/r4", "").split("/").filter(Boolean); seen.push({ method, url: u.href, headers, body: init.body, redirect: init.redirect })
    if (u.origin !== "https://ehr.example") throw new Error("outside")
    if (type === "metadata") return reply(200, { resourceType: "CapabilityStatement", status: "active", fhirVersion: version, rest: [{ mode: "server", resource: ALL.filter((t) => what(t)).map((t) => ({ type: t, conditionalCreate: conditional, interaction: [["c", "create"], ["r", "read"], ["u", "update"], ["s", "search-type"]].filter(([l]) => what(t).includes(l)).map(([, code]) => ({ code })), ...(include && t === "DiagnosticReport" && { searchInclude: ["DiagnosticReport:result"] }), ...(include && t === "MedicationRequest" && { searchInclude: ["MedicationRequest:medication"] }) })) }] })
    if (token && headers.authorization !== `Bearer ${token()}`) return sorry(401, "login")
    const odd = twist?.({ method, type, id, u, reply, sorry, rows }); if (odd) return odd
    if (method === "GET" && id) { const r = rows.find((x) => x.resourceType === type && x.id === id); return r ? reply(200, r, r.meta?.versionId ? { etag: `W/"${r.meta.versionId}"` } : {}) : sorry(404, "not-found") }
    if (method === "GET") {
      if (!what(type).includes("s")) return sorry(403, "forbidden")
      const p = u.searchParams, wanted = p.get("patient"), from = Number(p.get("_from") ?? 0), category = p.get("category")?.split("|").pop()
      const all = rows.filter((r) => r.resourceType === type && patientOf(r).includes(`Patient/${wanted}`) && (!category || !["Observation", "DiagnosticReport", "DocumentReference"].includes(type) || codes(r).some((c) => c.code === category))), part = all.slice(from, from + size), next = new URL(u.href); next.searchParams.set("_from", String(from + size))
      const extra = p.get("_include") ? part.flatMap((r) => [...(r.result ?? []), ...(r.medicationReference ? [r.medicationReference] : [])]).flatMap((x) => rows.filter((r) => `${r.resourceType}/${r.id}` === x.reference)) : []
      return reply(200, { resourceType: "Bundle", type: "searchset", total: all.length, link: [{ relation: "self", url: u.href }, ...(all.length > from + size ? [{ relation: "next", url: next.href }] : [])], entry: [...part.map((resource) => ({ resource, search: { mode: "match" } })), ...extra.map((resource) => ({ resource, search: { mode: "include" } }))] })
    }
    const body = JSON.parse(init.body); if (headers["content-type"] !== "application/fhir+json" || body.resourceType !== type) return sorry(400, "structure")
    if (method === "POST") {
      if (!what(type).includes("c")) return sorry(403, "forbidden")
      const rule = headers["if-none-exist"], [system, value] = rule ? new URLSearchParams(rule).get("identifier").split("|") : [], same = rule && conditional ? rows.find((r) => r.resourceType === type && r.identifier?.some((i) => i.system === system && i.value === value)) : null
      const made = same ?? { ...body, id: `new-${++n}`, meta: { versionId: "1" } }; if (!same) { rows.push(made); sent.push(made) }
      if (lose?.({ type })) throw new Error("the line went dead")
      return reply(same ? 200 : 201, quiet ? undefined : made, { location: `${BASE}/${type}/${made.id}/_history/1` })
    }
    if (method === "PUT") {
      const i = rows.findIndex((x) => x.resourceType === type && x.id === id); if (i < 0) return sorry(404, "not-found"); if (headers["if-match"] !== `W/"${rows[i].meta.versionId}"`) return sorry(412, "conflict")
      rows[i] = { ...body, meta: { versionId: String(Number(rows[i].meta.versionId) + 1) } }; sent.push(rows[i]); return reply(200, rows[i])
    }
    return sorry(405, "not-supported")
  }
  return { rows, seen, sent, fetch }
}

/** The sign-in half: it checks everything the standard says an app has to send. */
export function smartServer({ patient = ROWAN, scope, refresh = true, expires = 3600, secret, publicKey, banner, idToken = {}, noToken, openid = true } = {}) {
  const { privateKey, publicKey: pub } = generateKeyPairSync("rsa", { modulusLength: 2048 }), jwk = { ...pub.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" }, codes = new Map(), log = { token: [], revoked: [] }, state = { access: null, refresh: null, dead: false }, b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url")
  const json = (status, body) => new Response(JSON.stringify(body), { status }), jwt = (claims) => { const body = `${b64({ alg: "RS256", kid: "k1", typ: "JWT" })}.${b64(claims)}`; return `${body}.${signWith("sha256", Buffer.from(body), privateKey).toString("base64url")}` }
  /** The person says yes. Gives back where the browser goes next. */
  const agree = (to, change = {}) => {
    const q = new URL(to).searchParams; for (const [k, v] of Object.entries({ response_type: "code", client_id: "app-1", code_challenge_method: "S256" })) if (q.get(k) !== v) throw new Error(`${k} is ${q.get(k)}`)
    if (q.get("aud") !== BASE) throw new Error("aud"); if ((q.get("state") ?? "").length < 22) throw new Error("state is too short")
    const code = `code-${codes.size}`; codes.set(code, q); return `${q.get("redirect_uri")}?${new URLSearchParams({ code, state: q.get("state"), ...change })}`
  }
  const fetch = async (url, init = {}) => {
    const u = new URL(url), form = init.body ? new URLSearchParams(init.body) : null
    if (u.href === `${BASE}/.well-known/smart-configuration`) return json(200, { authorization_endpoint: "https://ehr.example/auth", token_endpoint: "https://ehr.example/token", revocation_endpoint: "https://ehr.example/revoke", capabilities: ["launch-ehr", "launch-standalone"], code_challenge_methods_supported: ["S256"], ...(openid && { issuer: "https://ehr.example", jwks_uri: "https://ehr.example/keys" }) })
    if (u.pathname === "/.well-known/openid-configuration") return json(200, { issuer: "https://ehr.example", jwks_uri: "https://ehr.example/keys" }); if (u.pathname === "/keys") return json(200, { keys: [jwk] })
    if (u.pathname === "/revoke") { log.revoked.push(form.get("token")); return new Response("{}", { status: 200 }) }
    if (u.pathname !== "/token") throw new Error(`asked for ${u.href}`)
    log.token.push({ form: Object.fromEntries(form), headers: init.headers })
    if (secret && init.headers.authorization !== `Basic ${btoa(`app-1:${secret}`)}`) return json(401, { error: "invalid_client" })
    if (publicKey) { const [h, b, s] = form.get("client_assertion").split("."), c = JSON.parse(Buffer.from(b, "base64url")); if (form.get("client_assertion_type") !== "urn:ietf:params:oauth:client-assertion-type:jwt-bearer" || c.iss !== "app-1" || c.sub !== "app-1" || c.aud !== "https://ehr.example/token" || !c.jti || c.exp - Date.now() / 1000 > 300 || !verifyWith("sha384", Buffer.from(`${h}.${b}`), { key: createPublicKey({ key: publicKey, format: "jwk" }), dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url"))) return json(401, { error: "invalid_client" }) }
    if (!secret && !publicKey && form.get("client_id") !== "app-1") return json(401, { error: "invalid_client" })
    let asked
    if (form.get("grant_type") === "authorization_code") {
      const q = codes.get(form.get("code")); codes.delete(form.get("code")); if (!q || q.get("redirect_uri") !== form.get("redirect_uri") || createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url") !== q.get("code_challenge")) return json(400, { error: "invalid_grant" }); asked = q
    } else if (form.get("refresh_token") !== state.refresh || state.dead) return json(400, { error: "invalid_grant" })
    state.access = `access-${log.token.length}`; state.refresh = refresh ? `refresh-${log.token.length}` : null; const now = Math.floor(Date.now() / 1000)
    return json(200, { access_token: state.access, token_type: "Bearer", expires_in: expires, scope: scope ?? asked?.get("scope") ?? "patient/*.cruds", ...(state.refresh && { refresh_token: state.refresh }), ...(patient && { patient }), encounter: "enc-1", ...(banner !== undefined && { need_patient_banner: banner }), ...(asked?.get("nonce") && !noToken && { id_token: jwt({ iss: "https://ehr.example", aud: "app-1", sub: "u", nonce: asked.get("nonce"), exp: now + 300, iat: now, fhirUser: `${BASE}/Practitioner/dr-9`, ...idToken }) }) })
  }
  return { fetch, agree, log, state }
}
