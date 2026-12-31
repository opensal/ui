// Connects the blocks to ClinikAPI, the headless EHR API. Its reference is at https://docs.clinikehr.com.
// It holds an API key, so it runs on your server only, behind server.ts.
import type { Coded } from "../clinical"
import { sameName } from "../clinical"
import { addDays, type PlainDate } from "../dates"
import { fail, isPrivateAddress, ok, type AddableType, type AdapterError, type Capabilities, type ClinicalAdapter, type NewRecord, type Page, type Records, type RecordType, type Result } from "./adapter"

export interface ClinikApiOptions {
  apiKey: string
  /** The clinic these patients belong to. Take it from your own settings, never from the browser. */
  clinicId: string
  /** Told about a refusal you have to fix, like a missing permission. It gets a code and a request id, nothing about a patient. */
  onProblem?: (problem: { code: string; status: number; requestId?: string }) => void
  /** Set it to false when your app tells the patient about visits itself, so nobody hears it twice. For a visit your app books, moves or cancels, the clinic then sends no messages, and no reminders later. Left out, the clinic tells the patient as usual. */
  notifyPatient?: boolean
  baseUrl?: string
  fetch?: typeof fetch
}
type Json = { [key: string]: unknown }
type Code = { system: string; code: string; display?: string | null } | null
interface Reviewed { id: string | null; submission_id: string | null; review_status: string; accepted_by?: string | null; verification_status?: string; clinical_status?: string | null }
interface WireAllergy extends Reviewed { entry: string; substance: { text: string; code?: Code }; reactions?: { manifestation: string[]; severity?: "mild" | "moderate" | "severe" | null }[] }
interface WireCondition extends Reviewed { title: string; code?: Code; onset_date?: string | null; notes?: string | null }
interface WireStatement extends Reviewed { medication: { text: string; code?: Code }; dosage?: { text?: string | null; frequency?: string | null }; status?: string | null }
interface WirePrescription { id: string; medication: { name: string }; dosage?: string | null; frequency?: string | null; status: string; prescribed_at?: string | null }
interface WireAppointment { id: string; patient_id?: string | null; service_id?: string | null; clinician_id?: string | null; start_at?: string | null; timezone?: string | null; status: string }

const SYSTEM: Record<string, string> = { rxnorm: "http://www.nlm.nih.gov/research/umls/rxnorm", "snomed-ct": "http://snomed.info/sct", "icd-10-cm": "http://hl7.org/fhir/sid/icd-10-cm", "icd-10": "http://hl7.org/fhir/sid/icd-10" }
/** What the pharmacy did with it, when it is not simply given out. */
const FILLED: Record<string, string> = { pending: "Not dispensed yet", out_of_stock: "Out of stock", unknown: "Not known if it was dispensed" }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, NONE_KNOWN = ["no known allergies", "nka", "nkda", "none", "none known"]
const coded = (text: string, code?: Code): Coded => ({ text, ...(code && { codings: [{ system: SYSTEM[code.system] ?? code.system, code: code.code, ...(code.display && { display: code.display }) }] }) })
/** A code in a system the API doesn't take goes as a local one, so it is never lost. */
function codeFor(value: Coded, systems: string[]): { system: string; code: string } | undefined {
  const all = (value.codings ?? []).map((c) => ({ system: Object.keys(SYSTEM).find((k) => SYSTEM[k] === c.system) ?? "local", code: c.code }))
  const first = all.find((c) => systems.includes(c.system)) ?? all[0]
  return first && { system: systems.includes(first.system) ? first.system : "local", code: first.code }
}
/** A time as the clinic's own clock shows it: "2027-01-05T10:30". */
export function clinicTime(instant: string, timeZone: string): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(instant)).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
}
/** The instant behind a time on the clinic's clock. Null for a time the clocks skip in spring. */
export function clinicInstant(local: string, timeZone: string): string | null {
  const wanted = Date.parse(`${local}:00Z`)
  for (const near of [wanted - 86400000, wanted + 86400000]) {
    const shift = Date.parse(`${clinicTime(new Date(near).toISOString(), timeZone)}:00Z`) - near, instant = new Date(wanted - shift).toISOString()
    if (clinicTime(instant, timeZone) === local) return instant.replace(".000Z", "Z")
  }
  return null
}

