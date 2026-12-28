import type { BillingSource } from "./billing"
import type { InsuranceSource } from "./insurance"
import type { ProfileSource } from "./profiles"
import type { ReportSource } from "./reports"
import type { SettingsSource } from "./settings"
import type { Signature } from "@/components/opensal/shared/signature"
import type { StaffMember } from "@/lib/session"
import type { ChartSource } from "./chart"
import type { WorkSource } from "./work"
import type { TeleSource } from "./tele"
import type { TeamSource } from "./team"
import type { Day, Found, Paper } from "./types"

/**
 * Everything the screens ask for. Write your own to use real records.
 * The first argument is always who is asking. Check there that they may see or do this, and write it in your access log.
 * Throw when something fails: the screen then says it wasn't saved.
 */
export interface Source extends TeamSource, ChartSource, WorkSource, TeleSource, BillingSource, InsuranceSource, ProfileSource, ReportSource, SettingsSource {
  day(who: StaffMember): Promise<Day>
  /** A few people whose name, record number or birth date holds these words. Only people this person may see. Empty words give the ones seen last. */
  findPeople(who: StaffMember, words: string): Promise<Found[]>
  checkIn(who: StaffMember, visit: string, to: string): Promise<void>
  bringIn(who: StaffMember, visit: string, room: string): Promise<void>
  checkOut(who: StaffMember, visit: string): Promise<void>
  /** Null when there is no such paper, or this person may not see it. Never say which. */
  paper(who: StaffMember, id: string): Promise<Paper | null>
  initialPaper(who: StaffMember, id: string): Promise<void>
  /** Keep the signature with the time on your server, who was signed in, and what the paper said at that moment. */
  signPaper(who: StaffMember, id: string, signer: string, signature: Signature): Promise<void>
  finishPaper(who: StaffMember, id: string): Promise<void>
  /** The signature this person saved, or null. Only ever their own. */
  savedSignature(who: StaffMember): Promise<{ signature: Signature; detail: string } | null>
}
