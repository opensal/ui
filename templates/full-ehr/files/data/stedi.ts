import "server-only"

import { Stedi, StediServiceException, type CreateProfessionalClaimSubmissionInput, type EligibilityCheckPlan } from "@stedi/sdk"
import type { Claim } from "@/components/opensal/shared/claims/claim"
import { stediClaim } from "@/components/opensal/shared/claims/stedi"
import type { Claims } from "./claims"
import { benefitsFromStedi, stediCoverageCheck } from "@/components/opensal/shared/insurance/stedi"
import { clinicClock, isoToday } from "@/lib/day"

const cents = (s?: string) => (s === undefined ? undefined : Math.round(Number(s) * 100))
const NEWS = { SUBMITTED: ["sent", "On its way to the insurer."], RECEIVED: ["sent", "It arrived. Nobody has looked at it yet."], ACCEPTED: ["accepted", "They have it. It is being reviewed."], REJECTED: ["sent-back", "It was sent back before anybody reviewed it."], DENIED: ["denied", "They will not pay it."], PROCESSED: ["paid", "They have worked it out."], UNKNOWN: ["sent", "The insurer’s answer is not clear. Call them."] } as const
/** Stedi: coverage, claims, and what insurers answered and paid. A test key reaches no insurer. */
export function stediClaims({ key, testPayer }: { key: string; testPayer: boolean }): Claims {
  const stedi = new Stedi({ apiKey: { apiKey: key }, maxAttempts: 3, requestHandler: { requestTimeout: 45_000, throwOnRequestTimeout: true } }), shape = (c: Claim): CreateProfessionalClaimSubmissionInput => stediClaim.to(testPayer ? { ...c, plan: { ...c.plan, payer: "STEDI" } } : c)
  const words = (e: unknown) => { if (e instanceof StediServiceException && e.$metadata.httpStatusCode === 400) return e.message; throw e }
  return {
    name: testPayer ? "Stedi, test insurer" : "Stedi", test: testPayer,
    async check(claim) { try { return ((await stedi.validateProfessionalClaimSubmission(shape(claim))).errors ?? []).map((e) => e.description ?? "Something is wrong") } catch (e) { return [words(e)] } },
    async send(claim, once) { const r = await stedi.createProfessionalClaimSubmission({ ...shape(claim), idempotencyKey: once }); if (!r.claimId) throw new Error("Stedi gave no number"); return r.claimId },
    async ask(id) {
      const c = await stedi.getClaim({ id }), [state, said] = NEWS[c.status as keyof typeof NEWS] ?? NEWS.UNKNOWN, all = (await stedi.getClaimTimeline({ id, pageSize: 25 })).items ?? [], pay = all.flatMap((e) => (e.claimPaymentInformation ? [e.claimPaymentInformation] : []))[0], got = all.flatMap((e) => (e.claimAcknowledgment ? [e.claimAcknowledgment] : []))[0]
      return { state, said: got?.sourceName && state === "accepted" ? `${got.sourceName} has it. It is being reviewed.` : said, when: (pay?.processedAt ?? got?.processedAt)?.toISOString(), ...(pay && { paid: cents(pay.claimPaymentAmount), owes: cents(pay.patientResponsibilityAmount), trace: pay.checkOrEftTraceNumber }) }
    },
    async benefits(plan, patient, npi) { return benefitsFromStedi(await stedi.createEligibilityCheck(stediCoverageCheck(plan, patient, { npi })), { on: isoToday(), at: clinicClock() }) },
    async coverage(a) {
      const r = await stedi.createEligibilityCheck({ payerId: a.payer, provider: { name: { organization: a.clinic }, npi: a.npi }, subscriber: { memberId: a.member.replace(/[\s-]/g, ""), dateOfBirth: a.born, name: { person: { firstName: a.first, lastName: a.last } } }, encounter: { services: [{ system: "STC", value: "30" }] } }), plans: EligibilityCheckPlan[] = r.plans ?? []
      if (r.errors?.length || !plans.length) return { active: false, said: "The insurer did not find this person. Check the number and the birth date." }
      const active = plans.some((p) => p.benefits?.statuses?.some((s) => s.status?.startsWith("ACTIVE"))), b = (k: "coPayment" | "deductible" | "outOfPocket") => plans.flatMap((p) => p.benefits?.[k] ?? []).filter((x) => x.network?.indicator !== "OUT_OF_NETWORK" && x.coverageLevel !== "FAMILY"), dollars = (s?: string) => (s === undefined ? undefined : `$${Number(s).toLocaleString("en-US")}`)
      const left = (k: "deductible" | "outOfPocket") => { const all = b(k), year = all.find((x) => x.timePeriod === "CALENDAR_YEAR" || x.timePeriod === "SERVICE_YEAR"), rest = all.find((x) => x.timePeriod === "REMAINING"); return year ? `${dollars(year.amount)}${rest ? `, ${Number(rest.amount) ? `${dollars(rest.amount)} left` : "met"}` : ""}` : undefined }
      const copay = (codes: string[]) => dollars(b("coPayment").find((x) => x.service?.value && codes.includes(x.service.value))?.amount)
      return { active, said: active ? "Active, checked just now" : "Not active", plan: plans[0]?.name, copay: copay(["98", "BY", "BZ"]), deductible: left("deductible"), most: left("outOfPocket") }
    },
  }
}