export function createClinikApiAdapter({ apiKey, clinicId, onProblem, notifyPatient = true, baseUrl = "https://api.clinikehr.com/v1", fetch: send = (...a) => fetch(...a) }: ClinikApiOptions): ClinicalAdapter {
  if (typeof document !== "undefined" || globalThis.navigator?.product === "ReactNative") throw new Error("This holds an API key. Run it on your server, and use createHttpAdapter in the browser or app.")
  if (!isPrivateAddress(baseUrl)) throw new Error("Use https for baseUrl. An API key can't travel in the clear.")
  if (!UUID.test(clinicId)) throw new Error("clinicId is not a clinic's id.")
  const missing = () => fail({ kind: "not_found_or_not_permitted" })

  async function call<T>(method: string, path: string, { query, body, key, signal }: { query?: Record<string, string | undefined>; body?: Json; key?: string; signal?: AbortSignal } = {}): Promise<Result<T>> {
    const url = new URL(baseUrl + path)
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined) url.searchParams.set(k, v)
    let response: Response, answer: Json
    try {
      response = await send(url, { method, signal, redirect: "error", cache: "no-store", headers: { authorization: `Bearer ${apiKey}`, accept: "application/json", ...(body && { "content-type": "application/json" }), ...(key && { "idempotency-key": key }) }, ...(body && { body: JSON.stringify(body) }) })
      answer = (await response.json()) as Json
    } catch { return fail({ kind: "unreachable" }) }
    if (response.ok) return ok(answer as T)
    const code = typeof answer.code === "string" ? answer.code : "unknown", error = errorFor(response.status, code)
    if (response.status === 401 || response.status === 403 || response.status === 429) onProblem?.({ code, status: response.status, ...(typeof answer.request_id === "string" && { requestId: answer.request_id }) })
    return fail(error)
  }
  function errorFor(status: number, code: string): AdapterError {
    if (status === 404) return { kind: "not_found_or_not_permitted" }
    // The key is the problem, not the person's own sign-in.
    if (status === 401 || status === 403) return { kind: "unsupported" }
    if (status === 429) return { kind: "rate_limited" }
    if (status === 409) return { kind: "conflict", reason: ["slot_taken", "out_of_office", "no_provider_available"].includes(code) ? "taken" : code === "submission_not_pending" ? "not_pending" : "changed" }
    return status === 400 || status === 422 ? { kind: "invalid", message: "The clinic's system did not accept this. Check what you wrote." } : { kind: "unreachable" }
  }
  const clinic = `/clinics/${clinicId}`
  const pages = async <W, T>(path: string, patientId: string, cursor: string | undefined, query: Record<string, string | undefined>, map: (item: W) => T | null, signal?: AbortSignal): Promise<Result<Page<T>>> => {
    const r = await call<{ data: W[]; has_more: boolean; next_cursor: string | null }>("GET", clinic + path, { query: { patient_id: patientId, limit: "100", starting_after: cursor, ...query }, signal })
    return r.ok ? ok({ items: r.value.data.map(map).filter((x) => x !== null), ...(r.value.has_more && r.value.next_cursor && { next: r.value.next_cursor }) }) : r
  }
  /** Rejected and withdrawn items are not part of the chart. A pending change to a record that is already listed isn't a second one. */
  const state = (w: Reviewed) => {
    if (w.review_status === "pending") return w.id ? null : { id: w.submission_id ?? "", review: "pending" as const, source: "Waiting for the clinic to review" }
    if (w.review_status !== "confirmed" || w.clinical_status === "entered_in_error" || w.verification_status === "entered_in_error" || w.verification_status === "refuted") return null
    return { id: w.id ?? "", ...(w.accepted_by === "automatic" && w.verification_status === "unconfirmed" && { source: "No clinician has reviewed this yet" }) }
  }
  const gone = (w: Reviewed) => w.clinical_status === "inactive" || w.clinical_status === "resolved"

  const directory = async (signal?: AbortSignal) => {
    const [services, clinicians] = await Promise.all([call<{ data: { id: string; name?: string | null; duration_minutes?: number | null; is_active?: boolean }[] }>("GET", `${clinic}/appointments/services`, { signal }), call<{ data: { id: string; display_name?: string | null }[] }>("GET", `${clinic}/appointments/clinicians`, { signal })])
    if (!services.ok) return services
    if (!clinicians.ok) return clinicians
    return ok({ services: services.value.data.filter((s) => s.is_active !== false).map((s) => ({ id: s.id, name: s.name ?? "Visit", minutes: s.duration_minutes ?? 30 })), clinicians: clinicians.value.data.map((c) => ({ id: c.id, name: c.display_name ?? "Clinician" })) })
  }
  /** An appointment's id alone proves nothing. It has to be this patient's before it is moved or cancelled. */
  const own = async (patientId: string, id: string, signal?: AbortSignal) => {
    if (!UUID.test(id)) return missing()
    const r = await call<{ data: WireAppointment }>("GET", `${clinic}/appointments/${id}`, { signal })
    return !r.ok ? r : r.value.data.patient_id === patientId ? ok(r.value.data) : missing()
  }

  const LIST: { [T in RecordType]?: (patientId: string, cursor?: string, signal?: AbortSignal) => Promise<Result<Page<Records[T]>>> } = {
    allergies: (id, cursor, signal) => pages("/allergies", id, cursor, { review_status: "all" }, (w: WireAllergy) => {
      const s = state(w), severity = w.reactions?.map((r) => r.severity).sort((a, b) => ["mild", "moderate", "severe"].indexOf(b ?? "") - ["mild", "moderate", "severe"].indexOf(a ?? ""))[0], reaction = w.reactions?.flatMap((r) => r.manifestation).join(", ")
      // A name typed on the clinic's plain list has no id of its own. Leaving it out would hide an allergy.
      return !s || gone(w) ? null : { ...s, id: s.id || `name:${w.substance.text}`, substance: coded(w.substance.text, w.substance.code), ...(reaction && { reaction }), ...(severity && { severity }) }
    }, signal),
    problems: (id, cursor, signal) => pages("/conditions", id, cursor, { review_status: "all" }, (w: WireCondition) => { const s = state(w); return !s || gone(w) ? null : { ...s, problem: coded(w.title, w.code), ...(w.onset_date && { since: w.onset_date.slice(0, 4) }) } }, signal),
    reportedMedicines: (id, cursor, signal) => pages("/medication-statements", id, cursor, { review_status: "all" }, (w: WireStatement) => { const s = state(w); return !s || ["completed", "stopped", "not_taken", "entered_in_error"].includes(w.status ?? "") ? null : { ...s, medicine: coded(w.medication.text, w.medication.code), ...(w.dosage?.text && { dose: w.dosage.text }), ...(w.dosage?.frequency && { frequency: w.dosage.frequency }), ...(w.status === "on_hold" && { source: "On hold" }) } }, signal),
    // The API says which medicine, dose and how often. It doesn't say who prescribed it, or how many refills are left.
    prescriptions: (id, cursor, signal) => pages("/prescriptions", id, cursor, {}, (w: WirePrescription) => (w.status === "cancelled" ? null : { id: w.id, ...(FILLED[w.status] && { status: FILLED[w.status] }), medicine: { text: w.medication.name }, strength: w.dosage ?? "", directions: w.frequency ?? "Directions not given", ...(w.prescribed_at && { date: w.prescribed_at.slice(0, 10) }) }), signal),
    visits: async (id, cursor, signal) => {
      const names = cursor ? null : await directory(signal), list = names?.ok ? names.value : { services: [], clinicians: [] }
      return pages("/appointments", id, cursor, {}, (w: WireAppointment) => (["cancelled", "no_show"].includes(w.status) || !w.start_at || w.patient_id !== id ? null : { id: w.id, reason: list.services.find((s) => s.id === w.service_id)?.name ?? "Visit", at: clinicTime(w.start_at, w.timezone ?? "UTC"), clinician: list.clinicians.find((c) => c.id === w.clinician_id)?.name }), signal)
    },
    notes: (id, cursor, signal) => pages("/notes", id, cursor, {}, (w: { id: string; title?: string | null; is_signed?: boolean; signed_at?: string | null }) => ({ id: w.id, title: w.title ?? "Note", status: w.is_signed ? "signed" : "draft", ...(w.signed_at && { date: w.signed_at.slice(0, 10) }) }), signal),
  }
  const long = (words: string, most: number, name: string) => (words.length > most ? fail({ kind: "invalid", message: `Shorten ${name} to ${most} characters.` }) : null)
  const SEND: { [T in AddableType]?: (record: NewRecord<T>) => { path: string; body: Json } | { ok: false; error: AdapterError } } = {
    allergies: (a) => {
      const reaction = a.reaction?.trim(), severity = a.severity === "unknown" ? undefined : a.severity, name = a.substance.text.trim(), too = long(name, 200, "the name") ?? long(reaction ?? "", 100, "the reaction")
      if (too) return too
      if (NONE_KNOWN.some((n) => sameName(n, name))) return { path: "/allergies", body: { no_known_allergies: true } }
      const code = codeFor(a.substance, ["rxnorm", "snomed-ct", "local"]), notes = [severity && !reaction && `Severity as reported: ${severity}. The reaction was not given.`, a.severity === "unknown" && "The person is not sure how severe it is."].filter(Boolean).join(" ")
      return { path: "/allergies", body: { substance: { text: name, ...(code && { code }) }, ...(reaction && { reactions: [{ manifestation: [reaction], severity: severity ?? null }] }), ...(notes && { note: notes }) } }
    },
    problems: (p) => {
      const code = codeFor(p.problem, ["icd-10-cm", "icd-10", "snomed-ct", "local"]), day = p.since && /^\d{4}-\d\d-\d\d$/.test(p.since)
      // A year is not a day, and nobody should make one up. It goes as words.
      return long(p.problem.text, 500, "the name") ?? { path: "/conditions", body: { title: p.problem.text, ...(code && { code: code.code, code_system: code.system }), ...(p.since && (day ? { onset_date: p.since } : { notes: `Since ${p.since}, as reported.` })) } }
    },
    reportedMedicines: (m) => { const code = codeFor(m.medicine, ["rxnorm", "local"]); return long(m.medicine.text, 200, "the name") ?? { path: "/medication-statements", body: { medication: { text: m.medicine.text, ...(code && { code }) }, ...((m.dose || m.frequency) && { dosage: { ...(m.dose && { text: m.dose }), ...(m.frequency && { frequency: m.frequency }) } }) } } },
  }
  const patientOk = (id: string) => UUID.test(id)

  return {
    async capabilities(ctx) {
      const [me, links] = await Promise.all([call<{ scopes: string[] }>("GET", "/me", { signal: ctx?.signal }), call<{ data: { clinic_id: string; granted_scopes: string[] }[] }>("GET", "/connections", { signal: ctx?.signal })])
      if (!me.ok) return me
      if (!links.ok) return links
      const granted = links.value.data.find((c) => c.clinic_id === clinicId)?.granted_scopes ?? [], may = (scope: string) => me.value.scopes.includes(scope) && granted.includes(scope), add = <T extends string>(type: T, scope: string) => (may(scope) ? { [type]: "pending_review" } : {})
      return ok<Capabilities>({
        read: { allergies: may("allergies:read"), problems: may("conditions:read"), reportedMedicines: may("medications:read"), prescriptions: may("medications:read"), visits: may("appointments:read"), notes: may("notes:read") },
        add: { ...add("allergies", "allergies:write"), ...add("problems", "conditions:write"), ...add("reportedMedicines", "medications:write") },
        withdraw: false, vitals: false, acknowledge: false, consent: false, goalsAndTasks: false, booking: ["appointments:read", "appointments:write", "appointments.availability:read"].every(may), notes: false,
        // The clinic can see what your key read. It can't see which of your people was looking, so keep that yourself.
        readAudit: "backend",
      })
    },
    async patient(id, ctx) {
      if (!patientOk(id)) return missing()
      const r = await call<{ data: { id: string; first_name: string; last_name: string; gender?: string | null; date_of_birth?: string | null; mrn?: string | null } }>("GET", `${clinic}/patients/${id}`, { signal: ctx?.signal })
      if (!r.ok) return r
      const p = r.value.data
      return ok({ name: `${p.first_name} ${p.last_name}`.trim(), ...(p.gender && { sex: p.gender[0].toUpperCase() + p.gender.slice(1) }), ...(p.date_of_birth && { birthDate: p.date_of_birth }), ...(p.mrn && { recordNumber: p.mrn }) })
    },
    async list<T extends RecordType>(id: string, type: T, page?: { cursor?: string }, ctx?: { signal?: AbortSignal }): Promise<Result<Page<Records[T]>>> {
      const read = Object.hasOwn(LIST, type) ? LIST[type] : undefined
      return !read ? fail({ kind: "unsupported" }) : !patientOk(id) ? missing() : read(id, page?.cursor, ctx?.signal)
    },
    async add(id, type, record, { idempotencyKey }, ctx) {
      const make = Object.hasOwn(SEND, type) ? SEND[type] : undefined
      if (!make) return fail({ kind: "unsupported" })
      if (!patientOk(id)) return missing()
      const send = make(record as never)
      if ("ok" in send) return send
      const r = await call<{ data?: Json } & Json>("POST", clinic + send.path, { body: { patient_id: id, ...send.body }, key: idempotencyKey, signal: ctx?.signal })
      if (!r.ok) return r
      const answer = (r.value.data ?? r.value) as { submission_id: string; review_status: string; result_record_id?: string | null }, done = answer.review_status === "confirmed"
      return ok({ outcome: done ? "applied" : "pending_review", record: { ...record, id: done ? (answer.result_record_id ?? answer.submission_id) : answer.submission_id, ...(!done && { review: "pending" }) } as never })
    },
    // The API has no way to take back what was sent. The clinic can decline it.
    withdraw: async () => fail({ kind: "unsupported" }),
    services: (ctx) => directory(ctx?.signal),
    async slots(id, { serviceId, clinicianId, from }, ctx) {
      if (!patientOk(id) || !UUID.test(serviceId) || (clinicianId && !UUID.test(clinicianId))) return missing()
      const start = from ?? (new Date().toISOString().slice(0, 10) as PlainDate), [r, names] = await Promise.all([call<{ data: { clinician_id?: string | null; date?: string | null; time?: string | null }[]; timezone?: string }>("GET", `${clinic}/appointments/availability`, { query: { service_id: serviceId, from: start, to: addDays(start, 41), clinician_id: clinicianId ?? undefined }, signal: ctx?.signal }), directory(ctx?.signal)])
      if (!r.ok) return r
      const zone = r.value.timezone, seen = new Set<string>()
      if (!zone) return fail({ kind: "unreachable" })
      return ok(r.value.data.flatMap((s) => {
        const at = s.date && s.time ? `${s.date}T${s.time.slice(0, 5)}` : null, instant = at && clinicInstant(at, zone)
        // One entry for each time. With no clinician chosen, the first free one is offered.
        if (!at || !instant || seen.has(at)) return []
        seen.add(at); const clinician = names.ok ? names.value.clinicians.find((c) => c.id === s.clinician_id) : undefined
        return [{ id: `${s.clinician_id ?? ""}|${instant}`, start: at, ...(clinician && { clinician }) }]
      }))
    },
    async book(id, { serviceId, slotId, replaces }, { idempotencyKey }, ctx) {
      const [clinician, instant] = slotId.split("|"), body = { start_at: instant, ...(clinician && { clinician_id: clinician }) }, quiet = replaces ? { email_notifications: false, sms_notifications: false, voice_notifications: false } : { notify_patient: false }
      if (!patientOk(id) || !UUID.test(serviceId)) return missing()
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(instant ?? "") || (clinician && !UUID.test(clinician))) return fail({ kind: "invalid", message: "Pick a time." })
      if (replaces) {
        const old = await own(id, replaces, ctx?.signal)
        if (!old.ok) return old
        if (old.value.service_id !== serviceId) return fail({ kind: "invalid", message: "To change the kind of visit, cancel this one and book another." })
      }
      const r = await call<{ data: { id: string } }>(replaces ? "PATCH" : "POST", `${clinic}/appointments${replaces ? `/${replaces}` : ""}`, { body: { ...(!replaces && { patient_id: id, service_id: serviceId }), ...body, ...(!notifyPatient && quiet) }, key: idempotencyKey, signal: ctx?.signal })
      return r.ok ? ok({ id: r.value.data.id, outcome: "applied" }) : r
    },
    async cancelVisit(id, visitId, ctx) {
      const mine = await own(id, visitId, ctx?.signal)
      if (!mine.ok) return mine
      const r = await call("POST", `${clinic}/appointments/${visitId}/cancel`, { body: notifyPatient ? {} : { notify_patient: false }, key: `cancel-${visitId}`, signal: ctx?.signal })
      return r.ok ? ok(null) : r
    },
  }
}
