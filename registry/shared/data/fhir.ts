// Connects the blocks to a FHIR R4 server, such as the one in a hospital's record system. Written from the public standards:
// FHIR R4, US Core and SMART App Launch. It holds an access token, so it runs on your server only, behind server.ts.
//
// It never guesses. A save is offered only when the server says it takes it and the person allowed it. A page that can't be
// read is an error, never a shorter list. Every record is checked to be about this patient before it is shown.
import type { Coded, Severity } from "../clinical"
import { sameName } from "../clinical"
import { formatDate, isPlainDate, type PlainDate } from "../dates"
import type { ConsentItem, Goal, Immunization } from "../blocks/care"
import type { LabPanel, LabValue } from "../blocks/labs"
import type { VitalId, VitalReading } from "../blocks/vitals"
import { fail, isPrivateAddress, ok, type AddableType, type AdapterError, type Capabilities, type ClinicalAdapter, type Context, type NewRecord, type Page, type Records, type RecordType, type Result } from "./adapter"

export interface FhirOptions {
  /** The server's FHIR R4 address, such as "https://ehr.example/fhir/r4". */
  baseUrl: string
  /** The person's access token, read fresh for each call. Leave it out only for a practice server that is open to everyone. */
  token?: () => string | null | Promise<string | null>
  /** Only this patient may be opened. Set it from the SMART sign-in whenever that chose a patient. */
  patientId?: string
  /** What the person allowed, as the token answer listed it. Anything they didn't allow isn't offered. */
  scopes?: string | string[]
  /** The clinic's time zone, such as "America/New_York". Times are shown on its clock. */
  timeZone: string
  /** Who is signed in, as a FHIR reference such as "Practitioner/123". It goes on what they save. */
  user?: string
  /** False to only read, whatever the server and the person allow. */
  saves?: boolean
  /** Told about a refusal you have to look into. It gets a status and a code, nothing about a patient. */
  onProblem?: (problem: { status: number; code: string; resource: string }) => void
  fetch?: typeof fetch
}

/* ---------- The parts of FHIR R4 that are read and written ---------- */
interface Coding { system?: string; code?: string; display?: string }
interface Concept { coding?: Coding[]; text?: string }
interface Reference { reference?: string; display?: string; type?: string }
/** A decimal is kept as the server wrote it, because 7.0 and 7 are not the same result. */
interface Quantity { value?: string | number; comparator?: string; unit?: string; code?: string; system?: string }
interface Period { start?: string; end?: string }
interface Note { text: string }
interface Resource {
  resourceType: string; id?: string; meta?: { versionId?: string }; contained?: Resource[]; identifier?: { system?: string; value?: string; type?: Concept }[]
  patient?: Reference; subject?: Reference; status?: string; code?: Concept; note?: Note[]; [key: string]: unknown
}
interface Entry { resource?: Resource; search?: { mode?: string }; response?: { status?: string; location?: string } }
interface Bundle extends Resource { link?: { relation: string; url: string }[]; entry?: Entry[] }
interface Statement extends Resource { fhirVersion?: string; rest?: { mode?: string; interaction?: { code: string }[]; resource?: { type: string; interaction?: { code: string }[]; conditionalCreate?: boolean; searchInclude?: string[] }[] }[] }

const LOINC = "http://loinc.org", SNOMED = "http://snomed.info/sct", UCUM = "http://unitsofmeasure.org", TERMS = "http://terminology.hl7.org/CodeSystem"
/** Where the key of a save is kept, so the same save sent twice is found and not made again. */
const KEY = "https://opensal.dev/fhir/save"
/** FHIR allows 64 characters. Some servers use longer ids, so this takes those too. */
const ID = /^[A-Za-z0-9\-.]{1,200}$/
const NONE_KNOWN = ["no known allergies", "no known allergy", "nka", "nkda", "none", "none known"], NO_ALLERGY = "716186003"
const MOST_PAGES = 200

/** The words people read: the server's own text first, then a code's name. */
const words = (c?: Concept) => c?.text?.trim() || c?.coding?.find((x) => x.display)?.display
const is = (c: Concept | undefined, ...codes: string[]) => !!c?.coding?.some((x) => x.code && codes.includes(x.code))
const coded = (c: Concept | undefined, otherwise: string): Coded => {
  const codings = c?.coding?.flatMap((x) => (x.code ? [{ system: x.system ?? "", code: x.code, ...(x.display && { display: x.display }) }] : []))
  // A code with no words is still said. It is never left out.
  return { text: words(c) ?? (codings?.[0] ? `${otherwise} (code ${codings[0].code})` : otherwise), ...(codings?.length && { codings }) }
}
const concept = (v: Coded): Concept => ({ text: v.text.trim(), ...(v.codings?.length && { coding: v.codings.map((c) => ({ ...(c.system && { system: c.system }), code: c.code, ...(c.display && { display: c.display }) })) }) })
const one = (system: string, code: string, display?: string): Concept => ({ coding: [{ system, code, ...(display && { display }) }] })
const list = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(", ")
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** What the granted scopes allow: SMART 2 ("patient/Goal.cu") and SMART 1 ("patient/Goal.write") alike. Null when none were given. */
export function allowedBy(scopes: string | string[] | undefined): ((resource: string, letter: "c" | "r" | "u" | "d" | "s") => boolean) | null {
  if (scopes === undefined) return null
  const all = (typeof scopes === "string" ? scopes.split(/\s+/) : scopes).flatMap((scope) => {
    const m = /^(?:patient|user|system)\/(\*|[A-Za-z]+)\.(read|write|\*|c?r?u?d?s?)(?:\?.*)?$/.exec(scope)
    return m && m[2] ? [{ resource: m[1], letters: { read: "rs", write: "cud", "*": "cruds" }[m[2]] ?? m[2] }] : []
  })
  return (resource, letter) => all.some((s) => (s.resource === "*" || s.resource === resource) && s.letters.includes(letter))
}

/** What each server says it can do. It rarely changes, so it is asked for once an hour. It holds nothing about a patient. */
const statements = new WeakMap<object, Map<string, { at: number; answer: Promise<Result<Statement>> }>>()

