import "server-only"

import { addressOf, nameOf, PARENTS, PAYERS } from "./insurance"
import { get } from "./chart"
import type { Coverage, InsuranceProfile, InsuredPatient } from "@/components/opensal/shared/insurance/coverage"
import { checkEnrollment, type Enrollment } from "@/components/opensal/shared/insurance/enrollment"
import type { ProviderProfile } from "@/components/opensal/shared/insurance/provider"
import { SAMPLE_ENROLLMENTS, SAMPLE_INSURANCE, SAMPLE_PROVIDER } from "@/components/opensal/shared/insurance/sample"
import { isoOf, isoToday } from "@/lib/day"
import { claims } from "../connections"
import type { ProfileSource } from "../profiles"
import type { EnrollingInsurer } from "@/components/opensal/clinical/provider-enrollment"

type State = { insurance: Record<string, InsuranceProfile>; providers: ProviderProfile[]; enrollments: Enrollment[] }
const INSURERS: EnrollingInsurer[] = [{ name: "Sample Health", payer: "SAMPLE1", files: ["payments"], dates: true, takes: "1 to 2 days" }, { name: "Medicare", payer: "DEMOMC", files: ["eligibility", "professional", "status", "payments"], needsPtan: true, medicare: true, movesAll: true, takes: "up to 30 days" }, { name: "Demo Mutual", payer: "DEMO02", files: ["payments"], takes: "1 to 2 weeks" }, { name: "Example State Medicaid", payer: "DEMOMD", files: ["professional", "payments"], takes: "up to 30 days" }]
const clinic: ProviderProfile = { ...structuredClone(SAMPLE_PROVIDER), id: "ec", kind: "group", name: "Example Clinic", trade: "Example Clinic", person: undefined, born: undefined, sex: undefined, credentials: undefined, otherNames: undefined, languages: undefined, group: undefined, caqh: undefined, licenses: [], past: [], hospitals: [], specialties: [{ code: "261QP2300X", name: "Primary care clinic", main: true }], official: { name: "Dana Test", role: "Owner" }, members: [{ id: "dt", name: "Dana Test", npi: "1234567893", role: "Internist" }, { id: "ds", name: "Sam Sample", npi: "1987654328", role: "Internist" }] }
const place = globalThis as typeof globalThis & { sampleProfiles?: State }, state = () => (place.sampleProfiles ??= { insurance: {}, providers: [structuredClone(SAMPLE_PROVIDER), clinic], enrollments: structuredClone(SAMPLE_ENROLLMENTS) })
const four = (p: ProviderProfile): ProviderProfile => ({ ...structuredClone(p), tax: { id: p.tax.id.slice(-4), kind: p.tax.kind, hidden: true } })
const fourOf = (e: Enrollment): Enrollment => (e.kind === "files" && e.bundle?.by === "tax" ? { ...e, bundle: { by: "tax", id: e.bundle.id.slice(-4) } } : e)
/** The first time, a profile is made from what the chart already knows. */
function profileOf(patient: string): InsuranceProfile {
  const s = state(); if (Object.hasOwn(s.insurance, patient)) return s.insurance[patient]
  const c = get(patient), who: InsuredPatient = { id: patient, name: nameOf(c.name), born: isoOf(c.born) ?? "", sex: c.sex.startsWith("M") ? "M" : "F", address: addressOf(c.address), phone: c.phone.split(",")[0] }, parent = PARENTS[patient], medicare = c.coverage.plan.startsWith("Medicare"), payer = PAYERS[c.coverage.plan], [base] = SAMPLE_INSURANCE.coverages, signed = { on: "2026-01-12", by: parent ? `${parent.name.first} ${parent.name.last}` : c.name }
  const first: Coverage | null = payer ? { ...structuredClone(base), id: "c1", order: 1, kind: medicare ? "Medicare" : "Group health plan", type: medicare ? "Medicare Part B" : c.coverage.plan.endsWith("HMO") ? "HMO" : "PPO", insurer: medicare ? "Medicare" : c.coverage.plan.replace(/ (PPO|HMO)$/, ""), payer, plan: c.coverage.plan, member: c.coverage.member, group: medicare ? undefined : c.coverage.group, groupName: medicare ? undefined : "Example Works", holder: parent ? { relation: "Child", ...parent, address: who.address, phone: who.phone, employer: "Example Works" } : { relation: "Self", name: who.name, born: who.born, sex: who.sex, address: who.address, phone: who.phone }, permissions: { assign: signed, release: signed, costs: signed }, approvals: patient === "rowan" ? structuredClone(base.approvals) : [], benefits: { ...structuredClone(base.benefits!), on: isoToday(), costs: base.benefits!.costs.map((x) => (x.care === "Office visit" ? { ...x, in: medicare ? "20% after the deductible" : `${c.coverage.copay} copay` } : { ...x })), others: undefined } } : null
  return (s.insurance[patient] = { patient: who, coverages: first ? [first] : [] })
}
export const profiles: ProfileSource = {
  async insuranceOf(_who, patient) { try { return structuredClone(profileOf(patient)) } catch { return null } },
  async saveInsurance(_who, patient, next) {
    const old = profileOf(patient), first = [...next.coverages].sort((a, b) => a.order - b.order)[0]
    // Who it is about, and what the insurer said, stay the way the server has them.
    state().insurance[patient] = { ...next, patient: old.patient, coverages: next.coverages.map(({ benefits: _, ...c }) => { const was = old.coverages.find((x) => x.id === c.id), same = was && was.member === c.member && was.payer === c.payer; return { ...c, ...(same && was.benefits && { benefits: was.benefits }) } }) }
    if (first) { const c = get(patient).coverage; c.plan = first.plan || first.insurer; c.member = first.member; c.group = first.group ?? "" }
  },
  async askCoverage(_who, patient, id) { const p = profileOf(patient), c = p.coverages.find((x) => x.id === id); if (!c) throw new Error("No such plan"); c.benefits = await claims().benefits(c, p.patient, "1234567893") },
  async providers() { return state().providers.map(four) },
  async saveProvider(_who, next) { const s = state(), old = s.providers.find((p) => p.id === next.id); if (!old) throw new Error("No such profile"); s.providers = s.providers.map((p) => (p.id === next.id ? { ...next, tax: next.tax.hidden ? { ...old.tax, kind: next.tax.kind } : { id: next.tax.id, kind: next.tax.kind } } : p)) },
  async enrolling() { const s = state(); return { enrollments: structuredClone(s.enrollments).map(fourOf), insurers: INSURERS, email: "bo.trial@example.com", providers: [...s.providers].sort((a, b) => a.kind.localeCompare(b.kind)).map((p) => ({ id: p.id, name: p.name, npi: p.npi, tax: p.tax.id.slice(-4), person: p.kind === "person", contact: { name: p.contact.name, email: p.contact.email, phone: p.contact.phone, address: p.contact.address }, ptan: p.joined.find((j) => j.insurer === "Medicare")?.number })) } },
  async saveEnrollment(_who, e) { put({ ...e, state: "draft", tasks: [], papers: [], steps: [{ state: "draft", on: e.made }] }) },
  async sendEnrollment(who, e) {
    const s = state(), p = s.providers.find((x) => x.id === e.provider.id), i = INSURERS.find((x) => x.payer === e.insurer.payer), today = isoToday(); if (!p || !i || (e.kind === "files" && e.files.some((f) => !i.files.includes(f)))) throw new Error("Bad request")
    const out = { ...e, provider: { id: p.id, name: p.name, npi: p.npi, tax: p.tax.id.slice(-4) }, insurer: { name: i.name, payer: i.payer }, state: "sent" as const, sent: today, tasks: [], papers: [], steps: [{ state: "sent" as const, on: today, by: who.name }], ...(e.kind === "network" && { signed: { by: who.name, on: today } }) } as Enrollment
    if (checkEnrollment(out, { today, needsPtan: i.needsPtan }).length) throw new Error("Something is missing")
    // With a real clearinghouse this would say "sent" while nothing went out, so it stops here until you add yours: stediEnrollments makes what it takes, with the whole tax ID that only the server has.
    if (!claims().test) throw new Error("Enrollments are not connected yet")
    put(out)
  },
  async finishStep(_who, id, task, answers) { const e = state().enrollments.find((x) => x.id === id), t = e?.tasks.find((x) => x.id === task); if (!e || !t || t.whose !== "you" || t.fields.some((f) => !(f.key in answers))) throw new Error("No such step"); const today = isoToday(); t.done = true; t.doneOn = today; for (const a of Object.values(answers)) if (a instanceof File) e.papers.push({ id: `${id}${e.papers.length}`, name: a.name.slice(0, 120), on: today }); if (!e.tasks.some((x) => x.whose === "you" && !x.done)) { e.state = "working"; delete e.why; e.steps.push({ state: "working", on: today }) } },
  async deleteEnrollment(_who, id) { const s = state(), e = s.enrollments.find((x) => x.id === id); if (e?.state !== "draft") throw new Error("Only a draft can be deleted"); s.enrollments = s.enrollments.filter((x) => x.id !== id) },
}
/** One that went out can't be changed any more, only the drafts. */
function put(e: Enrollment) { const s = state(), old = s.enrollments.find((x) => x.id === e.id); if (old && old.state !== "draft") throw new Error("It went out already"); s.enrollments = old ? s.enrollments.map((x) => (x.id === e.id ? e : x)) : [e, ...s.enrollments] }
