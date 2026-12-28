import type { Enrollment, EnrollmentTask } from "@/components/opensal/shared/insurance/enrollment"
import type { InsuranceProfile } from "@/components/opensal/shared/insurance/coverage"
import type { ProviderProfile } from "@/components/opensal/shared/insurance/provider"
import type { Enrollable, EnrollingInsurer } from "@/components/opensal/clinical/provider-enrollment"
import type { StaffMember } from "@/lib/session"

export type Enrolling = { enrollments: Enrollment[]; providers: Enrollable[]; insurers: EnrollingInsurer[]; email: string }
export interface ProfileSource {
  /** Null when there is no such patient, or this person may not see them. */
  insuranceOf(who: StaffMember, patient: string): Promise<InsuranceProfile | null>
  /** The approvals and answers of insurers in it came from a browser: keep your own copy of an answer. */
  saveInsurance(who: StaffMember, patient: string, next: InsuranceProfile): Promise<void>
  /** Asks the insurer, and keeps the answer with the plan. */
  askCoverage(who: StaffMember, patient: string, coverage: string): Promise<void>
  /** Clinicians and the clinic. A tax ID leaves the server with only its last four digits. */
  providers(who: StaffMember): Promise<ProviderProfile[]>
  saveProvider(who: StaffMember, next: ProviderProfile): Promise<void>
  enrolling(who: StaffMember): Promise<Enrolling>
  saveEnrollment(who: StaffMember, e: Enrollment): Promise<void>
  /** Checks it again, and then hands it to the clearinghouse or the insurer. */
  sendEnrollment(who: StaffMember, e: Enrollment): Promise<void>
  /** The answers of one step. Send them on, and keep no bank number. */
  finishStep(who: StaffMember, id: string, task: EnrollmentTask["id"], answers: Record<string, string | File>): Promise<void>
  deleteEnrollment(who: StaffMember, id: string): Promise<void>
}
