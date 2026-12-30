import "server-only"

import { rightsOf, type Colleague, type DayHours, type ExtraJob, type Rule, type Moment, type TeamSource } from "../team"

const both = ["Main Street", "Riverside"]
const step = (title: string, detail: string, state: Moment["state"]): Moment => ({ title, detail, state })
const start = (): Colleague[] => [
  { id: "dt", name: "Dr. Test", initials: "DT", hue: "blue", job: "clinician", owner: true, about: "Internal medicine", email: "dr.test@example.com", phone: "555-0100", places: both, rights: [...rightsOf("clinician"), "settings"], reach: "all", state: "working", when: "Now", npi: "1234567893", license: { state: "NY", number: "000000", ends: "Aug 31, 2028" }, hours: "Monday to Friday", secondStep: "Passkey", steps: [] },
  { id: "ds", name: "Dr. Sample", initials: "DS", hue: "violet", job: "clinician", about: "Pediatrics", email: "dr.sample@example.com", phone: "555-0101", places: both, rights: rightsOf("clinician"), reach: "all", state: "working", flag: "license-ends", licenseDays: 34, when: "Today, 8:02", npi: "1987654328", license: { state: "NY", number: "000001", ends: "Jan 31, 2027" }, hours: "Monday to Thursday", secondStep: "Sign-in app", steps: [] },
  { id: "nd", name: "Nurse Demo", initials: "ND", hue: "teal", job: "nurse", about: "Works with Dr. Test", email: "nurse.demo@example.com", phone: "555-0102", places: both, rights: rightsOf("nurse"), reach: "all", state: "working", when: "Today, 7:51", license: { state: "NY", number: "000002", ends: "May 31, 2028" }, secondStep: "Sign-in app", steps: [] },
  { id: "fd", name: "Frankie Desk", initials: "FD", hue: "amber", job: "desk", about: "Main Street", email: "frankie.desk@example.com", phone: "555-0103", places: ["Main Street"], rights: rightsOf("desk"), reach: "names", state: "working", when: "Today, 7:45", secondStep: "Passkey", steps: [] },
  { id: "bt", name: "Bo Trial", initials: "BT", hue: "green", job: "billing", about: "From home", email: "bo.trial@example.com", phone: "555-0104", places: both, rights: rightsOf("billing"), reach: "names", state: "working", flag: "no-second-step", when: "Yesterday", secondStep: "Not set up", steps: [] },
  { id: "kf", name: "Dr. Kim Fixture", initials: "KF", hue: "blue", job: "clinician", about: "Gynecology", email: "kim.fixture@example.com", phone: "555-0144", places: ["Main Street"], rights: rightsOf("clinician"), reach: "all", state: "invited", flag: "check-license", when: "Dec 26", npi: "1003000126", license: { state: "NY", number: "000003", ends: "Mar 31, 2028" }, hours: "From January 5", steps: [step("Invited by Dr. Test", "Dec 26, 9:10", "done"), step("Opened the email", "Dec 26, 12:40", "done"), step("Set up sign-in", "Dec 27", "done"), step("Added NPI and license", "Dec 27", "done"), step("You check the license", "Waiting for you", "now"), step("Starts", "Jan 5, 2027", "later")] },
  { id: "so", name: "Sam Outline", initials: "SO", hue: "amber", job: "desk", about: "Riverside", email: "sam.outline@example.com", phone: "", places: ["Riverside"], rights: rightsOf("desk"), reach: "names", state: "invited", flag: "not-opened", when: "Dec 24", linkEnds: "Dec 31, 2026", steps: [step("Invited by Dr. Test", "Dec 24, 4:05", "done"), step("Opens the email", "Sent twice", "now"), step("Sets up sign-in", "", "later"), step("Starts", "Jan 4, 2027", "later")] },
  { id: "pd", name: "Pat Draft", initials: "PD", hue: "violet", job: "guest", about: "Medical student", email: "pat.draft@example.com", phone: "", places: ["Main Street"], rights: rightsOf("guest"), reach: "own", state: "invited", flag: "expired", when: "Dec 10", linkEnds: "Ended Dec 17", steps: [step("Invited by Dr. Sample", "Dec 10", "done"), step("The link ended", "Dec 17, nobody opened it", "now")] },
  { id: "lm", name: "Lee Mockup", initials: "LM", hue: "teal", job: "nurse", about: "Left on November 30", email: "lee.mockup@example.com", phone: "", places: both, rights: rightsOf("nurse"), reach: "all", state: "off", when: "Nov 30", steps: [] },
]
const place = globalThis as typeof globalThis & { sampleTeam?: Colleague[]; sampleRules?: { jobs: ExtraJob[]; rules: Record<Rule, boolean> } }
const rules = () => (place.sampleRules ??= { jobs: [], rules: { second: true, lock: true, why: true, unused: true } })
const inWords = (h: DayHours[]) => { const open = h.filter((d) => d.open).map((d) => d.day), at = open.map((d) => h.findIndex((x) => x.day === d)); return !open.length ? "Not on the calendar" : open.length > 2 && at.every((x, i) => !i || x === at[i - 1] + 1) ? `${open[0]} to ${open[open.length - 1]}` : open.length === 1 ? open[0] : `${open.slice(0, -1).join(", ")} and ${open[open.length - 1]}` }
const all = () => (place.sampleTeam ??= start())
const find = (id: string) => { const c = all().find((x) => x.id === id); if (!c) throw new Error("No such colleague"); return c }
const soon = () => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" }).format(Date.now() + 7 * 864e5)
const blank = (name: string, email: string, job: Colleague["job"], at: string): Colleague => { const words = name.replace(/^Dr\.\s+/, "").split(/\s+/); return { id: crypto.randomUUID(), name, initials: (words[0][0] + (words[1]?.[0] ?? "")).toUpperCase(), hue: HUES[all().length % HUES.length], job, about: at, email: email.toLowerCase(), phone: "", places: [at], rights: rightsOf(job), reach: job === "desk" || job === "billing" ? "names" : "all", state: "invited", flag: "not-opened", when: "Today", linkEnds: soon(), steps: [] } }
const HUES = ["blue", "violet", "teal", "amber", "green"] as const
// Your own Source decides this from the person's rights. Here everybody who gets in is the owner, Dr. Test.
const mayStaff = (who: { owner: boolean }) => { if (!who.owner) throw new Error("Not allowed") }

