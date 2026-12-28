// What a person is insured with, in plain words that belong to no insurer and no clearinghouse.
import { isDay, type Address, type CoverageKind, type PersonName, type Relation, type Sex } from "../claims/claim"

export const PLAN_TYPES = ["PPO", "HMO", "EPO", "POS", "High deductible", "Indemnity", "Medicare Part A and B", "Medicare Part B", "Medicare Advantage", "Medigap", "Medicaid", "Medicaid managed care", "CHIP", "TRICARE", "Marketplace", "Workers’ compensation", "Auto or no-fault", "Other"] as const
export type PlanType = (typeof PLAN_TYPES)[number]
export type Network = "in" | "out"
/** An amount of the plan for one person or the family, in whole cents. Leave out `left` when the insurer didn't say. */
export type PlanAmount = { scope: "person" | "family"; network: Network; total: number; left?: number }
/** What a kind of care costs, in the insurer's words, such as "$25 copay" or "20% after the deductible". */
export type CareCost = { care: string; in?: string; out?: string; approval?: "needed" | "not needed"; note?: string }
export type CareLimit = { care: string; total: number; used?: number; /** Such as "visits a year". */ unit: string }
/** What the insurer answered, and when. An answer is never a promise to pay. */
export type Benefits = {
  /** Such as 2026-12-28. */ on: string; at?: string; state: "active" | "inactive" | "no answer"
  deductible: PlanAmount[]; most: PlanAmount[]; costs: CareCost[]; limits: CareLimit[]
  /** The family doctor the plan has on file. */ doctor?: string; /** Other insurers this one knows about. */ others?: string[]
  /** Who looks after a part of the plan, such as mental health. */ partners?: { care: string; name: string; phone?: string }[]
  messages?: string[]; /** Why there is no answer. */ why?: string; reference?: string
}
export type Approval = { id: string; number: string; care: string; codes?: string; state: "approved" | "asked" | "refused"; from: string; to: string; allowed?: number; used?: number; unit?: string; kind: "Approval" | "Referral"; by?: string }
export const PERMISSIONS = { assign: { name: "Pay the clinic directly", detail: "Box 13 of the claim form" }, release: { name: "Share what a claim needs", detail: "Box 12 of the claim form" }, costs: { name: "Pay what the plan doesn’t", detail: "Copays, deductibles and care the plan leaves out" } } as const
export type Permission = keyof typeof PERMISSIONS
export type Coverage = {
  id: string; /** 1 pays first. */ order: number; kind: CoverageKind; type: PlanType; insurer: string; /** The insurer's number at your clearinghouse. */ payer?: string; plan: string
  /** Exactly as on the card. */ member: string; group?: string; groupName?: string; from: string; to?: string; cobra?: boolean; network?: Network
  holder: { relation: Relation; name: PersonName; born: string; sex: Sex; address: Address; phone?: string; employer?: string; /** Their own number, when the card shows another one. */ member?: string }
  phones?: { members?: string; clinics?: string; approvals?: string }; claims?: { address: Address; days?: number }
  /** For the pharmacy, from the card. */ rx?: { bin?: string; pcn?: string; group?: string; id?: string }
  /** Pictures of the card. Give addresses only the signed-in clinic can open. */ card?: { front?: string; back?: string; on?: string }
  permissions: Partial<Record<Permission, { on: string; by: string }>>; approvals: Approval[]; benefits?: Benefits; notes?: string
}
export type InsuredPatient = { id: string; name: PersonName; born: string; sex: Sex; address: Address; phone?: string }
export type InsuranceProfile = { patient: InsuredPatient; coverages: Coverage[]; /** The Medicare questions, when somebody has Medicare. */ first?: MedicareAnswers }

const nobody = { last: "", first: "" }, nowhere = { street: "", city: "", state: "", zip: "" }
/** A plan to fill in. The patient holds it until somebody says otherwise. */
export const emptyCoverage = (id: string, order: number, p: InsuredPatient): Coverage => ({ id, order, kind: "Group health plan", type: "PPO", insurer: "", plan: "", member: "", from: "", holder: heldBy(p), permissions: {}, approvals: [] })
export const heldBy = (p: InsuredPatient): Coverage["holder"] => ({ relation: "Self", name: { ...p.name }, born: p.born, sex: p.sex, address: { ...p.address }, ...(p.phone && { phone: p.phone }) })
export const heldByOther = (): Coverage["holder"] => ({ relation: "Spouse", name: { ...nobody }, born: "", sex: "", address: { ...nowhere } })
export const inOrder = (all: Coverage[]) => [...all].sort((a, b) => a.order - b.order)
export const RANK = ["Pays first", "Pays second", "Pays third"], rankOf = (n: number) => RANK[n - 1] ?? `Pays number ${n}`
export const fullName = (n: PersonName) => [n.first, n.middle, n.last].filter(Boolean).join(" ")
/** Whether the dates say the plan counts on a day. The insurer may still say no. */
export const counts = (c: Pick<Coverage, "from" | "to">, day: string) => (!c.from || c.from <= day) && (!c.to || c.to >= day)
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000)
/** A Medicare number has 11 characters, and each place takes only some letters or digits. S, L, O, I, B and Z are never used. */
export const isMedicareNumber = (s: string) => /^[1-9][AC-HJKMNP-RT-Y][AC-HJKMNP-RT-Y0-9]\d[AC-HJKMNP-RT-Y][AC-HJKMNP-RT-Y0-9]\d[AC-HJKMNP-RT-Y]{2}\d{2}$/.test(s.replace(/[\s-]/g, "").toUpperCase())
export const needsMedicareNumber = (c: Pick<Coverage, "kind" | "type">) => c.kind === "Medicare" && c.type !== "Medicare Advantage"

