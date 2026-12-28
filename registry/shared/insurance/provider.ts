// Everything an insurer asks about a clinician or a clinic, once, so nobody types it again for the next insurer.
import { isDay, isNpi, type Address, type PersonName, type Sex } from "../claims/claim"
import { daysBetween } from "./coverage"

export const LICENSES = ["State license", "DEA registration", "State controlled substances", "Board certificate", "CLIA certificate", "Life support card", "Other"] as const
export type License = { id: string; kind: (typeof LICENSES)[number]; number: string; state?: string; issuer?: string; from: string; to?: string; /** Counts in other states too. */ compact?: boolean }
export const PLACE_KINDS = ["Private office", "Hospital", "Surgery center", "Nursing facility", "Assisted living", "Home office", "Tribal or IHS facility", "Other"] as const
export type PracticePlace = { id: string; name: string; kind: (typeof PLACE_KINDS)[number]; address: Address; phone: string; fax?: string; npi?: string; main?: boolean; hours?: string; /** Step-free, with an accessible exam room. */ access?: boolean; newPatients?: boolean; /** When they first saw patients here. */ from?: string }
export const JOINED = { in: "In network", applied: "Applied", out: "Out of network", ended: "Ended" } as const
export type JoinedPlan = { id: string; insurer: string; payer?: string; state: keyof typeof JOINED; /** The number this insurer gave them, or a PTAN for Medicare. */ number?: string; from?: string; to?: string; /** When they have to prove everything again. */ again?: string; plans?: string; contract?: string; newPatients?: boolean }
export type Liability = { id: string; carrier: string; policy: string; /** In whole cents. */ each: number; total: number; from: string; to: string; kind: "Claims made" | "Occurrence" }
export const PAST = ["School", "Internship", "Residency", "Fellowship", "Work", "Military", "Time off"] as const
export type PastPart = { id: string; kind: (typeof PAST)[number]; name: string; what?: string; place?: string; from: string; /** Leave it out for now. */ to?: string }
export type HospitalRight = { id: string; name: string; kind: "Active" | "Courtesy" | "Consulting" | "Telehealth" | "Transfer agreement"; from?: string }
export const QUESTIONS = {
  license: "Has a license, certificate or DEA registration ever been refused, limited, suspended or given up?", excluded: "Have you ever been kept out of Medicare, Medicaid or another federal program?", crime: "Were you convicted of a felony in the last 10 years, or of a crime about health care, abuse or drugs?",
  hospital: "Has a hospital ever refused, limited or ended your right to treat patients there?", insurer: "Has an insurer ever ended your contract for a reason?", claims: "Has anybody made a malpractice claim against you in the last 10 years?", cover: "Has your liability insurance ever been refused or canceled?", health: "Is there anything that keeps you from doing this work safely, even with support?",
} as const
export type Question = keyof typeof QUESTIONS
export const PAPERS = ["W-9", "State license", "DEA certificate", "Board certificate", "Liability insurance", "Resume", "Voided check or bank letter", "IRS letter (CP-575)", "Photo ID", "Other"] as const
export type Paper = { id: string; kind: (typeof PAPERS)[number]; name: string; on: string; to?: string; href?: string }
export type Specialty = { /** Ten characters that end in X, from the NUCC list. */ code: string; name: string; main?: boolean }
export type ProviderProfile = {
  id: string; kind: "person" | "group"; /** The legal name, as the IRS and NPPES have it. */ name: string; person?: PersonName; otherNames?: string; /** What patients call it. */ trade?: string; born?: string; sex?: Sex; credentials?: string
  npi: string; tax: { id: string; kind: "EIN" | "SSN"; /** True when `id` is only the last four digits, and your server keeps the rest. Best for a browser. */ hidden?: boolean }; specialties: Specialty[]; languages?: string; newPatients?: boolean
  contact: { name: string; role?: string; email: string; phone: string; fax?: string; address: Address }
  /** Where they stand at CAQH. */ caqh?: { id: string; signed?: string; /** 120 days, and 180 in Illinois. */ every?: number }
  licenses: License[]; places: PracticePlace[]; joined: JoinedPlan[]; liability: Liability[]; past: PastPart[]; hospitals: HospitalRight[]; answers: Partial<Record<Question, { yes: boolean; about?: string }>>; papers: Paper[]
  /** Box 33: who gets the money. The address is a street, never a PO box. */
  billing: { name: string; npi: string; address: Address; phone?: string; /** Where paper checks go, when that is another place. */ payTo?: Address; /** Keep only the last four digits here. */ bank?: { name: string; last4: string; kind: "Checking" | "Savings"; confirmed?: string }; accepts?: boolean }
  /** For a clinic: who works there. For a person: the clinic that bills for them. */ members?: { id: string; name: string; npi: string; role: string }[]; group?: { name: string; npi: string; tax: string }
  /** Who may sign for the clinic. */ official?: { name: string; role: string; phone?: string }; supervisor?: { name: string; npi: string }
  signed?: { by: string; on: string }
}
export const emptyProvider = (id: string, kind: ProviderProfile["kind"]): ProviderProfile => { const none = () => ({ street: "", city: "", state: "", zip: "" }); return { id, kind, name: "", npi: "", tax: { id: "", kind: "EIN" }, specialties: [], contact: { name: "", email: "", phone: "", address: none() }, licenses: [], places: [], joined: [], liability: [], past: [], hospitals: [], answers: {}, papers: [], billing: { name: "", npi: "", address: none() } } }

