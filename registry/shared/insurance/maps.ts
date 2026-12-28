// From insurance profiles to a claim, to FHIR, and in from any record of your own.
import { emptyClaim, read, write, type Address, type Claim, type PersonName, type Relation } from "../claims/claim"
import { emptyCoverage, inOrder, PLAN_TYPES, type Coverage, type InsuranceProfile, type InsuredPatient, type PlanType } from "./coverage"
import type { ProviderProfile } from "./provider"

/** The parts of a claim that the profiles know. Add the visit: diagnoses, services and dates. */
export function startClaim(profile: InsuranceProfile, provider: ProviderProfile, about: { account: string; coverage?: string; place?: string }): Claim {
  const all = inOrder(profile.coverages), c = all.find((x) => x.id === about.coverage) ?? all[0], p = profile.patient; if (!c) throw new Error("There is no plan"); const b = provider.billing, place = provider.places.find((x) => x.id === about.place) ?? provider.places.find((x) => x.main) ?? provider.places[0], other = all.find((x) => x.order > c.order), [last = "", ...first] = provider.person ? [provider.person.last, provider.person.first] : provider.name.split(" ").reverse(), h = c.holder
  return {
    ...emptyClaim(), plan: { kind: c.kind, name: c.plan ? `${c.insurer} ${c.plan}` : c.insurer, ...(c.payer && { payer: c.payer }), ...(c.group && { group: c.group }), ...(c.claims && { address: `${c.claims.address.street}, ${c.claims.address.city}, ${c.claims.address.state} ${c.claims.address.zip}` }) }, member: c.member,
    patient: { name: p.name, born: p.born, sex: p.sex, address: p.address, ...(p.phone && { phone: p.phone }), account: about.account }, insured: { relation: h.relation, name: h.name, born: h.born, sex: h.sex, address: h.address, ...(h.phone && { phone: h.phone }) },
    ...(other && { other: { name: other.holder.name, policy: other.group || other.member, plan: other.plan ? `${other.insurer} ${other.plan}` : other.insurer } }), signed: { patient: c.permissions.release ? "Signature on file" : "", ...(c.permissions.release && { patientOn: c.permissions.release.on }), insured: c.permissions.assign ? "Signature on file" : "" },
    tax: { id: provider.tax.id, kind: provider.tax.kind }, acceptsAssignment: b.accepts ?? true, clinician: { last, first: first.reverse().join(" ") }, ...(place && { place: { name: place.name, address: place.address, ...(place.npi && { npi: place.npi }) } }), billing: { name: b.name, address: b.address, npi: b.npi, ...(b.phone && { phone: b.phone }) },
  }
}
/** Fills a plan from your own record. On the left our field, such as "holder.name.last", on the right your path or a function. What is missing stays empty. */
export function fillCoverage<Record_>(record: Record_, patient: InsuredPatient, fields: Record<string, string | ((record: Record_) => unknown)>): Coverage {
  const out = emptyCoverage("new", 1, patient); for (const [field, get] of Object.entries(fields)) { const v = typeof get === "function" ? get(record) : read(record, get); if (v !== undefined && v !== null) write(out as unknown as Record<string, unknown>, field, v) } return out
}

