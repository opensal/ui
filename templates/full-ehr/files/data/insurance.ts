import type { StaffMember } from "@/lib/session"
import type { Mark } from "./chart"
import type { Cms1500Form as ClaimForm, KnownFacts } from "@/components/opensal/shared/claims/cms-1500"
import type { ClaimNews, CoverageAnswer } from "./claims"
import type { Who } from "./work"

export const GROUPS = ["To send", "With insurer", "To fix", "Paid"] as const
export type ClaimGroup = 0 | 1 | 2 | 3
export type ClaimStep = { title: string; detail: string; state: "done" | "now" | "later" }
export type Claim = {
  id: string; who: Who; plan: string; amount: number; visit: string; group: ClaimGroup; mark: Mark; steps: ClaimStep[]
  /** Why it came back, and what the clinic already has that answers it. */ back?: { why: string; have: string }
  billed: { what: string; code: string; for: string; amount: number }[]; notes: ClaimNote[]
  /** What the insurer paid for it, when it did. */ payment?: string
}
export type ClaimNote = { words: string; reference: string; followUp: string; by: string; when: string }
export type OneClaim = Claim & { form: ClaimForm; known: KnownFacts; /** The number of the insurer at the clearinghouse. Null when we have none. */ payer: string | null; payerAddress: string; changes: { box: string; from: string; to: string; by: string; when: string }[] }
export type Approval = { id: string; who: Who; what: string; plan: string; detail: string; mark: Mark; ask: { for: string; diagnosis: string; when: string; many: string; why: string }; events: { what: string; when: string }[] }
export type Covered = { who: Who; plan: string; member: string; group: string; copay: string; detail: string; mark: Mark; answer: CoverageAnswer | null }
export type InsurerPayment = { id: string; plan: string; detail: string; amount: number; trace: string; claims: { id: string; name: string; billed: number; price: number; paid: number; owes: number; off: number; less?: boolean; patientBilled?: boolean }[]; many: number }
export type Insurance = { claims: Claim[]; totals: { count: number; amount: number }[]; approvals: Approval[]; coverage: Covered[]; checked: string; payments: InsurerPayment[]; service: { name: string; test: boolean } }
export const APPEAL_WHY = ["The approval was on file", "The visit was needed", "They used the wrong rule"] as const

export interface InsuranceSource {
  insurance(who: StaffMember): Promise<Insurance>
  claim(who: StaffMember, id: string): Promise<OneClaim | null>
  /** Starts a claim from the last visit of this person. Gives back its number. */
  newClaim(who: StaffMember, patient: string): Promise<string>
  saveClaim(who: StaffMember, id: string, form: ClaimForm): Promise<void>
  /** Runs every check again before it goes. Gives what is wrong, or nothing when it went. */
  sendClaim(who: StaffMember, id: string): Promise<string[]>
  /** Puts the right words in the boxes, and in the chart when asked. */
  fixClaim(who: StaffMember, id: string, boxes: ClaimForm, inChart: boolean, note: string): Promise<void>
  askInsurer(who: StaffMember, id: string): Promise<ClaimNews>
  appeal(who: StaffMember, id: string, x: { why: string; words: string; note: boolean; approval: boolean }): Promise<void>
  noteOnClaim(who: StaffMember, id: string, x: { words: string; reference: string; followUp: string }): Promise<void>
  followUp(who: StaffMember, id: string, day: string): Promise<void>
  askApproval(who: StaffMember, patient: string, x: { for: string; diagnosis: string; when: string; many: string; why: string; note: boolean; image: boolean }): Promise<void>
  /** Answers more than one insurer at a time. */
  checkCoverage(who: StaffMember, patients: string[]): Promise<{ active: number; needed: number }>
  /** Sends the patient a bill for what is left. Gives back the number of the invoice. */
  billRest(who: StaffMember, payment: string, claim: string): Promise<string>
}
