import "server-only"

import { createHash, randomBytes, randomUUID } from "node:crypto"

import { auth, goodPassword, secondSteps } from "@/lib/auth"
import { rows, together } from "@/lib/db"
import { sendMail } from "@/lib/mail"
import { endAll, tryPassword } from "@/lib/real-session"
import type { StaffMember } from "@/lib/session"
import { LOGGED, note, type Logged } from "@/lib/staff-log"
import { theirHeaders } from "@/lib/their-headers"
import type { Settings } from "./settings"
import type { Source } from "./source"
import { appUrl } from "@/lib/address"
import { JOBS, RIGHT_IDS, rightsOf, RULES, type Colleague, type DayHours, type ExtraJob, type Invite, type Job, type License, type Moment, type Reach, type Right, type Rule } from "./team"

/*
 * THE REAL TEAM, in the tables of db/001-staff.sql. It takes the place of the made-up team, and of the parts of the settings about signing in.
 * Everything here is about one clinic at a time: the clinic of the person who asks. What changes is read again at the very next request.
 */
type Line = { id: string; clinic_id: string; user_id: string | null; email: string; name: string; initials: string; hue: Colleague["hue"]; job: Job; owner: boolean; about: string; phone: string; places: string[]; rights: Right[]; reach: Reach; state: "invited" | "joining" | "working" | "off"; npi: string | null; license: License | null; license_checked: boolean; hours: string | null; starts: string; until: Date | null; details: Record<string, unknown>; invited_by: string | null; invited_at: Date | null; off_at: Date | null; seen_at: Date | null; ends: Date | null; sent: number | null; app: boolean; passkey: boolean }
const HUES = ["blue", "violet", "teal", "amber", "green"] as const, WEEK = 7 * 864e5
const hash = (token: string) => createHash("sha256").update(token).digest("hex"), secret = () => randomBytes(32).toString("base64url"), low = (e: string) => e.trim().toLowerCase()
const day = (d: Date | number) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d), moment = (d: Date) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d)
const initials = (name: string) => { const w = name.replace(/^Dr\.\s+/, "").trim().split(/\s+/); return ((w[0]?.[0] ?? "?") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase() }
const refuse = (why: string): never => { throw new Error(why) }, app = appUrl
const step = (title: string, detail: string, state: Moment["state"]): Moment => ({ title, detail, state })

const LINES = `select s.*, i.ends, i.sent, exists(select 1 from "twoFactor" t where t."userId" = s.user_id and t.verified) app, exists(select 1 from passkey p where p."userId" = s.user_id) passkey from staff s left join staff_invite i on i.staff_id = s.id`
/** One colleague of the same clinic. Somebody of another clinic is as unknown as somebody who doesn't exist. */
const one = async (who: StaffMember, id: string) => (await rows<Line>(`${LINES} where s.id = $1 and s.clinic_id = $2`, [id, who.clinic.id]))[0] ?? refuse("No such colleague")
const log = async (what: Logged, who: StaffMember, to?: string, detail?: string) => note(what, { staff: who.id, clinic: who.clinic.id, to, detail, headers: await theirHeaders() })

function colleague(l: Line): Colleague {
  const left = l.license?.ends ? Math.floor((Date.parse(l.license.ends) - Date.now()) / 864e5) : NaN, ended = !!l.ends && l.ends < new Date(), waits = l.state === "invited" || l.state === "joining", check = l.job === "clinician" && !l.license_checked && l.state === "working"
  const flag: Colleague["flag"] = waits ? (ended ? "expired" : "not-opened") : l.state !== "working" ? undefined : check ? "check-license" : !l.app && !l.passkey ? "no-second-step" : left < 60 ? "license-ends" : undefined
  return {
    id: l.id, name: l.name, initials: l.initials, hue: l.hue, job: l.job, ...(l.owner && { owner: true }), about: l.state === "off" ? `Left on ${day(l.off_at ?? new Date())}` : l.about, email: l.email, phone: l.phone, places: l.places, rights: l.owner ? [...RIGHT_IDS] : l.rights, reach: l.reach, state: l.state === "joining" ? "invited" : l.state,
    ...(flag && { flag }), ...(flag === "license-ends" && { licenseDays: Math.max(0, left) }), when: l.seen_at ? moment(l.seen_at) : l.invited_at ? day(l.invited_at) : "Never", ...(l.npi && { npi: l.npi }), ...(l.license && { license: l.license }), ...(l.hours && { hours: l.hours }), secondStep: [l.passkey && "Passkey", l.app && "Sign-in app"].filter(Boolean).join(" and ") || "Not set up", ...(l.ends && waits && { linkEnds: ended ? `Ended ${day(l.ends)}` : day(l.ends) }),
    steps: waits || check ? [step(`Invited by ${l.invited_by ?? "the owner"}`, l.invited_at ? moment(l.invited_at) : "", "done"), step("Opens the email", l.state === "invited" ? (l.sent && l.sent > 1 ? `Sent ${l.sent} times` : "On its way") : "Done", l.state === "invited" ? "now" : "done"), step("Sets up sign-in", l.state === "joining" ? "Started" : "", l.state === "invited" ? "later" : l.state === "joining" ? "now" : "done"), ...(l.job === "clinician" ? [step("You check the license", check ? "Waiting for you" : "", check ? "now" : "later")] : []), step("Starts", l.starts, "later")] : [],
  }
}
/** Makes a new link, ends the one before, and sends it. Only the hash stays here. */
async function sendLink(l: { id: string; email: string; name: string }, clinic: string, from: string, words = "") {
  const token = secret()
  await rows(`insert into staff_invite (staff_id, token_hash, ends) values ($1, $2, $3) on conflict (staff_id) do update set token_hash = excluded.token_hash, ends = excluded.ends, sent = staff_invite.sent + 1`, [l.id, hash(token), new Date(Date.now() + WEEK)])
  await sendMail(l.email, `${from} invited you to ${clinic}`, [`Hello ${l.name},`, `${from} invited you to work at ${clinic}.`, ...(words ? [words] : []), `${app()}/join/${token}`, "The link is only for you, works once, and ends in 7 days."])
}
async function add(on: Parameters<typeof rows>[2], clinic: string, from: string, i: Pick<Invite, "name" | "email" | "job" | "places" | "rights" | "reach"> & Partial<Invite>) {
  const id = randomUUID(), until = i.until ? new Date(i.until) : null; if (until && Number.isNaN(until.getTime())) refuse("Bad request")
  if ((await rows(`select 1 from staff where lower(email) = $1 and state <> 'off' union select 1 from "user" where lower(email) = $1 and "emailVerified"`, [low(i.email)], on)).length) refuse("Already here")
  // Settings always come from the owner's own hand, never from an invite's list.
  await rows(`insert into staff (id, clinic_id, email, name, initials, hue, job, about, phone, places, rights, reach, state, npi, license, starts, until, details, invited_by, invited_at) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'invited', $13, $14, $15, $16, $17, $18, now())`, [id, clinic, low(i.email), i.name, initials(i.name), HUES[Math.floor(Math.random() * HUES.length)], i.job, i.specialty || i.places.join(" and "), i.phone ?? "", i.places, i.rights, i.reach, i.npi || null, i.license?.number ? JSON.stringify(i.license) : null, i.start ?? "", until, JSON.stringify({ credentials: i.credentials, mentor: i.mentor, sensitive: i.sensitive, prescribes: i.prescribes }), from], on)
  return { id, email: low(i.email), name: i.name }
}
const live = async (token: string) => (await rows<Line & { clinic: string }>(`${LINES.replace("select s.*", "select s.*, c.name clinic")} join clinic c on c.id = s.clinic_id where i.token_hash = $1 and s.state in ('invited', 'joining')`, [hash(token)]))[0]
const inWords = (h: DayHours[]) => { const open = h.filter((d) => d.open).map((d) => d.day), at = open.map((d) => h.findIndex((x) => x.day === d)); return !open.length ? "Not on the calendar" : open.length > 2 && at.every((x, i) => !i || x === at[i - 1] + 1) ? `${open[0]} to ${open[open.length - 1]}` : open.length === 1 ? open[0] : `${open.slice(0, -1).join(", ")} and ${open[open.length - 1]}` }
/** Takes away the password and every second step. The way back in is through their own email. */
async function forget(user: string) { await together(async (on) => { for (const t of [`"session"`, `"twoFactor"`, "passkey", "account"]) await rows(`delete from ${t} where "userId" = $1`, [user], on); await rows(`update "user" set "twoFactorEnabled" = false where id = $1`, [user], on) }) }
/** Somebody with the settings right can change others, and never the owner, themselves, or give out more than they have. */
function mayChange(who: StaffMember, l: Line, rights?: Right[]) { if (l.id === who.id) refuse("Not your own access"); if (l.owner) refuse("Hand over the clinic first"); if (rights?.includes("settings") && !who.owner) refuse("Only the owner gives out the settings") }

const device = (agent: string | null) => { const a = agent ?? "", on = /iPhone/.test(a) ? "iPhone" : /iPad/.test(a) ? "iPad" : /Android/.test(a) ? "Android" : /Mac/.test(a) ? "a Mac" : /Windows/.test(a) ? "Windows" : /Linux/.test(a) ? "Linux" : "a device", by = /Edg\//.test(a) ? "Edge" : /Chrome\//.test(a) ? "Chrome" : /Firefox\//.test(a) ? "Firefox" : /Safari\//.test(a) ? "Safari" : "A browser"; return { name: `${by} on ${on}`, phone: /iPhone|Android/.test(a) } }

/** Step one of joining: a password for the email in the invite. The email is proven, because the link went there. */
export async function startJoining(token: string, password: string) {
  const l = await live(token); if (!l || !l.ends || l.ends < new Date()) return refuse("This link has ended")
  if (!goodPassword(password)) return refuse("Choose a longer password")
  if (l.state === "joining") return { email: l.email }
  // Somebody else may have typed this email before without ever proving it. That account never opened anything.
  await rows(`delete from "user" where lower(email) = $1 and not "emailVerified"`, [l.email])
  const made = await auth().api.signUpEmail({ body: { email: l.email, password, name: l.name } })
  await together(async (on) => { await rows(`update "user" set "emailVerified" = true where id = $1`, [made.user.id], on); await rows(`update staff set user_id = $1, state = 'joining' where id = $2 and state = 'invited'`, [made.user.id, l.id], on) })
  return { email: l.email }
}
/** Step one of opening a clinic. It says the same whether the email is new or not. */
export async function startClinic(name: string, email: string, password: string) {
  if (process.env.ALLOW_SIGN_UP !== "yes") return refuse("New clinics are closed here")
  if (!goodPassword(password)) return refuse("Choose a longer password")
  if ((await rows(`select 1 from "user" where lower(email) = $1 and "emailVerified"`, [low(email)])).length) { await sendMail(low(email), "You already have an account", ["Somebody tried to open a clinic with your email, and you already have an account.", `${app()}/sign-in`, "If it wasn't you, do nothing."]); return }
  await rows(`delete from "user" where lower(email) = $1 and not "emailVerified"`, [low(email)])
  await auth().api.signUpEmail({ body: { email: low(email), password, name } }); await auth().api.sendVerificationEmail({ body: { email: low(email) } })
}

/** Puts the real team in front of a Source. */
export function staff(from: Source): Source {
  return {
    ...from,
    async createClinic(c, person) {
      if (process.env.ALLOW_SIGN_UP !== "yes" || !person) return refuse("Sign in first")
      const id = randomUUID(), places = [c.place]
      const sent = await together(async (on) => {
        if ((await rows(`select 1 from staff where user_id = $1`, [person.user], on)).length) refuse("Already in a clinic")
        await rows(`insert into clinic (id, name, kind, rules) values ($1, $2, $3, $4)`, [id, c.clinic, c.kind, JSON.stringify({ second: true, lock: false, why: true, unused: false })], on)
        await rows(`insert into staff (id, clinic_id, user_id, email, name, initials, job, owner, about, places, rights, reach, state, npi, license, license_checked) values ($1, $2, $3, $4, $5, $6, $7, true, $8, $9, $10, 'all', 'working', $11, $12, $13)`, [randomUUID(), id, person.user, person.email, c.person, initials(c.person), c.npi ? "clinician" : "desk", c.kind, places, RIGHT_IDS, c.npi || null, c.license?.number ? JSON.stringify(c.license) : null, !!(c.npi && c.license?.number)], on)
        const all = []; for (const i of c.invites) all.push(await add(on, id, c.person, { ...i, places, rights: rightsOf(i.job), reach: i.job === "desk" || i.job === "billing" ? "names" : "all" })); return all
      })
      await note("clinic-made", { user: person.user, clinic: id, headers: await theirHeaders() }); for (const l of sent) await sendLink(l, c.clinic, c.person)
    },
    async invitation(token) {
      const l = await live(token); if (!l || !l.ends) return null
      const ended = l.ends < new Date(), card = await from.clinicCard()
      return { id: token, ended, ...(ended && { endedOn: day(l.ends) }), name: l.name, email: l.email, job: l.job, ...(l.job === "clinician" && { specialty: l.about }), clinic: { name: l.clinic, address: card.address, phone: card.phone }, from: l.invited_by ?? "The owner", place: l.places.join(" and "), start: l.starts || "The day you agreed", ...(l.npi && { npi: l.npi }), ...(l.license && { license: l.license }) }
    },
    async acceptInvite(token, x, person) {
      const l = await live(token); if (!l || !l.ends || l.ends < new Date() || !person || l.user_id !== person.user) return refuse("This link has ended")
      const has = await secondSteps(person.user); if (!has.app && !has.passkey) refuse("Set up the second step first")
      await together(async (on) => { await rows(`update staff set state = 'working', name = $2, initials = $3, phone = $4, npi = $5, license = $6, details = details || $7 where id = $1`, [l.id, x.name, initials(x.name), x.phone, l.job === "clinician" ? x.npi : null, l.job === "clinician" ? JSON.stringify(x.license) : null, JSON.stringify({ credentials: x.credentials, languages: x.languages, about: x.about, trained: x.trained })], on); await rows(`delete from staff_invite where staff_id = $1`, [l.id], on) })
      await note("joined", { user: person.user, headers: await theirHeaders() })
    },
    async askForNewInvite(token) {
      const l = await live(token); if (!l) return
      const [boss] = await rows<{ email: string }>(`select email from staff where clinic_id = $1 and owner`, [l.clinic_id]); if (boss) await sendMail(boss.email, `${l.name} needs a new invite`, [`The invite of ${l.name} has ended. Send a new one from your team page.`, `${app()}/team`])
    },
    async teamRules(who) { const [c] = await rows<{ jobs: ExtraJob[]; rules: Partial<Record<Rule, boolean>> }>(`select jobs, rules from clinic where id = $1`, [who.clinic.id]); return { jobs: c.jobs, rules: { ...(Object.fromEntries(Object.keys(RULES).map((r) => [r, false])) as Record<Rule, boolean>), ...c.rules, second: true } } },
    async addJob(who, name, rights) { if (rights.includes("settings") && !who.owner) refuse("Only the owner gives out the settings"); await rows(`update clinic set jobs = jobs || $2::jsonb where id = $1`, [who.clinic.id, JSON.stringify([{ id: randomUUID(), name, rights }])]); await log("rule-changed", who, undefined, `New job: ${name}`) },
    async setRule(who, rule, on) { if (rule === "second") refuse("Always on"); await rows(`update clinic set rules = rules || $2::jsonb where id = $1`, [who.clinic.id, JSON.stringify({ [rule]: on })]); await log("rule-changed", who, undefined, `${RULES[rule].name}: ${on ? "on" : "off"}`) },
    async setHours(who, id, hours) { const l = await one(who, id); await rows(`update staff set hours = $2 where id = $1`, [l.id, inWords(hours)]) },
    async handOver(who, id) {
      if (!who.owner) refuse("Only the owner"); const l = await one(who, id); if (l.state !== "working" || l.owner) refuse("Not working here")
      await rows(`update clinic set rules = rules || $2::jsonb where id = $1`, [who.clinic.id, JSON.stringify({ nextOwner: l.id })]); await log("access-changed", who, l.id, "Asked to become the owner")
      await sendMail(l.email, `${who.name} asks you to become the owner of ${who.clinic.name}`, ["Nothing changes until you say yes.", `${app()}/account/owner`])
    },
    async ownerAsked(who) { return (await rows(`select 1 from clinic where id = $1 and rules->>'nextOwner' = $2`, [who.clinic.id, who.id])).length > 0 },
    async becomeOwner(who, yes) {
      await together(async (on) => {
        const [c] = await rows(`update clinic set rules = rules - 'nextOwner' where id = $1 and rules->>'nextOwner' = $2 returning id`, [who.clinic.id, who.id], on); if (!c) refuse("Nobody asked")
        if (yes) { await rows(`update staff set owner = false, rights = $2 where clinic_id = $1 and owner`, [who.clinic.id, RIGHT_IDS], on); await rows(`update staff set owner = true, rights = $2, reach = 'all' where id = $1`, [who.id, RIGHT_IDS], on) }
      })
      await log("access-changed", who, who.id, yes ? "Became the owner" : "Did not want to become the owner")
    },
    async team(who) { return (await rows<Line>(`${LINES} where s.clinic_id = $1 order by s.owner desc, s.state = 'off', s.name`, [who.clinic.id])).map(colleague) },
    async invite(who, i) { if (i.rights.includes("settings") && !who.owner) refuse("Only the owner gives out the settings"); const l = await add(undefined, who.clinic.id, who.name, i); await sendLink(l, who.clinic.name, who.name, i.words); await log("invited", who, l.id, JOBS[i.job].name) },
    async sendInviteAgain(who, id, email) {
      const l = await one(who, id); if (l.state !== "invited" && l.state !== "joining") refuse("Not an invite")
      if (low(email) !== l.email) { if (l.state === "joining") refuse("They already started"); if ((await rows(`select 1 from staff where lower(email) = $1 and state <> 'off' union select 1 from "user" where lower(email) = $1`, [low(email)])).length) refuse("Already here"); await rows(`update staff set email = $2 where id = $1`, [l.id, low(email)]) }
      await sendLink({ ...l, email: low(email) }, who.clinic.name, who.name); await log("invited", who, l.id, "Sent again")
    },
    async cancelInvite(who, id) { const l = await one(who, id); if (l.state !== "invited" && l.state !== "joining") refuse("Not an invite"); await rows(`delete from staff where id = $1`, [l.id]); if (l.user_id) await rows(`delete from "user" where id = $1`, [l.user_id]); await log("invite-ended", who, l.id, l.name) },
    async approveLicense(who, id, can) { const l = await one(who, id); if (l.job !== "clinician" || l.state !== "working" || l.id === who.id) refuse("Nothing to approve"); await rows(`update staff set license_checked = true, rights = $2 where id = $1`, [l.id, l.rights.filter((r) => (r !== "sign" || can.sign) && (r !== "prescribe" || can.prescribe))]); await log("license-approved", who, l.id) },
    async changeAccess(who, id, x) { const l = await one(who, id); mayChange(who, l, x.rights.filter((r) => !l.rights.includes(r))); await rows(`update staff set job = $2, rights = $3, reach = $4, license_checked = license_checked and job = $2 where id = $1`, [l.id, x.job, x.rights, x.reach]); await log("access-changed", who, l.id, x.reason) },
    async turnOff(who, id, how) { const l = await one(who, id); mayChange(who, l); await rows(`update staff set state = 'off', off_at = now() where id = $1`, [l.id]); if (l.user_id) await endAll(l.user_id); await log("turned-off", who, l.id, how.reason) },
    async turnOn(who, id) { const l = await one(who, id); mayChange(who, l); if (l.state !== "off" || !l.user_id) return refuse("Invite them again"); await forget(l.user_id); await rows(`update staff set state = 'working', off_at = null, until = null where id = $1`, [l.id]); await welcomeBack(l); await log("turned-on", who, l.id) },
    async resetSignIn(who, id) { const l = await one(who, id); mayChange(who, l); if (l.state !== "working" || !l.user_id) return refuse("Not working here"); await forget(l.user_id); await welcomeBack(l); await log("second-step-reset", who, l.id) },
    async noteTo(who, id, words) { const l = await one(who, id); await from.writeToStaff(who, { to: l.name, about: "A note", words, high: false }); await sendMail(l.email, `${who.name} left you a note`, ["Read it in the app. Notes never go in an email, because they may be about a patient.", `${app()}/inbox`]) },

    async settings(who) {
      const s = await from.settings(who), [me, mine, keys, all, [pass]] = await Promise.all([one(who, who.id), auth().api.getSession({ headers: await theirHeaders() }), rows<{ id: string; name: string | null; createdAt: Date | null }>(`select p.id, p.name, p."createdAt" from passkey p join staff s on s.user_id = p."userId" where s.id = $1`, [who.id]), rows<{ id: string; userAgent: string | null; seenAt: Date }>(`select x.id, x."userAgent", x."seenAt" from session x join staff s on s.user_id = x."userId" where s.id = $1 and x.strong and x."expiresAt" > now() order by x."seenAt" desc`, [who.id]), rows<{ at: Date }>(`select "updatedAt" at from account a join staff s on s.user_id = a."userId" where s.id = $1`, [who.id])])
      const lines = who.rights.includes("settings") ? await rows<{ id: string; at: Date; what: Logged; by: string | null; to: string | null; detail: string | null }>(`select l.id, l.at, l.what, b.name "by", t.name "to", l.detail from staff_log l left join staff b on b.id = l.staff_id left join staff t on t.id = l.to_staff where l.clinic_id = $1 order by l.id desc limit 100`, [who.clinic.id]) : []
      return { ...s, owner: who.rights.includes("settings"), profile: { ...s.profile, name: me.name, email: me.email, phone: me.phone, npi: me.npi ?? "", license: me.license ? `${me.license.state} ${me.license.number}, until ${me.license.ends}` : "Not needed", about: me.about }, signInApp: me.app, passkeys: keys.map((k) => ({ id: k.id, name: k.name || "Passkey", added: k.createdAt ? `Added ${day(k.createdAt)}` : "" })), passwordChanged: pass ? `Changed ${day(pass.at)}` : "",
        devices: all.map((d) => ({ id: d.id, ...device(d.userAgent), detail: d.id === mine?.session.id ? "Now" : moment(d.seenAt), here: d.id === mine?.session.id })), opened: [...lines.map((l) => ({ id: `s${l.id}`, initials: initials(l.by ?? "?"), what: `${l.by ?? "Somebody"} ${LOGGED[l.what] ?? l.what}`, detail: [l.to, l.detail].filter(Boolean).join(", ") || "Sign-in", at: moment(l.at), kind: "Settings" as const })), ...s.opened] } satisfies Settings
    },
    async changeSettings(who, x) {
      const me = await one(who, who.id), user = me.user_id ?? refuse("Bad request")
      if (x.do === "profile") { await rows(`update staff set name = $2, initials = $3, phone = $4 where id = $1`, [who.id, x.profile.name, initials(x.profile.name), x.profile.phone]); return }
      if (x.do === "sign-out") { await rows(`delete from session where id = $1 and "userId" = $2`, [x.device, user]); return }
      if (x.do === "no-passkey") {
        const has = await secondSteps(user), left = (await rows(`select 1 from passkey where "userId" = $1 and id <> $2`, [user, x.id])).length; if (!has.app && !left) refuse("Keep at least one second step")
        await rows(`delete from passkey where id = $1 and "userId" = $2`, [x.id, user]); await note("passkey-removed", { user, headers: await theirHeaders() }); return
      }
      return from.changeSettings(who, x)
    },
    async changePassword(_who, now, next) {
      if (!goodPassword(next) || !(await tryPassword(now))) return false
      try { await auth().api.changePassword({ body: { currentPassword: now, newPassword: next, revokeOtherSessions: false }, headers: await theirHeaders() }) } catch { return false }
      const s = await auth().api.getSession({ headers: await theirHeaders() }); if (s) { await rows(`delete from session where "userId" = $1 and token <> $2`, [s.user.id, s.session.token]); await note("password-changed", { user: s.user.id, headers: await theirHeaders() }); await sendMail(s.user.email, "Your password was changed", ["Your password was changed just now, and your other devices were signed out.", "If it wasn't you, tell the owner of your clinic at once."]) }
      return true
    },
  }
}
const welcomeBack = (l: Line) => sendMail(l.email, "Set up your sign-in again", [`Hello ${l.name},`, `Your sign-in was reset. Press "Forgot it?" on the sign-in page to choose a new password. Then you add a second step.`, `${app()}/sign-in`])
