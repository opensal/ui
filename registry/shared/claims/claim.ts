// A professional claim in plain words, that belongs to no insurer and no clearinghouse.
// Your records become this once. From here it becomes the CMS-1500 form, an 837P file, a FHIR Claim, or anything a map can say.

export type Address = { street: string; city: string; /** Two letters. */ state: string; zip: string }
export type PersonName = { last: string; first: string; middle?: string }
export type Sex = "M" | "F" | ""
export const COVERAGE = ["Medicare", "Medicaid", "TRICARE", "CHAMPVA", "Group health plan", "FECA", "Other"] as const
export type CoverageKind = (typeof COVERAGE)[number]
export const RELATION = ["Self", "Spouse", "Child", "Other"] as const
export type Relation = (typeof RELATION)[number]
/** One service. Money is in whole cents, and days look like 2026-12-28. */
export type ClaimLine = {
  from: string; /** Leave it out for one day. */ to?: string; /** Two digits: 11 is the office, 10 a video visit at home, 02 a video visit elsewhere. */ place: string; code: string; modifiers?: string[]
  /** Up to four, the most important first. Each one is also in `diagnoses`. */ diagnoses: string[]
  charge: number; units: number; emergency?: boolean; /** Box 24H. */ screening?: boolean; /** The NPI of who gave the care. */ npi: string
}
export type Claim = {
  /** Box 1, 11 and 11c. `payer` is the number of the insurer at your clearinghouse. */
  plan: { kind: CoverageKind; name: string; payer?: string; address?: string; group?: string }
  /** Box 1a, as on the card. */ member: string
  /** `account` is your own number for this claim. It comes back with every answer, so keep it different for each one. */
  patient: { name: PersonName; born: string; sex: Sex; address: Address; phone?: string; account: string }
  /** Who holds the plan. */ insured: { relation: Relation; name: PersonName; born: string; sex: Sex; address: Address; phone?: string; /** Box 11b. */ otherId?: string }
  /** A second plan that may pay, box 9 and 11d. */ other?: { name: PersonName; policy: string; plan: string }
  related: { job: boolean; auto: boolean; autoState?: string; other: boolean; /** Box 10d. */ codes?: string[] }
  /** What boxes 12, 13 and 31 say, and when it was signed. */ signed: { patient: string; patientOn?: string; insured: string; clinicianOn?: string }
  /** Box 14. 431 is when it started, 484 the last period, 439 an accident. */ started?: { on: string; what: "431" | "484" | "439" }
  /** Box 15, with the qualifier of the form. */ otherDate?: { on: string; what: string }
  offWork?: { from: string; to?: string }; hospital?: { from: string; to?: string }
  /** Box 17. DN referred, DK ordered, DQ supervised. */ referring?: { role: "DN" | "DK" | "DQ"; name: PersonName; npi?: string; otherId?: string }
  /** Box 19. */ note?: string; /** Box 20, only when an outside lab was paid. */ outsideLab?: { charge: number }
  /** ICD-10-CM without the dot, the main reason first. Up to twelve. */ diagnoses: string[]
  /** 7 replaces an earlier claim and 8 cancels it. `original` is the insurer's number for that one. */ again?: { code: "7" | "8"; original: string }
  approval?: string; lines: ClaimLine[]
  tax: { id: string; kind: "EIN" | "SSN" }; acceptsAssignment: boolean; /** Box 29, what the patient paid. */ paid: number
  /** Box 31. */ clinician: PersonName
  /** Box 32. */ place: { name: string; address: Address; npi?: string; otherId?: string }
  /** Box 33, who gets the money. */ billing: { name: string; address: Address; phone?: string; npi: string; otherId?: string }
}
export const totalOf = (c: Pick<Claim, "lines">) => c.lines.reduce((t, l) => t + l.charge, 0)
/** True for a number that can be an NPI: ten digits, and the last one fits the others. It says nothing about who has it. */
export function isNpi(n: string) { if (!/^[12]\d{9}$/.test(n)) return false; return [...`80840${n}`].reverse().reduce((t, d, i) => { const x = Number(d) * (i % 2 ? 2 : 1); return t + (x > 9 ? x - 9 : x) }, 0) % 10 === 0 }
export const isDay = (s: string) => { const d = new Date(`${s}T12:00:00Z`); return /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s }
const nobody = (): PersonName => ({ last: "", first: "" }), nowhere = (): Address => ({ street: "", city: "", state: "", zip: "" })
/** An empty claim, for a form that somebody fills in by hand. */
export const emptyClaim = (): Claim => ({ plan: { kind: "Group health plan", name: "" }, member: "", patient: { name: nobody(), born: "", sex: "", address: nowhere(), account: "" }, insured: { relation: "Self", name: nobody(), born: "", sex: "", address: nowhere() }, related: { job: false, auto: false, other: false }, signed: { patient: "", insured: "" }, diagnoses: [], lines: [], tax: { id: "", kind: "EIN" }, acceptsAssignment: true, paid: 0, clinician: nobody(), place: { name: "", address: nowhere() }, billing: { name: "", address: nowhere(), npi: "" } })

// ------------------------------------------------------------ maps
/** Turns a claim into what a service takes. `with` is what the claim itself doesn't know, such as a control number. */
export type ClaimMap<Theirs, With = void> = { name: string; to: (claim: Claim, extra: With) => Theirs; /** And back, when the service can give claims. */ from?: (theirs: Theirs) => Claim }
/** Writes a map for a service that isn't here yet. It only checks the types. */
export const claimMap = <Theirs, With = void>(map: ClaimMap<Theirs, With>) => map
type Fields<T> = T extends readonly unknown[] ? never : T extends object ? { [K in keyof T & string]-?: K | `${K}.${Fields<NonNullable<T[K]>>}` }[keyof T & string] : never
/** Every place in a claim, such as "patient.name.last". Your editor suggests them. */
export type ClaimField = Fields<Claim>
export const read = (from: unknown, path: string) => path.split(".").reduce<unknown>((o, k) => (typeof o === "object" && o !== null && Object.hasOwn(o, k) ? (o as Record<string, unknown>)[k] : undefined), from)
export function write(to: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split("."), last = keys.pop()!
  // A field name from outside may never reach the prototype.
  if ([...keys, last].some((k) => k === "__proto__" || k === "constructor" || k === "prototype")) throw new Error("No such field")
  let o = to; for (const k of keys) { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k] as Record<string, unknown> }
  o[last] = value
}
/** Fills a claim from your own record. On the left our field, on the right yours: its path, or a function. What is missing stays empty. */
export function fillClaim<Record_>(record: Record_, fields: { [F in ClaimField]?: string | ((record: Record_) => unknown) }): Claim {
  const claim = emptyClaim()
  for (const [field, get] of Object.entries(fields) as [string, string | ((r: Record_) => unknown)][]) { const v = typeof get === "function" ? get(record) : read(record, get); if (v !== undefined && v !== null) write(claim as unknown as Record<string, unknown>, field, v) }
  return claim
}
/** The other way: their field on the left, ours on the right. Empty fields are left out. */
export function mapClaim<Theirs = Record<string, unknown>>(claim: Claim, fields: Record<string, ClaimField | ((claim: Claim) => unknown)>): Theirs {
  const out: Record<string, unknown> = {}
  for (const [field, get] of Object.entries(fields)) { const v = typeof get === "function" ? get(claim) : read(claim, get); if (v !== undefined && v !== "") write(out, field, v) }
  return out as Theirs
}
