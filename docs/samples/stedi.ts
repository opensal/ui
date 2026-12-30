import { type Claim } from "@/components/opensal/shared/claims/claim"
import { stediClaim } from "@/components/opensal/shared/claims/stedi"
import type { Coverage, InsuredPatient } from "@/components/opensal/shared/insurance/coverage"
import { benefitsFromStedi, stediCoverageCheck, type StediAnswer } from "@/components/opensal/shared/insurance/stedi"

// The official client, @stedi/sdk, on your server: new Stedi({ apiKey: { apiKey: process.env.STEDI_API_KEY! } })
declare const stedi: { createEligibilityCheck(question: unknown): Promise<StediAnswer>; createProfessionalClaimSubmission(claim: unknown): Promise<{ claimId?: string }> }

/** What the plan covers today, in the shape the insurance screens show. */
export async function benefitsOf(coverage: Coverage, patient: InsuredPatient, npi: string, today: string) {
  return benefitsFromStedi(await stedi.createEligibilityCheck(stediCoverageCheck(coverage, patient, { npi })), { on: today })
}

/** Only call this after a person pressed Send. The same `once` can't make a second claim. */
export async function sendClaim(claim: Claim, once: string) {
  const { claimId } = await stedi.createProfessionalClaimSubmission({ ...stediClaim.to(claim), idempotencyKey: once })
  if (!claimId) throw new Error("Stedi gave no number")
  return claimId
}
