import "server-only"

import { Refused } from "@/lib/refused"
import type { StaffMember } from "@/lib/session"
import type { ChartChange } from "./chart"
import type { SettingsChange } from "./settings"
import type { Source } from "./source"
import type { Right } from "./team"

/**
 * WHAT EACH READ AND EACH SAVE NEEDS. One right of the list is enough. It is checked on the server, whatever the screen shows.
 * A new function in your Source has to get a line here, or the project does not build.
 * Your Source still decides which people somebody may see: look at `who.reach` and `who.clinic`.
 */
const ANYONE = "anyone", OPEN = "open"
const CHART_BY_DESK: ChartChange["do"][] = ["details", "pharmacy", "may-know", "document", "answers-checked", "message", "call", "book", "cancel-visit", "send"], MINE: SettingsChange["do"][] = ["profile", "first", "tell", "away", "sign-out", "no-passkey", "snippet", "no-snippet"]
const care: Right[] = ["charts", "calendar"], desk: Right[] = ["calendar", "write"], money: Right[] = ["payments", "claims"], cover: Right[] = ["claims", "calendar"], ruled: Right[] = ["settings"]
type Need = Right[] | typeof ANYONE | typeof OPEN
type Needs = { [K in keyof Source]: Need | ((...args: Parameters<Source[K]>) => Need) }
export const NEEDS: Needs = {
  day: ANYONE, findPeople: ANYONE, checkIn: ["calendar"], bringIn: ["calendar"], checkOut: ["calendar"], paper: care, initialPaper: care, signPaper: care, finishPaper: care, savedSignature: ANYONE,
  patients: ANYONE, lists: ANYONE, addList: ["charts"], messageList: care, addPatient: desk, chart: ["charts"], orderables: ["write"], acknowledge: ["sign"], signNote: ["sign"], signOrders: ["sign"], addToRecord: ["write"], draftNote: ["write"], checkRegistry: ["charts"], accessLog: ["charts"],
  changeChart: (_who, _patient, c) => (c.do === "refill" ? ["prescribe"] : c.do === "close" ? ["sign"] : c.do === "bookmark" ? ["charts"] : CHART_BY_DESK.includes(c.do) ? desk : ["write"]),
  week: ANYONE, freeTimes: desk, moveVisit: desk, cancelVisit: desk, remindVisit: desk, arrive: ["calendar"], addToWaitlist: desk, inbox: ANYONE, reply: desk, finish: ANYONE, cosign: ["sign"], writeToStaff: ANYONE, stopCovering: ANYONE,
  orderList: ["charts"], review: ["sign"], cancelOrder: ["write"], remindOrder: ["write"], referrals: care, sendReferralAgain: care, sortPage: care, forms: ANYONE, saveForm: ["settings", "write"], setFormRule: ruled,
  telehealth: care, callNow: ["charts"], sendLink: care, setTeleRule: ruled, setNoShow: ruled, setWaitingWords: ruled, addLicense: ruled, askToDelete: ["charts"], room: ["charts"], startCall: ["charts"], changeRoom: ["charts"], endCall: ["charts"], patientEnter: OPEN, patientRoom: OPEN, patientStep: OPEN, patientTicket: OPEN, linkWorks: OPEN,
  billing: money, invoice: money, billable: money, startInvoice: money, unbilled: money, services: ANYONE, saveInvoice: money, sendInvoice: money, remind: money, setReminders: money, correct: money, takeOff: money, payPlan: money, sendEstimate: money, savedCard: ["payments"], startPayment: ["payments"], settlePayment: OPEN, stopPayment: ["payments"], refund: ["payments"], fixCharge: ["claims", "sign"], askAboutCharge: money, sendCharges: ["claims"], closeDay: ["payments"], payPage: OPEN, payByLink: OPEN, payCode: money,
  insurance: ["claims"], claim: ["claims"], newClaim: ["claims"], saveClaim: ["claims"], sendClaim: ["claims"], fixClaim: ["claims"], askInsurer: ["claims"], appeal: ["claims"], noteOnClaim: ["claims"], followUp: ["claims"], askApproval: ["claims", "write"], checkCoverage: cover, billRest: ["claims"],
  insuranceOf: ["claims", "calendar", "charts"], saveInsurance: cover, askCoverage: cover, providers: ["claims", "settings"], saveProvider: ["claims", "settings"], enrolling: ["claims", "settings"], saveEnrollment: ["claims", "settings"], sendEnrollment: ["claims", "settings"], finishStep: ["claims", "settings"], deleteEnrollment: ["claims", "settings"],
  reports: ["reports"], askReport: ["reports"], peopleIn: ["reports"], saveQuestion: ["reports"], sendReports: ["reports"], messageDue: ["reports"],
  clinicCard: OPEN, settings: ANYONE, changeSettings: (_who, c) => (MINE.includes(c.do) ? ANYONE : ruled), changePassword: ANYONE, testConnection: ruled,
  createClinic: OPEN, invitation: OPEN, acceptInvite: OPEN, askForNewInvite: OPEN, teamRules: ruled, addJob: ruled, setRule: ruled, setHours: ruled, handOver: ruled, ownerAsked: ANYONE, becomeOwner: ANYONE, team: ruled, invite: ruled, sendInviteAgain: ruled, cancelInvite: ruled, approveLicense: ruled, changeAccess: ruled, turnOff: ruled, turnOn: ruled, resetSignIn: ruled, noteTo: ruled,
}
type Proofs = { [K in keyof Source]?: true | ((...args: Parameters<Source[K]>) => boolean) }
/** What also needs a fresh look at who it is: a passkey, or six numbers, in the last ten minutes. */
export const PROOFS: Proofs = {
  signNote: true, signOrders: true, cosign: true, changeChart: (_who, _patient, c) => c.do === "refill", signPaper: (who, _id, signer) => signer === who.id,
  invite: true, sendInviteAgain: true, approveLicense: true, changeAccess: true, turnOff: true, turnOn: true, resetSignIn: true, handOver: true, becomeOwner: true, setRule: true, addJob: true, changeSettings: (_who, c) => c.do === "no-passkey",
}
export const may = (who: StaffMember, need: Right[]) => need.some((r) => who.rights.includes(r))

/** Puts the two lists in front of your Source, so no page and no action can go around them. */
export function guarded(from: Source): Source {
  return new Proxy(from, { get(target, key) {
    const work = target[key as keyof Source] as ((...args: unknown[]) => Promise<unknown>) | undefined; if (typeof work !== "function") return work
    return async (...args: unknown[]) => {
      if (!Object.hasOwn(NEEDS, key)) throw new Refused("NOT_ALLOWED", String(key))
      const rule = NEEDS[key as keyof Source] as Need | ((...a: unknown[]) => Need), need = typeof rule === "function" ? rule(...args) : rule
      if (need !== OPEN) {
        const who = args[0] as StaffMember; if (need !== ANYONE && !may(who, need)) throw new Refused("NOT_ALLOWED", String(key))
        const proof = PROOFS[key as keyof Source] as true | ((...a: unknown[]) => boolean) | undefined; if (!who.proved && (proof === true || proof?.(...args))) throw new Refused("NEEDS_PROOF", String(key))
      }
      return work.apply(target, args)
    }
  } })
}