const digits = (s = "") => s.replace(/\D/g, "")
/** Two letters and seven digits, and the last digit fits the others. It says nothing about who has it. */
export function isDea(s: string) { const m = /^[A-Z][A-Z9](\d{7})$/.exec(s.trim().toUpperCase()); if (!m) return false; const d = [...m[1]].map(Number); return (d[0] + d[2] + d[4] + 2 * (d[1] + d[3] + d[5])) % 10 === d[6] }
export const isTaxonomy = (s: string) => /^[0-9A-Z]{9}X$/.test(s.trim().toUpperCase())
export const isPoBox = (s: string) => /\bp\.?\s*o\.?\s*box\b/i.test(s)
/** All but the last four: "Ends in 6789". Show this, never the whole number. */
export const lastFour = (s: string) => (digits(s).length >= 4 ? `Ends in ${digits(s).slice(-4)}` : "Not filled in")
/** When something runs out: null when it doesn't. */
export function runsOut(to: string | undefined, today: string, soon = 90): { days: number; state: "gone" | "soon" | "fine" } | null { if (!to || !isDay(to)) return null; const days = daysBetween(today, to); return { days, state: days < 0 ? "gone" : days <= soon ? "soon" : "fine" } }
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
/** When CAQH wants to hear again that everything is right. */
export const caqhDue = (p: Pick<ProviderProfile, "caqh">) => (p.caqh?.signed && isDay(p.caqh.signed) ? addDays(p.caqh.signed, p.caqh.every ?? 120) : undefined)
/** Times in the past that nothing explains, longer than `days`. Insurers ask about each one. */
export function gaps(past: PastPart[], today: string, days = 90): { from: string; to: string; days: number }[] {
  const all = past.filter((p) => isDay(p.from)).sort((a, b) => a.from.localeCompare(b.from)), out: { from: string; to: string; days: number }[] = []; let end = ""
  for (const p of [...all, { from: today, to: today }]) { if (end && daysBetween(end, p.from) > days) out.push({ from: end, to: p.from, days: daysBetween(end, p.from) }); const to = p.to && isDay(p.to) ? p.to : today; if (to > end) end = to }
  return all.length ? out : []
}
export type ProviderPart = "who" | "licenses" | "billing" | "places" | "joined" | "liability" | "past" | "answers" | "papers"
export type ProviderCheck = { id: string; part: ProviderPart; text: string; ok: boolean; why?: string; /** It works now, and won't for long. */ soon?: boolean }
/** What insurers send an application back for. */
export function checkProvider(p: ProviderProfile, today: string): ProviderCheck[] {
  const out: ProviderCheck[] = [], add = (id: string, part: ProviderPart, text: string, why: string | false | undefined | "", soon?: boolean) => out.push({ id, part, text, ok: !why, ...(why && { why }), ...(why && soon && { soon }) }), person = p.kind === "person", main = p.specialties.filter((s) => s.main), full = (a: Address) => !!a.street.trim() && !!a.city.trim() && /^[A-Z]{2}$/.test(a.state) && /^\d{5}(-?\d{4})?$/.test(a.zip)
  add("name", "who", "Legal name is filled in", !p.name.trim() && "The legal name is missing.")
  add("npi", "who", "NPI is valid", !isNpi(p.npi) && "That is not a valid NPI.")
  add("tax", "billing", "Tax ID fits", digits(p.tax.id).length !== (p.tax.hidden ? 4 : 9) ? "A tax ID has 9 digits." : !person && p.tax.kind === "SSN" && "A clinic uses an EIN, not a Social Security number.")
  add("specialty", "who", "One main specialty", !p.specialties.length ? "A specialty is missing." : p.specialties.some((s) => !isTaxonomy(s.code)) ? "A specialty code has 10 characters and ends in X." : main.length !== 1 && "Choose one as the main one.")
  add("contact", "who", "Insurers can reach you", !/^\S+@\S+\.\S+$/.test(p.contact.email) ? "The email address is missing." : digits(p.contact.phone).length !== 10 ? "A phone number has 10 digits." : !full(p.contact.address) && "The address isn’t complete.")
  if (person) {
    const state = p.licenses.filter((l) => l.kind === "State license"), gone = p.licenses.find((l) => runsOut(l.to, today)?.state === "gone"), soon = p.licenses.find((l) => runsOut(l.to, today)?.state === "soon"), dea = p.licenses.find((l) => l.kind === "DEA registration" && !isDea(l.number))
    add("license", "licenses", "Licenses count today", !state.length ? "A state license is missing." : gone ? `${gone.kind}${gone.state ? ` in ${gone.state}` : ""} has run out.` : dea ? "That DEA number can’t be right." : soon && `${soon.kind} ends in ${runsOut(soon.to, today)!.days} days.`, !!state.length && !gone && !dea)
    const due = caqhDue(p), left = runsOut(due, today, 21); if (p.caqh) add("caqh", "who", "CAQH is signed", !due ? "It was never signed." : left?.state === "gone" ? "It is late. Insurers can’t use it now." : left?.state === "soon" && `Sign it again within ${left.days} days.`, left?.state === "soon")
    const hole = gaps(p.past, today); add("past", "past", "Training and work, without gaps", !p.past.some((x) => x.kind === "School") ? "Your school is missing." : hole.length > 0 && `Nothing explains ${hole[0].days} days before ${hole[0].to}.`)
  }
  const cover = p.liability.filter((l) => l.from <= today && l.to >= today).sort((a, b) => b.to.localeCompare(a.to))[0], ends = cover && runsOut(cover.to, today, 60)
  add("liability", "liability", "Liability insurance counts today", !cover ? "No policy counts today." : ends?.state === "soon" && `It ends in ${ends.days} days.`, !!cover)
  const b = p.billing; add("billing", "billing", "Billing name and address", !b.name.trim() || !isNpi(b.npi) ? "The billing name or its NPI is missing." : !full(b.address) ? "The billing address isn’t complete." : isPoBox(b.address.street) ? "It has to be a street. Put a PO box under where checks go." : digits(b.address.zip).length !== 9 && "Claims want all 9 digits of the ZIP code.")
  add("places", "places", "Places with address and phone", !p.places.length ? "Add where you see patients." : p.places.some((x) => !full(x.address) || digits(x.phone).length !== 10) && "A place isn’t complete.")
  const asked = Object.keys(QUESTIONS) as Question[]; add("answers", "answers", "All questions are answered", asked.some((q) => !p.answers[q]) ? "Some questions are open." : asked.some((q) => p.answers[q]?.yes && !p.answers[q]?.about?.trim()) && "Each yes needs a few words about it.")
  const need: Paper["kind"][] = person ? ["W-9", "State license", "Liability insurance"] : ["W-9", "Liability insurance"], none = need.find((k) => !p.papers.some((x) => x.kind === k && runsOut(x.to, today)?.state !== "gone")); add("papers", "papers", "Papers are here and not too old", none && `${none} is missing or too old.`)
  const again = p.joined.find((j) => j.state === "in" && runsOut(j.again, today)?.state !== "fine" && j.again); if (p.joined.length) add("joined", "joined", "No insurer waits for proof", again && (runsOut(again.again, today)!.state === "gone" ? `${again.insurer} waited for proof since ${again.again}.` : `${again.insurer} wants proof again in ${runsOut(again.again, today)!.days} days.`), again && runsOut(again.again, today)!.state === "soon")
  return out
}
/** How much of it is ready, from 0 to 100. */
export const readiness = (checks: { ok: boolean; soon?: boolean }[]) => (checks.length ? Math.round((checks.filter((c) => c.ok || c.soon).length / checks.length) * 100) : 0)
