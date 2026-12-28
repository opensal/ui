import "server-only"

import { randomBytes } from "node:crypto"
import type { Benefits, Coverage, InsuredPatient } from "@/components/opensal/shared/insurance/coverage"
import { SAMPLE_INSURANCE } from "@/components/opensal/shared/insurance/sample"
import { clinicClock, isoToday } from "@/lib/day"
import { totalOf, type Claim } from "@/components/opensal/shared/claims/claim"

/** Where a claim is now, as the insurer or the clearinghouse says it. Money is in cents. */
export type ClaimNews = { state: "sent" | "accepted" | "sent-back" | "denied" | "paid"; said: string; when?: string; paid?: number; owes?: number; trace?: string }
export type CoverageAsk = { payer: string; plan: string; member: string; first: string; last: string; /** Such as 1968-03-14. */ born: string; npi: string; clinic: string }
export type CoverageAnswer = { active: boolean; said: string; plan?: string; copay?: string; specialist?: string; deductible?: string; most?: string; approval?: string }
/** Sends claims and asks about coverage. Swap in another clearinghouse by writing these five. */
export interface Claims {
  name: string
  /** True while nothing reaches an insurer. */ test: boolean
  /** Has the claim looked at without sending it. Gives what is wrong, in words. */
  check(claim: Claim): Promise<string[]>
  /** Sends it, and gives its number there. `key` makes sure that pressing twice doesn't send twice. */
  send(claim: Claim, key: string): Promise<string>
  ask(id: string): Promise<ClaimNews>
  coverage(ask: CoverageAsk): Promise<CoverageAnswer>
  /** Everything the insurer says about one plan, for the insurance profile. */
  benefits(plan: Coverage, patient: InsuredPatient, npi: string): Promise<Benefits>
}
const place = globalThis as typeof globalThis & { sampleClaims?: Record<string, { at: number; total: number }> }
const sent = () => (place.sampleClaims ??= {})
/** Sends nothing. A claim is accepted a few seconds later. */
export const testClaims: Claims = {
  name: "Test claims", test: true,
  async check() { return [] },
  async send(claim) { const id = `test_${randomBytes(9).toString("hex")}`; sent()[id] = { at: Date.now(), total: totalOf(claim) }; return id },
  async ask(id) { const c = Object.hasOwn(sent(), id) ? sent()[id] : undefined; return !c || Date.now() - c.at > 5000 ? { state: "accepted", said: "They have it. It is being reviewed." } : { state: "sent", said: "On its way to the insurer." } },
  async coverage(a) { return a.member && !/needed|not given/i.test(a.member) ? { active: true, said: "Active, checked just now", plan: a.plan, specialist: "$45", deductible: "$1,500, met", most: "$4,000, $1,120 used", approval: "Imaging, infusions, surgery" } : { active: false, said: "There is no member number to check" } },
  async benefits(plan) { const on = isoToday(), at = clinicClock(); return /^SAMPLE\d$/.test(plan.payer ?? "") ? { ...structuredClone(SAMPLE_INSURANCE.coverages[0].benefits!), others: undefined, ...plan.benefits, state: "active", on, at } : { on, at, state: "no answer", why: "The test insurer doesn’t know this plan.", deductible: [], most: [], costs: [], limits: [] } },
}
