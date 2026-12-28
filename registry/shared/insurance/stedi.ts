// Coverage checks and enrollments the way Stedi takes and gives them. Call Stedi on your server: these only change the shape.
import type { Address, PersonName } from "../claims/claim"
import { type Benefits, type Coverage, type InsuredPatient, type Network, type PlanAmount } from "./coverage"
import { FILE_IDS, type EnrollmentPaper, type EnrollmentState, type EnrollmentTask, type FileEnrollment, type FileKind } from "./enrollment"
import type { ProviderProfile } from "./provider"

const digits = (s = "") => s.replace(/\D/g, ""), person = (n: PersonName) => ({ person: { firstName: n.first, lastName: n.last, ...(n.middle && { middleName: n.middle }) } }), sex = (s: string) => (s === "F" ? { gender: "FEMALE" as const } : s === "M" ? { gender: "MALE" as const } : {})
const cents = (s?: string) => Math.round(Number(s ?? 0) * 100), usd = (s?: string) => { const n = Number(s ?? 0); return `$${Number.isInteger(n) ? n : n.toFixed(2)}` }
/**
 * A question for createEligibilityCheck. Somebody who has their own member number is asked about as the subscriber, even on a plan another person holds.
 * `services` are service type codes; 30 is the plan as a whole. Leave out `day` for today.
 */