// ------------------------------------------------------------ checks
/** `part` is the section of the profile that puts it right. */
export type InsuranceCheck = { id: string; part: "plan" | "holder" | "benefits" | "order" | "approvals" | "permissions" | "card"; text: string; ok: boolean; why?: string }
/** What to put right before a visit. `days` is how old an answer of the insurer may be. */
export function checkCoverage(c: Coverage, { today, days = 30 }: { today: string; days?: number }): InsuranceCheck[] {
  const out: InsuranceCheck[] = [], add = (id: string, part: InsuranceCheck["part"], text: string, why: string | false | undefined | "") => out.push({ id, part, text, ok: !why, ...(why && { why }) }), h = c.holder, b = c.benefits, old = b ? daysBetween(b.on, today) : 0
  add("plan", "plan", "Insurer and plan are filled in", !c.insurer.trim() ? "The insurer is missing." : !c.payer?.trim() && "Its number for electronic claims is missing.")
  add("member", "plan", "Member number looks right", !c.member.trim() ? "The member number is missing." : needsMedicareNumber(c) && !isMedicareNumber(c.member) && "A Medicare number has 11 letters and digits, such as 1EG4-TE5-MK73.")
  add("dates", "plan", "The plan counts today", !isDay(c.from) ? "The first day is missing." : c.to && c.to < c.from ? "It ends before it starts." : !counts(c, today) && (c.from > today ? "It hasn’t started yet." : "It has ended."))
  add("holder", "holder", "We know who holds the plan", !h.name.last.trim() || !h.name.first.trim() ? "Their name is missing." : !isDay(h.born) || h.born > today ? "Their birth date is missing or wrong." : !h.sex ? "The sex on their plan is missing." : (!h.address.street.trim() || !h.address.city.trim() || !/^[A-Z]{2}$/.test(h.address.state) || !/^\d{5}(-?\d{4})?$/.test(h.address.zip)) && "Their address isn’t complete.")
  add("answer", "benefits", "The insurer said it is active", !b ? "Nobody asked the insurer yet." : b.state === "inactive" ? "The insurer says it is not active." : b.state === "no answer" ? (b.why ?? "The insurer gave no answer.") : old > days && `The last answer is ${old} days old.`)
  add("card", "card", "Both sides of the card are here", !c.card?.front ? "The front is missing." : !c.card.back && "The back is missing.")
  add("permissions", "permissions", "Permissions are signed", (["assign", "release"] as const).some((k) => !c.permissions[k]) && "Box 12 and 13 of the claim need a signature on file.")
  const near = c.approvals.find((a) => a.state === "approved" && a.to >= today && ((a.allowed !== undefined && a.used !== undefined && a.allowed - a.used <= 1) || daysBetween(today, a.to) <= 14))
  if (c.approvals.length) add("approvals", "approvals", "Approvals have room left", near && `${near.kind} ${near.number} ${near.allowed !== undefined && near.used !== undefined && near.allowed - near.used <= 1 ? (near.allowed <= near.used ? "is used up" : "has one left") : "ends soon"}.`)
  return out
}

// ------------------------------------------------------------ who pays first
/**
 * The questions Medicare wants a clinic to ask, shortened from the model questions in the Medicare Secondary Payer Manual, chapter 3, section 20.2.1.
 * `size` is the size of the employer behind the group plan. For ESRD, `months` is how long Medicare for it has counted.
 */
export type MedicareAnswers = {
  blackLung?: boolean; work?: boolean; accident?: boolean
  because?: "age" | "disability" | "kidneys"; group?: boolean; /** The plan comes from work somebody does now, their own or their family's. */ working?: boolean; size?: "under 20" | "20 to 99" | "100 or more"; months?: number; on?: string; by?: string
}
export type PaysFirst = { first: "Medicare" | "Group plan" | "Black lung program" | "Workers’ compensation" | "Accident insurer"; /** Only for care of that illness or injury. */ only?: boolean; why: string }
/** Who pays first, or null while a question is open. It is a guide: a person decides. */
export function whoPaysFirst(a: MedicareAnswers): PaysFirst[] | null {
  if (a.blackLung === undefined || a.work === undefined || a.accident === undefined) return null
  const out: PaysFirst[] = []
  if (a.blackLung) out.push({ first: "Black lung program", only: true, why: "It pays for care of black lung disease." })
  if (a.work) out.push({ first: "Workers’ compensation", only: true, why: "It pays for the injury or illness from work." })
  if (a.accident) out.push({ first: "Accident insurer", only: true, why: "It pays for care after the accident." })
  if (!a.because || a.group === undefined) return null
  const medicare = (why: string): PaysFirst[] => [...out, { first: "Medicare", why }], plan = (why: string): PaysFirst[] => [...out, { first: "Group plan", why }]
  if (!a.group) return medicare("There is no group plan.")
  if (a.because === "kidneys") return a.months === undefined ? null : a.months < 30 ? plan("With kidney failure the group plan pays first for 30 months.") : medicare("The 30 months with kidney failure are over.")
  if (a.working === undefined) return null
  if (!a.working) return medicare("The group plan doesn’t come from work somebody does now.")
  if (!a.size) return null
  if (a.because === "age") return a.size === "under 20" ? medicare("The employer has fewer than 20 people.") : plan("The employer has 20 people or more.")
  return a.size === "100 or more" ? plan("The employer has 100 people or more.") : medicare("The employer has fewer than 100 people.")
}
/** For a child on the plans of both parents: the plan of the parent whose birthday comes first in the year pays first. A court order goes before this. */
export function birthdayRule(a: string, b: string): "first" | "second" | "same" { const x = a.slice(5), y = b.slice(5); return x === y ? "same" : x < y ? "first" : "second" }