export const team: TeamSource = {
  async createClinic(c) { for (const i of c.invites) if (!all().some((x) => x.email === i.email)) all().push({ ...blank(i.name, i.email, i.job, c.place), steps: [step(`Invited by ${c.person}`, "Today", "done"), step("Opens the email", "On its way", "now"), step("Sets up sign-in", "", "later")] }) },
  async invitation(id) {
    const c = all().find((x) => x.id === id && x.state === "invited")
    if (!c) return null
    return { id, ended: c.flag === "expired", ...(c.flag === "expired" && { endedOn: "December 17" }), name: c.name, email: c.email, job: c.job, ...(c.job === "clinician" && { specialty: c.about }), clinic: { name: "Example Clinic", address: "1 Main Street, Exampletown, NY", phone: "555-0100" }, from: "Dr. Test", place: c.places.join(" and "), start: "January 5, 2027", ...(c.npi && { npi: c.npi }), ...(c.license && { license: c.license }) }
  },
  async acceptInvite(id, x) { const c = find(id); if (c.state !== "invited" || c.flag === "expired") throw new Error("This link has ended"); Object.assign(c, { name: x.name, phone: x.phone, secondStep: "Set up", ...(c.job === "clinician" ? { npi: x.npi, license: x.license, flag: "check-license" } : { flag: undefined }), steps: [c.steps[0], step("Set up sign-in", "Today", "done"), ...(c.job === "clinician" ? [step("You check the license", "Waiting for you", "now")] : []), step("Starts", "Jan 5, 2027", c.job === "clinician" ? "later" : "now")] }); delete c.linkEnds },
  async askForNewInvite(id) { find(id) },
  async teamRules(who) { mayStaff(who); return structuredClone(rules()) },
  async addJob(who, name, rights) { mayStaff(who); rules().jobs.push({ id: `j${rules().jobs.length}`, name, rights }) },
  async setRule(who, rule, on) { mayStaff(who); if (rule === "second") throw new Error("Always on"); rules().rules[rule] = on },
  async setHours(who, id, hours) { mayStaff(who); find(id).hours = inWords(hours) },
  async handOver(who, id) { mayStaff(who); if (find(id).state !== "working") throw new Error("Not working here") },
  async team(who) { mayStaff(who); return structuredClone(all()) },
  async invite(who, i) {
    mayStaff(who)
    if (all().some((c) => c.email === i.email.toLowerCase() && c.state !== "off")) throw new Error("Already here")
    all().push({ ...blank(i.name, i.email, i.job, i.places[0]), about: i.specialty || i.places.join(" and "), phone: i.phone, places: i.places, rights: i.rights, reach: i.reach, ...(i.npi && { npi: i.npi }), ...(i.license.number && { license: i.license }), steps: [step(`Invited by ${who.name}`, "Today", "done"), step(i.by === "email" ? "Opens the email" : "Opens the text", "On its way", "now"), step("Sets up sign-in", "", "later"), step("Starts", i.start, "later")] })
  },
  async sendInviteAgain(who, id, email) { mayStaff(who); const c = find(id); c.email = email; c.linkEnds = soon(); c.flag = "not-opened"; c.steps = [c.steps[0], step("Opens the email", "Sent again today", "now"), step("Sets up sign-in", "", "later")] },
  async cancelInvite(who, id) { mayStaff(who); const c = find(id); if (c.state !== "invited") throw new Error("Not an invite"); all().splice(all().indexOf(c), 1) },
  async approveLicense(who, id, can) { mayStaff(who); const c = find(id); c.rights = c.rights.filter((r) => (r !== "sign" || can.sign) && (r !== "prescribe" || can.prescribe)); delete c.flag; c.steps = c.steps.map((s) => (s.state === "now" ? { ...s, detail: `Approved by ${who.name}`, state: "done" } : s.state === "later" ? { ...s, state: "now" } : s)) },
  async changeAccess(who, id, x) { mayStaff(who); const c = find(id); if (c.owner && !x.rights.includes("settings")) throw new Error("The owner keeps the settings"); Object.assign(c, { job: x.job, rights: x.rights, reach: x.reach }) },
  async turnOff(who, id) { mayStaff(who); const c = find(id); if (c.owner) throw new Error("Hand over the clinic first"); c.state = "off"; c.when = "Today"; c.about = "Turned off today"; delete c.flag },
  async turnOn(who, id) { mayStaff(who); const c = find(id); c.state = "working"; c.flag = "no-second-step"; c.secondStep = "Asked to set it up"; c.about = "Back today" },
  async ownerAsked() { return false },
  async becomeOwner() { throw new Error("Nobody asked") },
  async resetSignIn(who, id) { mayStaff(who); const c = find(id); if (c.owner || c.state !== "working") throw new Error("Not possible"); c.flag = "no-second-step"; c.secondStep = "Asked to set it up" },
  async noteTo(who, id) { mayStaff(who); find(id) },
}