export function createFhirAdapter({ baseUrl, token, patientId: only, scopes, timeZone, user, saves = true, onProblem, fetch: given }: FhirOptions): ClinicalAdapter {
  if (typeof document !== "undefined" || globalThis.navigator?.product === "ReactNative") throw new Error("This holds an access token. Run it on your server, and use createHttpAdapter in the browser or app.")
  if (!isPrivateAddress(baseUrl)) throw new Error("Use https for baseUrl. Patient records can't travel in the clear.")
  try { new Intl.DateTimeFormat("en-US", { timeZone }) } catch { throw new Error(`"${timeZone}" is not a time zone. Use a name like "America/New_York".`) }
  const base = baseUrl.replace(/\/+$/, ""), send: typeof fetch = given ?? ((...a) => fetch(...a)), may = allowedBy(scopes), missing = () => fail({ kind: "not_found_or_not_permitted" }), broken = () => fail({ kind: "unreachable" })

  /* ---------- Talking to the server ---------- */
  type Answer = { status: number; body: Resource | null; raw: string; location: string | null; version: string | null }
  async function call(method: "GET" | "POST" | "PUT", url: string, { body, headers, signal, open }: { body?: string; headers?: Record<string, string>; signal?: AbortSignal; open?: boolean } = {}): Promise<Result<Answer>> {
    const resource = new URL(url).pathname.slice(new URL(base).pathname.length).split("/").filter(Boolean)[0] ?? "Bundle"
    let response: Response, raw: string
    try {
      const key = open || !token ? null : await token()
      if (token && !open && !key) return fail({ kind: "signed_out" })
      // A redirect could carry the token to another server, so none is followed.
      response = await send(url, { method, signal, redirect: "error", cache: "no-store", headers: { accept: "application/fhir+json", ...(key && { authorization: `Bearer ${key}` }), ...(body && { "content-type": "application/fhir+json", prefer: "return=representation" }), ...headers }, ...(body && { body }) })
      raw = await response.text()
    } catch { return broken() }
    let parsed: Resource | null = null
    // Decimals become text here, so 7.0 stays 7.0. The words in a record can't be touched: a quote inside one is always escaped.
    try { parsed = raw.trim() ? (JSON.parse(raw.replace(/(?<!\\)("value"\s*:\s*)(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(?=\s*[,}\]])/g, '$1"$2"')) as Resource) : null } catch { if (response.ok) return broken() }
    if (response.ok) return ok({ status: response.status, body: parsed, raw, location: response.headers.get("location"), version: response.headers.get("etag") })
    const s = response.status, code = (parsed?.issue as { code?: string }[] | undefined)?.[0]?.code
    if (s !== 404 && s !== 410) onProblem?.({ status: s, code: typeof code === "string" && /^[a-z-]{1,40}$/.test(code) ? code : "unknown", resource })
    return fail(s === 401 ? { kind: "signed_out" } : s === 403 || s === 404 || s === 410 ? { kind: "not_found_or_not_permitted" } : s === 429 ? { kind: "rate_limited" } : s === 409 || s === 412 ? { kind: "conflict", reason: "changed" } : (s === 400 || s === 422) && method !== "GET" ? { kind: "invalid", message: "The record system did not accept this. Check what you wrote." } : { kind: "unreachable" })
  }
  const statement = (): Promise<Result<Statement>> => {
    const who = given ?? globalThis.fetch, known = statements.get(who) ?? new Map<string, { at: number; answer: Promise<Result<Statement>> }>(), held = known.get(base)
    statements.set(who, known)
    if (held && Date.now() - held.at < 3600000) return held.answer
    const answer = call("GET", `${base}/metadata`, { open: true }).then((r): Result<Statement> => (!r.ok ? r : r.value.body?.resourceType === "CapabilityStatement" ? ok(r.value.body as Statement) : broken()))
    known.set(base, { at: Date.now(), answer }); void answer.then((r) => { if (!r.ok) known.delete(base) })
    return answer
  }
  interface Can { read: (type: string) => boolean; make: (type: string) => boolean; change: (type: string) => boolean; safely: (type: string) => boolean; include: (type: string, what: string) => boolean }
  const abilities = async (): Promise<Result<Can>> => {
    const r = await statement()
    if (!r.ok) return r
    // An R4 server says 4.0.x. Others name the same fields differently, and a misread chart is worse than none.
    if (!/^4\.(0|3)\b/.test(r.value.fhirVersion ?? "")) { onProblem?.({ status: 200, code: "not-r4", resource: "CapabilityStatement" }); return fail({ kind: "unsupported" }) }
    const of = (type: string) => r.value.rest?.find((x) => x.mode === "server" || !x.mode)?.resource?.find((x) => x.type === type), does = (type: string, code: string) => !!of(type)?.interaction?.some((i) => i.code === code)
    return ok({
      read: (t) => does(t, "search-type") && (!may || may(t, "s")), make: (t) => saves && does(t, "create") && (!may || may(t, "c")),
      change: (t) => saves && does(t, "update") && does(t, "read") && (!may || (may(t, "u") && may(t, "r"))), safely: (t) => !!of(t)?.conditionalCreate, include: (t, what) => !!of(t)?.searchInclude?.some((i) => i === what || i === "*"),
    })
  }

  /* ---------- Whose record is it ---------- */
  /** The id in "Patient/1", "https://ehr.example/fhir/Patient/1" or "Patient/1/_history/2". Another server's patient is not ours. */
  const idIn = (reference: string | undefined, type: string) => { const rest = reference?.startsWith(`${base}/`) ? reference.slice(base.length + 1) : reference, m = rest && new RegExp(`^${type}/([A-Za-z0-9\\-.]+)(?:/_history/[^/]+)?$`).exec(rest); return m ? m[1] : undefined }
  const theirs = (r: Resource, id: string) => { const who = r.patient ?? r.subject; return who ? idIn(who.reference, "Patient") === id : !!(r.participant as { actor?: Reference }[] | undefined)?.some((p) => idIn(p.actor?.reference, "Patient") === id) }
  const seen = new Set<string>()
  /** The same answer for a patient who doesn't exist and one this person may not open. Many servers answer an unknown one with an empty list. */
  async function patientOk(id: string, signal?: AbortSignal): Promise<Result<null>> {
    if (!ID.test(id) || (only !== undefined && id !== only)) return missing()
    if (id === only || seen.has(id)) return ok(null)
    const r = await call("GET", `${base}/Patient/${id}`, { signal })
    if (!r.ok) return r
    if (r.value.body?.resourceType !== "Patient" || r.value.body.id !== id) return missing()
    seen.add(id); return ok(null)
  }

  /* ---------- Reading ---------- */
  const query = (type: string, params: Record<string, string>) => { const u = new URL(`${base}/${type}`); for (const [k, v] of Object.entries(params)) u.searchParams.append(k, v); return u.href }
  interface Found { items: Resource[]; extra: Resource[]; next?: string }
  /** One page. A link to the next page is only followed on this server, because the token goes with it. */
  async function page(url: string, type: string, patientId: string, signal?: AbortSignal): Promise<Result<Found>> {
    const r = await call("GET", url, { signal })
    if (!r.ok) return r
    const bundle = r.value.body as Bundle | null
    if (bundle?.resourceType !== "Bundle") return broken()
    const all = (bundle.entry ?? []).flatMap((e) => (e.resource ? [{ mode: e.search?.mode, r: e.resource }] : []))
    // "Some of this could not be read" is not the same as a short list.
    if (all.some(({ r: x }) => x.resourceType === "OperationOutcome" && (x.issue as { severity?: string }[] | undefined)?.some((i) => i.severity === "error" || i.severity === "fatal"))) return broken()
    const items = all.filter(({ mode, r: x }) => x.resourceType === type && mode !== "include").map((x) => x.r)
    if (items.some((x) => !x.id || !theirs(x, patientId))) { onProblem?.({ status: 200, code: "another-patient", resource: type }); return missing() }
    const link = bundle.link?.find((l) => l.relation === "next")?.url
    let next: string | undefined
    if (link) {
      try { next = new URL(link, `${base}/`).href } catch { return broken() }
      if (new URL(next).origin !== new URL(base).origin || !new URL(next).pathname.startsWith(new URL(base).pathname)) { onProblem?.({ status: 200, code: "next-page-elsewhere", resource: type }); return broken() }
    }
    return ok({ items, extra: all.filter(({ mode, r: x }) => mode === "include" || x.resourceType !== type).map((x) => x.r), ...(next && { next }) })
  }
  async function every(url: string, type: string, patientId: string, signal?: AbortSignal): Promise<Result<Found>> {
    const all: Found = { items: [], extra: [] }
    for (let at: string | undefined = url, n = 0; at; n++) {
      if (n >= MOST_PAGES) return broken()
      const r = await page(at, type, patientId, signal)
      if (!r.ok) return r
      all.items.push(...r.value.items); all.extra.push(...r.value.extra); at = r.value.next
    }
    return ok(all)
  }
  /** Things a record only points to. Inside it, sent with it, or asked for, and only ever from this server. */
  async function follow(refs: { from: Resource; ref: Reference | undefined }[], type: string, extra: Resource[], signal?: AbortSignal): Promise<Result<(ref: Reference | undefined, from: Resource) => Resource | undefined>> {
    const known = new Map(extra.filter((r) => r.resourceType === type && r.id).map((r) => [r.id as string, r]))
    const wanted = [...new Set(refs.flatMap(({ ref }) => { const id = idIn(ref?.reference, type); return id && !known.has(id) ? [id] : [] }))]
    let failed: AdapterError | null = null
    // A few at a time, so a long list doesn't flood a hospital's server.
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let id = wanted.pop(); id && !failed; id = wanted.pop()) {
        const r = await call("GET", `${base}/${type}/${id}`, { signal })
        if (r.ok && r.value.body?.resourceType === type) known.set(id, r.value.body)
        else if (!r.ok && r.error.kind !== "not_found_or_not_permitted") failed = r.error
      }
    }))
    return failed ? fail(failed) : ok((ref, from) => (ref?.reference?.startsWith("#") ? from.contained?.find((c) => c.id === ref.reference?.slice(1)) : known.get(idIn(ref?.reference, type) ?? "")))
  }

  /* ---------- Dates, on the clinic's clock ---------- */
  const clock = new Intl.DateTimeFormat("en-CA", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
  /** "2027-01-05T10:30". A day alone stays a day, and no time zone moves it. */
  const local = (at: string | undefined): string | undefined => {
    if (!at) return undefined
    if (!at.includes("T")) return at
    const when = new Date(at); if (Number.isNaN(when.getTime())) return undefined
    const p = Object.fromEntries(clock.formatToParts(when).map((x) => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
  }
  const dayOf = (at: string | undefined): PlainDate | undefined => { const d = local(at)?.slice(0, 10); return d && isPlainDate(d) ? d : undefined }
  /** Some dates are only a year or a month. Nobody should make up the rest. */
  const said = (at: string | undefined) => { const d = local(at); return !d ? undefined : isPlainDate(d.slice(0, 10)) ? formatDate(d.slice(0, 10)) : /^\d{4}-\d\d$/.test(d) ? `${MONTHS[Number(d.slice(5)) - 1]} ${d.slice(0, 4)}` : d }
  const timeSaid = (at: string) => { const h = Number(at.slice(11, 13)); return `${h % 12 || 12}:${at.slice(14, 16)} ${h < 12 ? "AM" : "PM"}` }
  const start = (r: Resource, name: string) => (r[`${name}DateTime`] as string | undefined) ?? (r[`${name}Period`] as Period | undefined)?.start ?? (r[`${name}Instant`] as string | undefined)
  const now = () => new Date().toISOString().replace(/\.\d{3}Z$/, "Z")

  /* ---------- From a resource to what people read. Null means it isn't part of the chart. ---------- */
  const WRONG = ["entered-in-error", "refuted"], OVER = ["inactive", "resolved"], unsure = (c?: Concept) => (is(c, "unconfirmed", "provisional", "differential") ? "Not confirmed" : undefined)
  function allergy(r: Resource): Records["allergies"] | null {
    const v = r.verificationStatus as Concept | undefined, reactions = (r.reaction as { manifestation?: Concept[]; severity?: "mild" | "moderate" | "severe" }[] | undefined) ?? [], order = ["mild", "moderate", "severe"]
    if (is(v, ...WRONG) || is(r.clinicalStatus as Concept, ...OVER)) return null
    const severity = reactions.flatMap((x) => (x.severity ? [x.severity] : [])).sort((a, b) => order.indexOf(b) - order.indexOf(a))[0], reaction = reactions.flatMap((x) => x.manifestation?.map(words) ?? []).filter(Boolean).join(", "), source = list(unsure(v), r.criticality === "high" && "High risk")
    return { id: r.id as string, substance: coded(r.code ?? (reactions[0] as { substance?: Concept } | undefined)?.substance, "Allergy with no name"), ...(reaction && { reaction }), ...(severity && { severity: severity as Severity }), ...(source && { source }) }
  }
  function problem(r: Resource): Records["problems"] | null {
    const category = r.category as Concept[] | undefined, age = r.onsetAge as Quantity | undefined, v = r.verificationStatus as Concept | undefined
    if (is(v, ...WRONG) || is(r.clinicalStatus as Concept, ...OVER)) return null
    // What a visit was billed for is not the problem list.
    if (category?.length && category.every((c) => is(c, "encounter-diagnosis"))) return null
    const since = start(r, "onset")?.slice(0, 4) ?? (r.onsetString as string | undefined) ?? (age?.value !== undefined ? `age ${age.value}` : undefined), source = list(unsure(v), is(r.clinicalStatus as Concept, "remission") && "In remission")
    return { id: r.id as string, problem: coded(r.code, "Problem with no name"), ...(since && { since }), ...(source && { source }) }
  }
  interface Dosage { text?: string; patientInstruction?: string; asNeededBoolean?: boolean; timing?: { code?: Concept }; doseAndRate?: { doseQuantity?: Quantity }[] }
  const amount = (q?: Quantity) => (q?.value === undefined ? undefined : `${q.comparator ?? ""}${q.value}${q.unit || q.code ? ` ${q.unit ?? q.code}` : ""}`)
  type Named = (r: Resource, otherwise: string) => Coded
  function reported(r: Resource, medicine: Named): Records["reportedMedicines"] | null {
    if (["entered-in-error", "completed", "stopped", "not-taken", "cancelled", "draft"].includes(r.status ?? "")) return null
    const d = ((r.dosage ?? r.dosageInstruction) as Dosage[] | undefined)?.[0], dose = amount(d?.doseAndRate?.[0]?.doseQuantity), frequency = words(d?.timing?.code) ?? d?.text ?? (d?.asNeededBoolean ? "As needed" : undefined), source = r.status === "on-hold" ? "On hold" : r.status === "unknown" ? "Not known if still taken" : undefined
    return { id: r.id as string, medicine: medicine(r, "Medicine with no name"), ...(dose && { dose }), ...(frequency && { frequency }), ...(source && { source }) }
  }
  function prescription(r: Resource, medicine: Named): Records["prescriptions"] | null {
    const s = r.status ?? "unknown", over = s === "completed" || s === "stopped"
    if (["entered-in-error", "cancelled", "draft"].includes(s) || ["proposal", "option"].includes(r.intent as string)) return null
    const all = (r.dosageInstruction as Dosage[] | undefined) ?? [], directions = all.map((d) => d.patientInstruction ?? d.text ?? list(amount(d.doseAndRate?.[0]?.doseQuantity), words(d.timing?.code), d.asNeededBoolean && "as needed")).filter(Boolean).join(". Then: "), frequency = words(all[0]?.timing?.code), by = (r.requester as Reference | undefined)?.display, on = dayOf(r.authoredOn as string)
    // FHIR says how many refills were allowed, not how many are left, so none are shown.
    return { id: r.id as string, medicine: medicine(r, "Medicine with no name"), strength: "", directions: directions || "Directions not given", ...(frequency && { frequency }), ...(by && { prescriber: by }), ...(on && { date: on }), // FHIR has no day for when it ended, so it only says that it did.
      ...(over ? { over: true } : s === "on-hold" ? { status: "On hold" } : s === "active" ? {} : { status: "Not known if it is current" }) }
  }
  function vaccine(r: Resource): Immunization | null {
    if (r.status === "entered-in-error") return null
    const given = r.status === "completed", site = r.site as Concept | undefined, arm = is(site, "LA", "368208006") ? "left" : is(site, "RA", "368209003") ? "right" : undefined, place = (r.location as Reference | undefined)?.display ?? words(r.reportOrigin as Concept)
    return { id: r.id as string, vaccine: coded(r.vaccineCode as Concept, "Vaccine with no name"), status: given ? "given" : "not_given", date: dayOf(r.occurrenceDateTime as string) ?? said(r.occurrenceDateTime as string) ?? (r.occurrenceString as string | undefined) ?? "Date not known", ...(given && typeof r.lotNumber === "string" && { lot: r.lotNumber }), ...(given && arm && { arm }), ...(place && { place }), ...(!given && words(r.statusReason as Concept) && { reason: words(r.statusReason as Concept) }) }
  }
  function goal(r: Resource): Goal | null {
    const s = r.lifecycleStatus as string
    if (["entered-in-error", "cancelled", "rejected"].includes(s)) return null
    const target = (r.target as { dueDate?: string; measure?: Concept; detailQuantity?: Quantity; detailString?: string }[] | undefined)?.[0], notes = r.note?.map((n) => n.text) ?? [], due = notes.find((n) => n.startsWith("Due: "))?.slice(5) ?? (target?.dueDate ? `By ${said(target.dueDate)}` : undefined), aim = target?.detailString ?? amount(target?.detailQuantity)
    const detail = notes.find((n) => !n.startsWith("Due: ")) ?? (aim && `Aim: ${list(words(target?.measure), aim)}`)
    return { id: r.id as string, text: words(r.description as Concept) ?? "Goal with no words", ...(detail && { detail }), ...(due && { due }), ...((s === "completed" || is(r.achievementStatus as Concept, "achieved")) && { met: true }) }
  }
  function consent(r: Resource): ConsentItem | null {
    if (r.status === "entered-in-error") return null
    const provision = (r.provision as { type?: string } | undefined)?.type, on = said(r.dateTime as string), name = words((r.category as Concept[] | undefined)?.[0]) ?? words(r.scope as Concept) ?? "Consent"
    // Only a plain yes or no is said as one. Rules with exceptions inside them need the document itself.
    const status = r.status === "rejected" ? "declined" : r.status === "inactive" ? "withdrawn" : r.status === "active" && provision ? (provision === "deny" ? "declined" : "agreed") : "undecided"
    return { id: r.id as string, name, status, detail: status === "undecided" ? (r.status === "active" ? "On file. Read the document for what it allows" : "Not decided yet") : `${{ agreed: "Agreed", declined: "Said no", withdrawn: "Withdrawn" }[status]}${on ? ` ${on}` : ""}` }
  }
  const clinicianIn = (r: Resource, key: "actor" | "individual") => (r.participant as { actor?: Reference; individual?: Reference }[] | undefined)?.map((p) => p[key]).find((a) => a?.display && !/(^|\/)(Patient|Location|RelatedPerson|HealthcareService|Device)\//.test(a.reference ?? ""))?.display
  function appointment(r: Resource): Records["visits"] | null {
    const at = local(r.start as string)
    if (!at || ["cancelled", "noshow", "entered-in-error"].includes(r.status ?? "")) return null
    const by = clinicianIn(r, "actor"); return { id: r.id as string, reason: words((r.reasonCode as Concept[] | undefined)?.[0]) ?? words((r.serviceType as Concept[] | undefined)?.[0]) ?? words(r.appointmentType as Concept) ?? (r.description as string | undefined) ?? "Visit", at, ...(by && { clinician: by }) }
  }
  function encounter(r: Resource): Records["visits"] | null {
    const at = local((r.period as Period | undefined)?.start)
    if (!at || !isPlainDate(at.slice(0, 10)) || ["cancelled", "entered-in-error", "planned"].includes(r.status ?? "")) return null
    const by = clinicianIn(r, "individual"); return { id: `visit-${r.id}`, reason: words((r.reasonCode as Concept[] | undefined)?.[0]) ?? words((r.type as Concept[] | undefined)?.[0]) ?? "Visit", at, ...(by && { clinician: by }) }
  }
  function note(r: Resource): Records["notes"] | null {
    if (r.status === "entered-in-error" || r.status === "superseded" || r.docStatus === "entered-in-error") return null
    const date = dayOf(r.date as string) ?? dayOf((r.context as { period?: Period } | undefined)?.period?.start), signed = r.docStatus === "final" || r.docStatus === "amended" || !!r.authenticator
    // A server that doesn't say whether it was signed gets no claim made for it.
    return { id: r.id as string, title: words(r.type as Concept) ?? (r.description as string | undefined) ?? "Note", status: signed ? "signed" : r.docStatus === "preliminary" ? "draft" : "filed", ...(date && { date }) }
  }

  /* ---------- Lab results ---------- */
  const NUMBER = /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/
  interface Reading extends Resource { valueQuantity?: Quantity; valueCodeableConcept?: Concept; interpretation?: Concept[]; referenceRange?: { low?: Quantity; high?: Quantity; type?: Concept; appliesTo?: Concept[]; age?: unknown }[]; dataAbsentReason?: Concept; component?: Partial<Reading>[]; hasMember?: Reference[] }
  function valueOf(o: Partial<Reading>): string {
    const q = o.valueQuantity, ratio = o.valueRatio as { numerator?: Quantity; denominator?: Quantity } | undefined, range = o.valueRange as { low?: Quantity; high?: Quantity } | undefined
    const v = q?.value !== undefined ? `${q.comparator ?? ""}${q.value}` : (words(o.valueCodeableConcept) ?? (o.valueString as string | undefined) ?? (o.valueInteger !== undefined ? String(o.valueInteger) : undefined) ?? (typeof o.valueBoolean === "boolean" ? (o.valueBoolean ? "Yes" : "No") : undefined) ?? (ratio ? `${ratio.numerator?.value ?? "?"}:${ratio.denominator?.value ?? "?"}` : undefined) ?? (range ? `${range.low?.value ?? ""} to ${range.high?.value ?? ""}` : undefined) ?? said(o.valueDateTime as string) ?? (o.valueTime as string | undefined))
    return v ?? (o.dataAbsentReason ? `No result: ${(words(o.dataAbsentReason) ?? "no reason given").toLowerCase()}` : ["registered", "preliminary"].includes(o.status ?? "") ? "None yet" : "No value given")
  }
  function rangeOf(o: Partial<Reading>) {
    const unit = o.valueQuantity?.code ?? o.valueQuantity?.unit, fits = (o.referenceRange ?? []).filter((r) => (!r.type || is(r.type, "normal")) && (r.low?.value !== undefined || r.high?.value !== undefined))
    // Two ranges for two ages, or a range in another unit, would mark a result wrongly. Then none is drawn.
    if (fits.length !== 1) return undefined
    const { low, high } = fits[0], other = [low, high].some((q) => q && (q.code ?? q.unit) !== undefined && unit !== undefined && (q.code ?? q.unit) !== unit && q.unit !== o.valueQuantity?.unit)
    return other ? undefined : { ...(low?.value !== undefined && { low: Number(low.value) }), ...(high?.value !== undefined && { high: Number(high.value) }) }
  }
  function result(o: Partial<Reading>, id: string, parent?: Reading): LabValue {
    const flags = (o.interpretation ?? []).flatMap((c) => c.coding?.map((x) => x.code) ?? []), has = (...f: string[]) => flags.some((x) => x && f.includes(x)), range = rangeOf(o), unit = o.valueQuantity?.unit ?? o.valueQuantity?.code, corrected = ["corrected", "amended"].includes((parent ?? o).status ?? "")
    return {
      id, name: words(o.code) ?? (o.code?.coding?.[0]?.code ? `Test ${o.code.coding[0].code}` : "Test with no name"), value: valueOf(o), ...(unit && { unit }), ...(range && { range }),
      ...(has("HH", "LL", "AA") && { critical: true }), ...(has("H", "HU", "HX", ">") ? { flag: "high" as const } : has("L", "LU", "LX", "<") ? { flag: "low" as const } : has("A") ? { flag: "abnormal" as const } : {}),
      ...(corrected && { corrected: "The lab corrected this result." }),
    }
  }
  const isLab = (r: Resource) => { const c = r.category as Concept[] | undefined; return !!c?.some((x) => is(x, "LAB", "laboratory")) }
  const sameTest = (r: Resource) => { const c = r.code?.coding?.find((x) => x.system === LOINC) ?? r.code?.coding?.[0]; return c?.code ? `${c.system ?? ""}|${c.code}` : words(r.code) }
  async function labs(id: string, can: Can, signal?: AbortSignal): Promise<Result<Page<LabPanel>>> {
    const include = can.include("DiagnosticReport", "DiagnosticReport:result")
    const [reports, readings] = await Promise.all([every(query("DiagnosticReport", { patient: id, category: `${TERMS}/v2-0074|LAB`, _count: "50", ...(include && { _include: "DiagnosticReport:result" }) }), "DiagnosticReport", id, signal), can.read("Observation") ? every(query("Observation", { patient: id, category: "laboratory", _count: "100" }), "Observation", id, signal) : ok<Found>({ items: [], extra: [] })])
    if (!reports.ok) return reports
    if (!readings.ok) return readings
    const shown = reports.value.items.filter((r) => !["entered-in-error", "cancelled"].includes(r.status ?? "")), have = [...readings.value.items, ...reports.value.extra.filter((r) => r.resourceType === "Observation" && theirs(r, id))]
    const first = await follow(shown.flatMap((r) => ((r.result as Reference[] | undefined) ?? []).map((ref) => ({ from: r, ref }))), "Observation", have, signal)
    if (!first.ok) return first
    // A group of tests can sit one level further down.
    const groups = shown.flatMap((r) => ((r.result as Reference[] | undefined) ?? []).flatMap((ref) => { const o = first.value(ref, r) as Reading | undefined; return o?.hasMember ? o.hasMember.map((m) => ({ from: o as Resource, ref: m })) : [] })), second = await follow(groups, "Observation", have, signal)
    if (!second.ok) return second
    const used = new Set<string>(), complete = can.read("Observation"), usable = (o: Resource) => !["entered-in-error", "cancelled"].includes(o.status ?? "")
    const when = (o: Resource) => start(o, "effective") ?? (o.issued as string | undefined)
    /** What the same test said before, in the same unit. */
    const before = (o: Reading): Partial<LabValue> => {
      if (!complete) return { earlier: "unknown" }
      const at = when(o), test = sameTest(o); if (!at || !test) return { earlier: "unknown" }
      const old = (have as Reading[]).filter((x, i, all) => x.id !== o.id && all.findIndex((y) => y.id === x.id) === i && usable(x) && sameTest(x) === test && (x.valueQuantity?.code ?? x.valueQuantity?.unit) === (o.valueQuantity?.code ?? o.valueQuantity?.unit) && !x.valueQuantity?.comparator && NUMBER.test(String(x.valueQuantity?.value ?? "")) && Date.parse(when(x) ?? "") < Date.parse(at)).sort((a, b) => Date.parse(when(a) as string) - Date.parse(when(b) as string)).slice(-6)
      return old.length ? { history: old.map((x) => ({ label: said(when(x)) ?? "", value: Number(x.valueQuantity?.value) })) } : {}
    }
    const rows = (o: Reading): LabValue[] => {
      if (o.id) used.add(o.id)
      if (!usable(o)) return []
      const parts = (o.component ?? []).map((c, i) => result(c, `${o.id}-${i}`, o)), members = (o.hasMember ?? []).flatMap((m) => { const x = second.value(m, o) as Reading | undefined; return x && x.id !== o.id && !used.has(x.id ?? "") ? rows(x) : [] }), own = parts.length || members.length ? (o.valueQuantity || o.valueCodeableConcept || o.valueString ? [{ ...result(o, o.id as string), ...before(o) }] : []) : [{ ...result(o, o.id as string), ...before(o) }]
      return [...own, ...parts, ...members]
    }
    const panel = (pid: string, name: string, at: string | undefined, results: LabValue[], r: Resource): LabPanel => {
      const t = local(at), early = ["registered", "partial", "preliminary"].includes(r.status ?? "")
      return { id: pid, name, date: dayOf(at) ?? "", taken: !t ? "Date not known" : t.length > 10 ? `Taken ${said(at)}, ${timeSaid(t)}` : `Taken ${said(at)}`, results, ...(early && { preliminary: true }) }
    }
    const panels = shown.map((r) => {
      const refs = (r.result as Reference[] | undefined) ?? [], at = start(r, "effective") ?? (r.issued as string | undefined)
      const results = refs.flatMap((ref, i): LabValue[] => { const o = first.value(ref, r) as Reading | undefined; return o ? rows(o) : [{ id: `${r.id}-missing-${i}`, name: ref.display ?? "One result", value: "Could not be read" }] }), text = r.conclusion as string | undefined
      return panel(r.id as string, words(r.code) ?? "Lab results", at, results.length ? results : [{ id: `${r.id}-text`, name: "Result", value: text ?? (["registered", "partial", "preliminary"].includes(r.status ?? "") ? "None yet" : "Read the lab's own report") }], r)
    })
    // Results that no report mentions still count. They are grouped by the time they were taken.
    const loose = new Map<string, Reading[]>()
    for (const o of readings.value.items as Reading[]) if (!used.has(o.id as string) && usable(o) && isLab(o)) { const k = when(o) ?? ""; loose.set(k, [...(loose.get(k) ?? []), o]) }
    for (const [at, group] of loose) { const rest = group.filter((o) => !used.has(o.id as string)); if (rest.length) panels.push(panel(`loose-${rest[0].id}`, rest.length === 1 ? (words(rest[0].code) ?? "Lab result") : "Other results", at || undefined, rest.flatMap(rows), rest[0])) }
    return ok({ items: panels.sort((a, b) => b.date.localeCompare(a.date)) })
  }

  /* ---------- Each kind of record: where it is, and how it is read ---------- */
  type Source = { type: string; params?: Record<string, string>; map: (r: Resource, medicine: Named) => { id: string } | null; medicines?: boolean }
  const isReported = (r: Resource) => r.reportedBoolean === true
  const SOURCES: { [T in RecordType]?: (can: Can) => Source[] } = {
    allergies: () => [{ type: "AllergyIntolerance", map: allergy }], problems: () => [{ type: "Condition", map: problem }],
    // US hospitals often keep what a patient says they take as an order that is marked as reported.
    reportedMedicines: () => [{ type: "MedicationStatement", map: reported, medicines: true }, { type: "MedicationRequest", map: (r, m) => (isReported(r) ? reported(r, m) : null), medicines: true }],
    prescriptions: () => [{ type: "MedicationRequest", map: (r, m) => (isReported(r) ? null : prescription(r, m)), medicines: true }],
    immunizations: () => [{ type: "Immunization", map: vaccine }], goals: () => [{ type: "Goal", map: goal }], consents: () => [{ type: "Consent", map: consent }],
    // A visit that has happened is an Encounter. Where there are those, a finished appointment would be the same visit twice.
    visits: (can) => [{ type: "Appointment", map: (r) => (can.read("Encounter") && r.status === "fulfilled" ? null : appointment(r)) }, { type: "Encounter", map: encounter }],
    notes: () => [{ type: "DocumentReference", params: { category: "clinical-note" }, map: note }],
  }
  const sourcesOf = (type: RecordType, can: Can) => (Object.hasOwn(SOURCES, type) ? (SOURCES[type] as (can: Can) => Source[])(can).filter((s) => can.read(s.type)) : [])
  async function read(id: string, type: RecordType, cursor: string | undefined, can: Can, signal?: AbortSignal): Promise<Result<Page<{ id: string }>>> {
    if (type === "labs") return can.read("DiagnosticReport") ? labs(id, can, signal) : fail({ kind: "unsupported" })
    const sources = sourcesOf(type, can), at = cursor ? /^(\d)\|(.*)$/.exec(cursor) : null, n = at ? Number(at[1]) : 0, source = sources[n]
    if (!sources.length) return fail({ kind: "unsupported" })
    if (!source || (cursor && !at)) return missing()
    const first = query(source.type, { patient: id, ...source.params, _count: "100", ...(source.medicines && can.include(source.type, `${source.type}:medication`) && { _include: `${source.type}:medication` }) }), url = at?.[2] || first
    // The cursor comes back from a browser, so it may only name a page on this server.
    if (new URL(url).origin !== new URL(base).origin || !new URL(url).pathname.startsWith(new URL(base).pathname)) return missing()
    const r = await page(url, source.type, id, signal)
    if (!r.ok) return r
    let medicine: Named = (_, otherwise) => ({ text: otherwise })
    if (source.medicines) {
      const ref = (x: Resource) => x.medicationReference as Reference | undefined, found = await follow(r.value.items.filter((x) => !ref(x)?.display).map((x) => ({ from: x, ref: ref(x) })), "Medication", r.value.extra, signal)
      if (!found.ok) return found
      medicine = (x, otherwise) => { const it = found.value(ref(x), x); return x.medicationCodeableConcept ? coded(x.medicationCodeableConcept as Concept, otherwise) : it?.code ? coded(it.code, ref(x)?.display ?? otherwise) : { text: ref(x)?.display ?? otherwise } }
    }
    const next = r.value.next ? `${n}|${r.value.next}` : n + 1 < sources.length ? `${n + 1}|` : undefined
    return ok({ items: r.value.items.flatMap((x) => { const item = source.map(x, medicine); return item ? [item] : [] }), ...(next && { next }) })
  }

  /* ---------- Saving ---------- */
  const self = (id: string): Reference => ({ reference: `Patient/${id}` }), author = user && /^(?:https:\/\/\S+\/)?(Practitioner|PractitionerRole|Patient|RelatedPerson)\/[A-Za-z0-9\-.]+$/.test(user) ? { reference: user } : undefined, byPatient = /(^|\/)(Patient|RelatedPerson)\//.test(user ?? "")
  const long = (text: string, most: number, name: string) => (text.length > most ? fail({ kind: "invalid", message: `Shorten ${name} to ${most} characters.` }) : null)
  type Made = { type: string; body: Record<string, unknown> }
  const MAKE: { [T in AddableType]: (r: NewRecord<T>, id: string) => Made } = {
    allergies: (a, id) => {
      const none = NONE_KNOWN.some((n) => sameName(n, a.substance.text)), severity = a.severity === "unknown" ? undefined : a.severity, reaction = a.reaction?.trim(), about = [!none && severity && !reaction && `Severity as reported: ${severity}. The reaction was not given.`, a.severity === "unknown" && "The person is not sure how severe it is."].filter(Boolean).join(" ")
      return { type: "AllergyIntolerance", body: { clinicalStatus: one(`${TERMS}/allergyintolerance-clinical`, "active"), verificationStatus: one(`${TERMS}/allergyintolerance-verification`, "unconfirmed"), code: none ? { ...one(SNOMED, NO_ALLERGY, "No known allergy"), text: "No known allergies" } : concept(a.substance), patient: self(id), recordedDate: now(), ...(author && { recorder: author }), ...(reaction && !none && { reaction: [{ manifestation: [{ text: reaction }], ...(severity && { severity }) }] }), ...(about && { note: [{ text: about }] }) } }
    },
    // "2019" is a whole date in FHIR. Other words stay words.
    problems: (p, id) => ({ type: "Condition", body: { clinicalStatus: one(`${TERMS}/condition-clinical`, "active"), verificationStatus: one(`${TERMS}/condition-ver-status`, "unconfirmed"), category: [one(`${TERMS}/condition-category`, "problem-list-item")], code: concept(p.problem), subject: self(id), ...(p.since && (/^\d{4}(-\d\d(-\d\d)?)?$/.test(p.since) ? { onsetDateTime: p.since } : { onsetString: p.since })), recordedDate: now(), ...(author && { recorder: author }) } }),
    reportedMedicines: (m, id) => {
      const dose = /^(\d+(?:\.\d+)?)\s*(\D.*)$/.exec(m.dose?.trim() ?? ""), text = list(m.dose, m.frequency)
      return { type: "MedicationStatement", body: { status: "active", medicationCodeableConcept: concept(m.medicine), subject: self(id), dateAsserted: now(), ...(byPatient ? { informationSource: author } : { informationSource: self(id) }), ...(text && { dosage: [{ text, ...(m.frequency && { timing: { code: { text: m.frequency } } }), ...(dose && { doseAndRate: [{ doseQuantity: { value: Number(dose[1]), unit: dose[2] } }] }) }] }) } }
    },
    immunizations: (v, id) => {
      const elsewhere = v.status === "pending", site = v.arm && one(`${TERMS}/v3-ActSite`, v.arm === "left" ? "LA" : "RA", `${v.arm} arm`)
      return { type: "Immunization", body: { status: v.status === "not_given" ? "not-done" : "completed", vaccineCode: concept(v.vaccine), patient: self(id), ...(isPlainDate(v.date) ? { occurrenceDateTime: v.date } : { occurrenceString: v.date }), primarySource: !elsewhere, ...(elsewhere && { reportOrigin: { text: v.place ?? "Place not known" } }), ...(v.lot && { lotNumber: v.lot }), ...(site && { site }), ...(v.reason && { statusReason: { text: v.reason } }), ...(v.status === "given" && author && /Practitioner/.test(author.reference ?? "") && { performer: [{ actor: author }] }) } }
    },
    goals: (g, id) => ({ type: "Goal", body: { lifecycleStatus: "active", description: { text: g.text }, subject: self(id), startDate: dayOf(now()), ...((g.detail || g.due) && { note: [...(g.detail ? [{ text: g.detail }] : []), ...(g.due ? [{ text: `Due: ${g.due}` }] : [])] }), ...(author && { expressedBy: author }) } }),
  }
  const READ: { [T in AddableType]: (r: Resource) => Records[T] | null } = { allergies: allergy, problems: problem, reportedMedicines: (r) => reported(r, (x, otherwise) => coded(x.medicationCodeableConcept as Concept, otherwise)), immunizations: vaccine, goals: goal }
  /**
   * Makes a record once. The key travels inside it. A server that can check for it does so itself. For one that can't, the
   * patient's records are looked through first, so a save whose answer was lost is found and not made again.
   */
  async function create({ type, body }: Made, id: string, key: string, can: Can, signal?: AbortSignal, near: Record<string, string> = {}): Promise<Result<Resource>> {
    if (!/^[\w.:-]{1,200}$/.test(key)) return fail({ kind: "invalid", message: "A save needs a key." })
    const made = { resourceType: type, ...body, identifier: [{ system: KEY, value: key }] }, safely = can.safely(type), mine = (r: Resource) => !!r.identifier?.some((i) => i.system === KEY && i.value === key)
    if (!safely && can.read(type)) {
      const old = await every(query(type, { patient: id, ...near, _count: "100" }), type, id, signal)
      if (!old.ok) return old
      const same = old.value.items.find(mine); if (same) return ok(same)
    }
    const r = await call("POST", `${base}/${type}`, { body: JSON.stringify(made), headers: safely ? { "if-none-exist": new URLSearchParams({ identifier: `${KEY}|${key}` }).toString() } : {}, signal })
    if (!r.ok) return r
    const sent = r.value.body, at = /(?:^|\/)([A-Za-z]+)\/([A-Za-z0-9\-.]+)(?:\/_history\/[^/]+)?$/.exec(r.value.location ?? "")
    if (sent?.resourceType === type && sent.id) return theirs(sent, id) ? ok(sent) : missing()
    // Some servers only say where the new record is.
    return at && at[1] === type ? ok({ ...made, id: at[2] } as Resource) : broken()
  }

  const VITAL: Record<Exclude<VitalId, "systolic" | "diastolic">, [codes: [string, string][], units: Record<string, string>]> = {
    pulse: [[["8867-4", "Heart rate"]], { bpm: "/min" }], oxygen: [[["59408-5", "Oxygen saturation in arterial blood by pulse oximetry"], ["2708-6", "Oxygen saturation in arterial blood"]], { "%": "%" }], breathing: [[["9279-1", "Respiratory rate"]], { "a min": "/min" }],
    temperature: [[["8310-5", "Body temperature"]], { "°F": "[degF]", "°C": "Cel" }], weight: [[["29463-7", "Body weight"]], { lb: "[lb_av]", kg: "kg" }],
  }
  const measured = (value: number, unit: string, code: string) => ({ value, unit, system: UCUM, code })
  function vitals(readings: VitalReading[], id: string): Made[] | null {
    const at = now(), about = (codes: [string, string][]) => ({ status: "final", category: [one(`${TERMS}/observation-category`, "vital-signs", "Vital signs")], code: { coding: codes.map(([code, display]) => ({ system: LOINC, code, display })), text: codes[0][1] }, subject: self(id), effectiveDateTime: at, ...(author && { performer: [author] }) }), made: Made[] = [], find = (v: VitalId) => readings.find((r) => r.id === v), pressure = [["systolic", "8480-6", "Systolic blood pressure"], ["diastolic", "8462-4", "Diastolic blood pressure"]] as const
    // Blood pressure is one measurement with two numbers. A missing one is said to be missing.
    if (pressure.some(([v]) => find(v))) made.push({ type: "Observation", body: { ...about([["85354-9", "Blood pressure"]]), component: pressure.map(([v, code, display]) => { const r = find(v); return { code: { coding: [{ system: LOINC, code, display }] }, ...(r ? { valueQuantity: measured(r.value, "mmHg", "mm[Hg]") } : { dataAbsentReason: one(`${TERMS}/data-absent-reason`, "not-performed", "Not Performed") }) } }) } })
    for (const r of readings) {
      if (!Number.isFinite(r.value)) return null
      if (r.id === "systolic" || r.id === "diastolic") continue
      const [codes, units] = VITAL[r.id], code = units[r.unit]; if (!code) return null
      made.push({ type: "Observation", body: { ...about(codes), valueQuantity: measured(r.value, r.unit, code) } })
    }
    return made
  }

  const READS: Record<RecordType, true> = { allergies: true, problems: true, reportedMedicines: true, prescriptions: true, immunizations: true, labs: true, goals: true, care: true, consents: true, visits: true, notes: true }
  const TYPE: Record<AddableType, string> = { allergies: "AllergyIntolerance", problems: "Condition", reportedMedicines: "MedicationStatement", immunizations: "Immunization", goals: "Goal" }
  const reads = (type: RecordType, can: Can) => (type === "labs" ? can.read("DiagnosticReport") : sourcesOf(type, can).length > 0)
  const adds = (type: AddableType, can: Can) => can.make(TYPE[type]) && (can.read(TYPE[type]) || can.safely(TYPE[type]))

  return {
    async capabilities() {
      const can = await abilities()
      if (!can.ok) return can
      const c = can.value
      return ok<Capabilities>({
        read: Object.fromEntries((Object.keys(READS) as RecordType[]).map((t) => [t, reads(t, c)])), add: Object.fromEntries((Object.keys(TYPE) as AddableType[]).filter((t) => adds(t, c)).map((t) => [t, "applied" as const])),
        // FHIR has no one way to do these, so nothing pretends to: acknowledging a result, answering a consent with its wording, finding a free time, and handing over a draft note.
        withdraw: false, vitals: c.make("Observation") && (c.read("Observation") || c.safely("Observation")), acknowledge: false, consent: false, goalsAndTasks: false, goalMet: c.change("Goal"), booking: false, notes: false,
        // The server records what your app read, under the person who signed in.
        readAudit: "backend",
      })
    },
    async patient(id, ctx) {
      if (!ID.test(id) || (only !== undefined && id !== only)) return missing()
      const r = await call("GET", `${base}/Patient/${id}`, { signal: ctx?.signal }), p = r.ok ? r.value.body : null
      if (!r.ok) return r
      if (p?.resourceType !== "Patient" || p.id !== id) return missing()
      seen.add(id)
      const names = (p.name as { use?: string; text?: string; family?: string; given?: string[] }[] | undefined) ?? [], n = names.find((x) => x.use === "official") ?? names.find((x) => x.use === "usual") ?? names.find((x) => x.use !== "old") ?? names[0], name = n?.text?.trim() || [...(n?.given ?? []), n?.family].filter(Boolean).join(" "), sex = p.gender as string | undefined, born = p.birthDate as string | undefined, record = p.identifier?.find((i) => is(i.type, "MR"))?.value
      return ok({ name: name || "Name not given", ...(sex && sex !== "unknown" && { sex: sex[0].toUpperCase() + sex.slice(1) }), ...(born && isPlainDate(born) && { birthDate: born }), ...(record && { recordNumber: record }) })
    },
    async list<T extends RecordType>(id: string, type: T, at?: { cursor?: string }, ctx?: Context): Promise<Result<Page<Records[T]>>> {
      if (!Object.hasOwn(READS, type)) return fail({ kind: "unsupported" })
      const can = await abilities(); if (!can.ok) return can
      if (!reads(type, can.value)) return fail({ kind: "unsupported" })
      const there = await patientOk(id, ctx?.signal); if (!there.ok) return there
      return (await read(id, type, at?.cursor, can.value, ctx?.signal)) as unknown as Result<Page<Records[T]>>
    },
    async add(id, type, record, { idempotencyKey }, ctx) {
      if (!Object.hasOwn(TYPE, type)) return fail({ kind: "unsupported" })
      const can = await abilities(); if (!can.ok) return can
      if (!adds(type, can.value)) return fail({ kind: "unsupported" })
      const there = await patientOk(id, ctx?.signal); if (!there.ok) return there
      const r = record as { substance?: Coded; problem?: Coded; medicine?: Coded; vaccine?: Coded; text?: string }, name = (r.substance ?? r.problem ?? r.medicine ?? r.vaccine)?.text ?? r.text ?? ""
      if (!name.trim()) return fail({ kind: "invalid", message: "Nothing was filled in." })
      const too = long(name, 500, "the name"); if (too) return too
      const made = await create((MAKE[type] as (x: unknown, id: string) => Made)(record, id), id, idempotencyKey, can.value, ctx?.signal)
      if (!made.ok) return made
      const saved = READ[type](made.value)
      return ok({ outcome: "applied", ...(saved && { record: saved as Records[typeof type] }) })
    },
    // What is on a hospital's record stays there. A clinician corrects it in the record system.
    withdraw: async () => fail({ kind: "unsupported" }),
    async saveVitals(id, readings, { idempotencyKey, confirmed }, ctx) {
      const can = await abilities(); if (!can.ok) return can
      if (!can.value.make("Observation") || !(can.value.read("Observation") || can.value.safely("Observation"))) return fail({ kind: "unsupported" })
      const there = await patientOk(id, ctx?.signal); if (!there.ok) return there
      if (!readings.length) return fail({ kind: "invalid", message: "Nothing was filled in." })
      if (readings.some((r) => r.level === "critical" && !confirmed.includes(r.id))) return fail({ kind: "invalid", message: "Measure the critical number again first." })
      const made = vitals(readings, id)
      if (!made) return fail({ kind: "invalid", message: "One of these can't be sent. Check the numbers and units." })
      // One after the other, each with its own key. If the third one fails, trying again finds the first two and doesn't repeat them.
      for (const m of made) { const code = (m.body.code as Concept).coding?.[0]?.code, r = await create(m, id, `${idempotencyKey}.${code}`, can.value, ctx?.signal, { category: "vital-signs", date: `ge${new Date(Date.now() - 172800000).toISOString().slice(0, 10)}` }); if (!r.ok) return r }
      return ok({ outcome: "applied" })
    },
    async setGoalMet(id, goalId, met, ctx) {
      const can = await abilities(); if (!can.ok) return can
      if (!can.value.change("Goal")) return fail({ kind: "unsupported" })
      const there = await patientOk(id, ctx?.signal); if (!there.ok) return there
      if (!ID.test(goalId)) return missing()
      const r = await call("GET", `${base}/Goal/${goalId}`, { signal: ctx?.signal })
      if (!r.ok) return r
      // The whole record goes back as it came, with one change, and only if nobody else changed it meanwhile.
      let whole: Resource; try { whole = JSON.parse(r.value.raw) as Resource } catch { return broken() }
      const version = r.value.version ?? (whole.meta?.versionId ? `W/"${whole.meta.versionId}"` : null)
      if (whole.resourceType !== "Goal" || !theirs(whole, id)) return missing()
      if (!version) return fail({ kind: "unsupported" })
      const next = { ...whole, lifecycleStatus: met ? whole.lifecycleStatus : whole.lifecycleStatus === "completed" ? "active" : whole.lifecycleStatus, achievementStatus: one(`${TERMS}/goal-achievement`, met ? "achieved" : "in-progress", met ? "Achieved" : "In Progress"), statusDate: dayOf(now()) }
      const put = await call("PUT", `${base}/Goal/${goalId}`, { body: JSON.stringify(next), headers: { "if-match": version }, signal: ctx?.signal })
      if (!put.ok) return put
      const after = goal(put.value.body?.resourceType === "Goal" ? put.value.body : next)
      return after ? ok(after) : missing()
    },
  }
}