export function stediCoverageCheck(c: Coverage, patient: InsuredPatient, asks: { npi: string; services?: string[]; day?: string }) {
  if (!c.payer) throw new Error("The insurer has no number for electronic files"); const h = c.holder, own = h.relation === "Self" || (!!h.member && h.member !== c.member), who = own ? patient : h
  return {
    payerId: c.payer, provider: { npi: asks.npi }, externalPatientId: patient.id,
    subscriber: { memberId: c.member.replace(/[\s-]/g, ""), name: person(who.name), dateOfBirth: who.born, ...sex(who.sex) },
    ...(!own && { dependent: { name: { person: { firstName: patient.name.first, lastName: patient.name.last, ...(patient.name.middle && { middleName: patient.name.middle }) } }, dateOfBirth: patient.born, ...sex(patient.sex), relationToSubscriber: h.relation === "Spouse" ? ("SPOUSE" as const) : h.relation === "Child" ? ("CHILD" as const) : ("OTHER_ADULT" as const) } }),
    encounter: { services: (asks.services ?? ["30"]).map((value) => ({ value, system: "STC" as const })), ...(asks.day && { dates: { service: { start: asks.day } } }) },
  }
}
type Named = { person?: { firstName?: string; lastName?: string }; organization?: string }
type Entry = { coverageLevel?: string; network?: { indicator?: string }; priorAuthIndicator?: string; service?: { value?: string; definition?: string; system?: string }; messages?: string[]; timePeriod?: string; amount?: string; percent?: string; status?: string; planCoverageDescription?: string; quantity?: { value?: string; qualifier?: string }; relatedEntities?: { type?: string; name?: Named; contacts?: { phoneNumbers?: string[] }[] }[] }
type Bag = Partial<Record<"statuses" | "coInsurance" | "coPayment" | "deductible" | "outOfPocket" | "limitations" | "primaryCareProvider" | "otherOrAdditionalPayer" | "contactFollowingEntityForInformation" | "benefitDescription" | "cannotProcess", Entry[]>>
/** The parts of Stedi's answer that are read here. The whole answer fits. */
export type StediAnswer = { id?: string; plans?: { name?: string; benefits?: Bag }[]; errors?: { description?: string; followupAction?: string; possibleResolutions?: string }[] }
/** Reads the answer. What the insurer said about one kind of care stays with that kind, and nothing is added up or guessed. */
export function benefitsFromStedi(a: StediAnswer, asked: { on: string; at?: string }): Benefits {
  const all = (k: keyof Bag) => (a.plans ?? []).flatMap((p) => p.benefits?.[k] ?? []), states = all("statuses"), whole = (e: Entry) => !e.service?.value || e.service.value === "30", nets = (e: Entry): Network[] => (e.network?.indicator === "OUT_OF_NETWORK" ? ["out"] : e.network?.indicator === "IN_AND_OUT_OF_NETWORK" ? ["in", "out"] : ["in"])
  const name = (n?: Named) => n?.organization ?? [n?.person?.firstName, n?.person?.lastName].filter(Boolean).join(" ")
  const amounts = (k: "deductible" | "outOfPocket") => {
    const out: PlanAmount[] = []
    for (const e of all(k)) if (whole(e) && e.amount !== undefined && (e.coverageLevel === "INDIVIDUAL" || e.coverageLevel === "FAMILY")) for (const network of nets(e)) {
      const scope = e.coverageLevel === "FAMILY" ? "family" : "person", old = out.find((x) => x.scope === scope && x.network === network), left = e.timePeriod === "REMAINING"
      if (!left && e.timePeriod && !["CALENDAR_YEAR", "SERVICE_YEAR", "CONTRACT", "N24_HOURS"].includes(e.timePeriod)) continue
      if (old) { if (left) old.left ??= cents(e.amount); else if (old.total < 0) old.total = cents(e.amount) } else out.push({ scope, network, total: left ? -1 : cents(e.amount), ...(left && { left: cents(e.amount) }) })
    }
    // A rest without the whole amount says nothing on its own.
    return out.filter((x) => x.total >= 0)
  }
  const costs: Benefits["costs"] = []
  for (const k of ["coPayment", "coInsurance"] as const) for (const e of all(k)) {
    const care = e.service?.definition ?? (whole(e) ? "Care in general" : e.service!.value!), share = Number(e.percent ?? 0), words = k === "coPayment" ? (e.amount === undefined ? "" : `${usd(e.amount)} copay`) : e.percent === undefined ? "" : `${Math.round((share <= 1 ? share * 100 : share) * 100) / 100}%`; if (!words) continue
    let row = costs.find((c) => c.care === care); if (!row) costs.push((row = { care }))
    for (const n of nets(e)) if (!row[n]?.split(", then ").includes(words)) row[n] = row[n] ? `${row[n]}, then ${words}` : words
    if (e.priorAuthIndicator === "REQUIRED") row.approval = "needed"; else if (e.priorAuthIndicator === "NOT_REQUIRED") row.approval ??= "not needed"
    if (e.messages?.length) row.note = [...new Set([...(row.note ? [row.note] : []), ...e.messages])].join(" ")
  }
  const limits: Benefits["limits"] = []
  for (const e of all("limitations")) if (e.quantity?.value && e.service?.definition) { const n = Number(e.quantity.value), unit = (e.quantity.qualifier ?? "").toLowerCase().replace(/_/g, " ") || "times"; const old = limits.find((l) => l.care === e.service!.definition); if (e.timePeriod === "REMAINING") { if (old) old.used = Math.max(0, old.total - n) } else if (!old) limits.push({ care: e.service.definition, total: n, unit: `${unit}${e.timePeriod === "CALENDAR_YEAR" || e.timePeriod === "SERVICE_YEAR" ? " a year" : ""}` }) }
  const people = (k: keyof Bag) => all(k).flatMap((e) => (e.relatedEntities ?? []).map((r) => ({ e, r, name: name(r.name) }))).filter((x) => x.name), error = a.errors?.[0], cannot = all("cannotProcess")[0]
  const plan = states.filter(whole), use = plan.length ? plan : states, state: Benefits["state"] = error || !use.length ? "no answer" : use.some((s) => s.status?.startsWith("ACTIVE")) ? "active" : "inactive"
  const partners = people("contactFollowingEntityForInformation").map((x) => ({ care: x.e.service?.definition ?? "Part of the plan", name: x.name, ...(x.r.contacts?.[0]?.phoneNumbers?.[0] && { phone: x.r.contacts[0].phoneNumbers[0] }) })), others = [...new Set(people("otherOrAdditionalPayer").map((x) => x.name))], doctor = people("primaryCareProvider")[0]?.name, messages = [...new Set([...states, ...all("benefitDescription")].flatMap((e) => e.messages ?? []))]
  return { ...asked, state, deductible: amounts("deductible"), most: amounts("outOfPocket"), costs, limits, ...(doctor && { doctor }), ...(others.length && { others }), ...(partners.length && { partners }), ...(messages.length && { messages }), ...(state === "no answer" && { why: error?.possibleResolutions ?? error?.description ?? cannot?.messages?.[0] ?? "The insurer didn’t say if the plan is active." }), ...(a.id && { reference: a.id }) }
}

