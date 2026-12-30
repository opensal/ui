import type { StaffMember } from "@/lib/session"

/** The jobs somebody can have. Each one starts with its own set of rights. */
export const JOBS = {
  clinician: { name: "Clinician", detail: "Doctor, nurse practitioner, therapist. Signs notes and orders." },
  nurse: { name: "Nurse or assistant", detail: "Vitals, vaccines, orders for a clinician to sign" },
  desk: { name: "Front desk", detail: "Calendar, check-in, forms and copays" },
  billing: { name: "Billing", detail: "Claims, invoices and payments" },
  guest: { name: "Someone for a while", detail: "A student, a stand-in or an auditor. Ends by itself." },
} as const
export type Job = keyof typeof JOBS
export const JOB_IDS = Object.keys(JOBS) as Job[]

export const RIGHTS = {
  charts: { name: "See charts", detail: "Notes, results and medicines", jobs: ["clinician", "nurse", "guest"] },
  write: { name: "Write notes and orders", detail: "They wait for a signature", jobs: ["clinician", "nurse"] },
  sign: { name: "Sign notes and orders", detail: "Only with a license we checked", jobs: ["clinician"] },
  prescribe: { name: "Prescribe", detail: "Needs their own identity check", jobs: ["clinician"] },
  calendar: { name: "Calendar and check-in", detail: "Book, move and check people in", jobs: ["clinician", "nurse", "desk"] },
  payments: { name: "Take payments", detail: "Copays and invoices", jobs: ["desk", "billing"] },
  claims: { name: "Claims and prices", detail: "Send claims, change prices", jobs: ["billing"] },
  reports: { name: "Reports", detail: "Numbers for the whole clinic", jobs: ["clinician", "billing"] },
  settings: { name: "Clinic settings and staff", detail: "Invite people and change access", jobs: [] },
} as const satisfies Record<string, { name: string; detail: string; jobs: readonly Job[] }>
export type Right = keyof typeof RIGHTS
export const RIGHT_IDS = Object.keys(RIGHTS) as Right[]
export const rightsOf = (job: Job) => RIGHT_IDS.filter((r) => (RIGHTS[r].jobs as readonly Job[]).includes(job))
export const REACH = { all: "Everybody at their locations", own: "Only their own patients", names: "Names and visits, not charts" } as const
export type Reach = keyof typeof REACH

export type License = { state: string; number: string; ends: string }
export type Moment = { title: string; detail: string; state: "done" | "now" | "later" }
export type Colleague = {
  id: string; name: string; initials: string; hue: "blue" | "violet" | "teal" | "amber" | "green"
  job: Job; owner?: boolean; about: string; email: string; phone: string; places: string[]
  rights: Right[]; reach: Reach
  state: "working" | "invited" | "off"
  /** What needs attention, if anything does. */
  flag?: "license-ends" | "no-second-step" | "check-license" | "not-opened" | "expired"
  licenseDays?: number
  when: string; npi?: string; license?: License; hours?: string; secondStep?: string; linkEnds?: string
  steps: Moment[]
}
export type Invite = {
  job: Job; name: string; email: string; phone: string; start: string; until: string; mentor: string
  rights: Right[]; reach: Reach; sensitive: boolean; places: string[]
  npi: string; license: License; credentials: string; specialty: string; prescribes: boolean; words: string; by: "email" | "text"
}
/** Somebody who signed in with both steps and has no place in a clinic yet. Null in the sample. */
export type Person = { user: string; email: string; name: string } | null
export type NewClinic = { person: string; /** Of the owner, when they see patients. */ npi?: string; license?: License; email: string; clinic: string; kind: string; place: string; rooms: string; signedAs: string; invites: { name: string; email: string; job: Job }[] }

export type DayHours = { day: string; open: boolean; from: string; to: string }
export type ExtraJob = { id: string; name: string; rights: Right[] }
export const RULES = {
  second: { name: "A second step to sign in", detail: "Always on. It protects patient records." },
  lock: { name: "Lock after 5 minutes", detail: "For shared computers. Otherwise after 15." },
  why: { name: "Ask why before opening a sensitive chart", detail: "The reason is kept in the log" },
  unused: { name: "Turn off accounts nobody used for 60 days", detail: "You get a list first" },
} as const
export type Rule = keyof typeof RULES

/** What somebody with an invite may see before they have an account. Nothing more. */
export type Invitation = { id: string; ended: boolean; endedOn?: string; name: string; email: string; job: Job; specialty?: string; clinic: { name: string; address: string; phone: string }; from: string; place: string; start: string; npi?: string; license?: License }
export type Joined = { name: string; credentials: string; phone: string; languages: string; about: string; npi: string; license: License; trained: boolean }

export interface TeamSource {
  /** Makes a new clinic with its owner. Check the email code, the password and the second step on your server first. */
  createClinic(clinic: NewClinic, person: Person): Promise<void>
  /** Null for a link that never was. The id is a secret: make it long, and let it work once. */
  invitation(id: string): Promise<Invitation | null>
  acceptInvite(id: string, details: Joined, person: Person): Promise<void>
  askForNewInvite(id: string): Promise<void>
  /** Jobs this clinic made itself, and the rules that count for everybody. */
  teamRules(who: StaffMember): Promise<{ jobs: ExtraJob[]; rules: Record<Rule, boolean> }>
  addJob(who: StaffMember, name: string, rights: Right[]): Promise<void>
  setRule(who: StaffMember, rule: Rule, on: boolean): Promise<void>
  /** When somebody can be booked. */
  setHours(who: StaffMember, id: string, hours: DayHours[], newPatients: boolean): Promise<void>
  /** Asks a colleague to become the owner. Nothing changes until they say yes. */
  handOver(who: StaffMember, id: string): Promise<void>
  /** True when this person was asked to become the owner. */
  ownerAsked(who: StaffMember): Promise<boolean>
  becomeOwner(who: StaffMember, yes: boolean): Promise<void>
  /** Everybody who works here, is invited, or left. Only for people who may change staff. */
  team(who: StaffMember): Promise<Colleague[]>
  /** Sends one invite. The link must work once, for this email only, and end after 7 days. */
  invite(who: StaffMember, invite: Invite): Promise<void>
  /** Ends the old link and sends a new one. */
  sendInviteAgain(who: StaffMember, id: string, email: string): Promise<void>
  cancelInvite(who: StaffMember, id: string): Promise<void>
  /** The license was looked at by a person. Before this, they can't sign. */
  approveLicense(who: StaffMember, id: string, can: { sign: boolean; prescribe: boolean }): Promise<void>
  /** Counts at once, also for somebody who is signed in now. Keep the reason in the log. */
  changeAccess(who: StaffMember, id: string, change: { job: Job; rights: Right[]; reach: Reach; reason: string }): Promise<void>
  /** Signs them out everywhere. What they wrote and signed stays. */
  turnOff(who: StaffMember, id: string, how: { patientsTo: string; inboxTo: string; reason: string }): Promise<void>
  turnOn(who: StaffMember, id: string): Promise<void>
  /** For a lost phone. Takes away their password and second step, and sends them an email to set up both again. */
  resetSignIn(who: StaffMember, id: string): Promise<void>
  /** A short note to a colleague: a reminder or a question. */
  noteTo(who: StaffMember, id: string, words: string): Promise<void>
}