// ------------------------------------------------------------ FHIR R4 Coverage
type Ref = { reference?: string; display?: string }; type Coded = { coding?: { system?: string; code?: string }[]; text?: string }
type FhirPerson = { resourceType: "RelatedPerson"; id: string; patient: Ref; name: { family: string; given: string[] }[]; birthDate?: string; gender?: string; address?: { line: string[]; city: string; state: string; postalCode: string }[]; telecom?: { system: "phone"; value: string }[] }
export type FhirCoverage = { resourceType: "Coverage"; id: string; status: "active" | "cancelled" | "draft"; contained?: FhirPerson[]; type?: Coded; subscriber?: Ref; subscriberId?: string; beneficiary: Ref; relationship?: Coded; period?: { start?: string; end?: string }; payor: (Ref & { identifier?: { value?: string } })[]; class?: { type: Coded; value: string; name?: string }[]; order?: number; network?: string }
const REL: Record<Relation, string> = { Self: "self", Spouse: "spouse", Child: "child", Other: "other" }, CLASS = "http://terminology.hl7.org/CodeSystem/coverage-class", RX = { bin: "rxbin", pcn: "rxpcn", group: "rxgroup", id: "rxid" } as const
/** One plan as a FHIR R4 Coverage. Approvals, answers of the insurer and permissions are other resources, so they are not in it. */
export const fhirCoverage = {
  to(c: Coverage, patient: InsuredPatient): FhirCoverage {
    const h = c.holder, self = h.relation === "Self", part = (code: string, value?: string, name?: string) => (value ? [{ type: { coding: [{ system: CLASS, code }] }, value, ...(name && { name }) }] : [])
    return {
      resourceType: "Coverage", id: c.id, status: "active", ...(!self && { contained: [{ resourceType: "RelatedPerson" as const, id: "holder", patient: { reference: `Patient/${patient.id}` }, name: [{ family: h.name.last, given: [h.name.first, ...(h.name.middle ? [h.name.middle] : [])] }], ...(h.born && { birthDate: h.born }), ...(h.sex && { gender: h.sex === "F" ? "female" : "male" }), address: [{ line: [h.address.street], city: h.address.city, state: h.address.state, postalCode: h.address.zip }], ...(h.phone && { telecom: [{ system: "phone" as const, value: h.phone }] }) }] }),
      type: { text: c.type, coding: [{ system: "https://opensal.dev/fhir/claim-form-box-1", code: c.kind }] }, subscriber: { reference: self ? `Patient/${patient.id}` : "#holder" }, subscriberId: c.member, beneficiary: { reference: `Patient/${patient.id}` }, relationship: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/subscriber-relationship", code: REL[h.relation] }] },
      period: { ...(c.from && { start: c.from }), ...(c.to && { end: c.to }) }, payor: [{ display: c.insurer, ...(c.payer && { identifier: { value: c.payer } }) }], class: [...part("plan", c.plan), ...part("group", c.group, c.groupName), ...(Object.keys(RX) as (keyof typeof RX)[]).flatMap((k) => part(RX[k], c.rx?.[k]))], order: c.order, ...(c.network && { network: c.network }),
    }
  },
  from(f: FhirCoverage, patient: InsuredPatient): Coverage {
    const c = emptyCoverage(f.id, f.order ?? 1, patient), part = (code: string) => f.class?.find((x) => x.type.coding?.some((y) => y.code === code)), rel = (Object.keys(REL) as Relation[]).find((r) => REL[r] === f.relationship?.coding?.[0]?.code) ?? "Other", who = f.contained?.find((x) => `#${x.id}` === f.subscriber?.reference), kind = f.type?.coding?.find((x) => x.system?.startsWith("https://opensal.dev/"))?.code
    const address = (a?: NonNullable<FhirPerson["address"]>[number]): Address => ({ street: a?.line?.[0] ?? "", city: a?.city ?? "", state: a?.state ?? "", zip: a?.postalCode ?? "" }), name = (n?: FhirPerson["name"][number]): PersonName => ({ last: n?.family ?? "", first: n?.given?.[0] ?? "", ...(n?.given?.[1] && { middle: n.given[1] }) }), rx = Object.fromEntries((Object.keys(RX) as (keyof typeof RX)[]).flatMap((k) => { const v = part(RX[k])?.value; return v ? [[k, v]] : [] }))
    return {
      ...c, ...(kind && { kind: kind as Coverage["kind"] }), type: PLAN_TYPES.find((t) => t === f.type?.text) ?? ("Other" as PlanType), insurer: f.payor[0]?.display ?? "", ...(f.payor[0]?.identifier?.value && { payer: f.payor[0].identifier.value }), plan: part("plan")?.value ?? "", member: f.subscriberId ?? "", ...(part("group") && { group: part("group")!.value, ...(part("group")!.name && { groupName: part("group")!.name }) }), from: f.period?.start ?? "", ...(f.period?.end && { to: f.period.end }), ...((f.network === "in" || f.network === "out") && { network: f.network }),
      ...(Object.keys(rx).length && { rx }), holder: rel === "Self" ? c.holder : { relation: rel, name: name(who?.name[0]), born: who?.birthDate ?? "", sex: who?.gender === "female" ? "F" : who?.gender === "male" ? "M" : "", address: address(who?.address?.[0]), ...(who?.telecom?.[0] && { phone: who.telecom[0].value }) },
    }
  },
}