// ------------------------------------------------------------ enrollments
const FILE = { eligibility: "eligibilityCheck", status: "claimStatus", professional: "professionalClaimSubmission", institutional: "institutionalClaimSubmission", dental: "dentalClaimSubmission", payments: "claimPayment", asked: "solicitedClaimAttachment", unasked: "unsolicitedClaimAttachment" } as const satisfies Record<FileKind, string>
const STATE: Record<string, EnrollmentState> = { DRAFT: "draft", SUBMITTED: "sent", STEDI_ACTION_REQUIRED: "sent", PROVISIONING: "working", PROVIDER_ACTION_REQUIRED: "yours", LIVE: "live", REJECTED: "refused", CANCELED: "stopped" }
const contactOf = (c: { name: string; company?: boolean; email: string; phone: string; address: Address }) => { const parts = c.name.trim().split(/\s+/), last = parts.pop() ?? ""; return { ...(c.company || !parts.length ? { organizationName: c.name.trim() } : { firstName: parts.join(" "), lastName: last }), email: c.email, phone: digits(c.phone), streetAddress1: c.address.street, city: c.address.city, state: c.address.state, zipCode: c.address.zip } }
/** For Create Provider. Stedi keeps one record for each pair of NPI and tax ID, and a clinic has to use its EIN. */
export function stediProvider(p: ProviderProfile) {
  if (p.kind === "group" && p.tax.kind === "SSN") throw new Error("A clinic needs an EIN"); if (digits(p.tax.id).length !== 9) throw new Error("A tax ID has 9 digits")
  return { name: p.name, npi: p.npi, taxId: digits(p.tax.id), taxIdType: p.tax.kind, contacts: [contactOf(p.contact)] }
}
/** For Create Enrollment, one for each file, because Stedi follows each on its own. They start as drafts: only `send` hands them in. */
export function stediEnrollments(e: FileEnrollment, { providerId, send = false }: { providerId: string; send?: boolean }) {
  if (e.bundle?.by === "tax" && digits(e.bundle.id).length !== 9) throw new Error("Fill in the whole tax ID first")
  return e.files.map((f) => ({
    provider: { id: providerId }, payer: { idOrAlias: e.insurer.payer }, transactions: { [FILE[f]]: { enroll: true } }, primaryContact: contactOf(e.contact), userEmail: e.email, status: send ? ("STEDI_ACTION_REQUIRED" as const) : ("DRAFT" as const),
    ...(e.ptan && { providerTransactionAccessNumber: e.ptan }), ...(e.from && { requestedEffectiveDate: digits(e.from) }), ...(f === "payments" && e.bundle && { aggregationPreference: e.bundle.by === "npi" ? { npi: digits(e.bundle.id) } : { taxId: digits(e.bundle.id) } }),
  }))
}
type StediContact = { organizationName?: string; firstName?: string; lastName?: string; email?: string; phone?: string; streetAddress1?: string; streetAddress2?: string; city?: string; state?: string; zipCode?: string }
export type StediEnrollment = {
  id: string; status?: string; provider: { id: string; name: string; npi: string; taxId: string }; payer: { name?: string; stediPayerId: string }; transactions: Record<string, { enroll?: boolean } | undefined>; primaryContact?: StediContact; userEmail?: string; reason?: string; providerTransactionAccessNumber?: string; requestedEffectiveDate?: string
  aggregationPreference?: { npi?: string; taxId?: string }; createdAt: string; submittedAt?: string; lastEraReceivedAt?: string; history?: { newStatus: string; changedAt: string; changedBy?: string }[]; documents?: { id: string; name: string; createdAt: string; status?: string }[]
  tasks?: { id: string; rank?: number; isComplete: boolean; completedAt?: string; responsibleParty: string; definition: { manualTask?: { instructions: string; links?: { label: string; url: string }[]; fields: { key: string; label: string; description?: string; fieldType: string }[] } } }[]
}
/** Reads an enrollment from Stedi, with what is still to do. A tax ID keeps only its last four digits. */
export function enrollmentFromStedi(s: StediEnrollment): FileEnrollment {
  const day = (t?: string) => t?.slice(0, 10) ?? "", c = s.primaryContact ?? {}, state = STATE[s.status ?? "DRAFT"] ?? "working", b = s.aggregationPreference, d = s.requestedEffectiveDate
  const tasks = [...(s.tasks ?? [])].sort((x, y) => (x.rank ?? 1e9) - (y.rank ?? 1e9)).map((t): EnrollmentTask => { const m = t.definition.manualTask; return { id: t.id, what: m?.instructions.trim() || "Open this step at Stedi to read what it asks.", whose: t.responsibleParty === "PROVIDER" ? "you" : "them", ...(t.isComplete && { done: true, ...(t.completedAt && { doneOn: day(t.completedAt) }) }), ...(m?.links?.length && { links: m.links.filter((l) => /^https:\/\//i.test(l.url)).map((l) => ({ name: l.label, href: l.url })) }), fields: (m?.fields ?? []).map((f) => ({ key: f.key, name: f.label, ...(f.description && { about: f.description }), kind: f.fieldType === "DOCUMENT" ? ("paper" as const) : ("text" as const), ...(/^BANK_/.test(f.key) && { secret: true }) })) } })
  return {
    id: s.id, kind: "files", files: FILE_IDS.filter((f) => s.transactions[FILE[f]]?.enroll), provider: { id: s.provider.id, name: s.provider.name, npi: s.provider.npi, tax: s.provider.taxId.slice(-4) }, insurer: { name: s.payer.name ?? s.payer.stediPayerId, payer: s.payer.stediPayerId }, state,
    contact: { name: c.organizationName || [c.firstName, c.lastName].filter(Boolean).join(" "), ...(c.organizationName && { company: true }), email: c.email ?? "", phone: c.phone ?? "", address: { street: [c.streetAddress1, c.streetAddress2].filter(Boolean).join(", "), city: c.city ?? "", state: c.state ?? "", zip: c.zipCode ?? "" } }, email: s.userEmail ?? "",
    ...(s.providerTransactionAccessNumber && { ptan: s.providerTransactionAccessNumber }), ...(d && { from: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}` }), made: day(s.createdAt), ...(s.submittedAt && { sent: day(s.submittedAt) }), ...(s.reason && { why: s.reason }), ...(s.lastEraReceivedAt && { last: day(s.lastEraReceivedAt) }), ...(b?.npi ? { bundle: { by: "npi" as const, id: b.npi } } : b?.taxId ? { bundle: { by: "tax" as const, id: b.taxId } } : {}),
    tasks, papers: (s.documents ?? []).filter((x) => x.status !== "DELETED" && x.status !== "FAILED").map((x): EnrollmentPaper => ({ id: x.id, name: x.name, on: day(x.createdAt) })), steps: (s.history ?? []).map((h) => ({ state: STATE[h.newStatus] ?? "working", on: day(h.changedAt) })),
  }
}
