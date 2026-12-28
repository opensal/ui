// Writes a claim as an 837P, the file that every US clearinghouse and insurer takes (X12 005010X222A1).
// It covers one plan that pays first. Send test files through your clearinghouse's own checker before any real one.
import { totalOf, type Address, type Claim, type PersonName } from "./claim"

export type Envelope837 = {
  /** Who sends the file. Your clearinghouse gives you these numbers. */ sender: { id: string; qualifier?: string; name: string; contact: string; phone: string }
  receiver: { id: string; qualifier?: string; name: string }
  /** A number of up to nine digits that you never use twice. */ control: number
  /** True sends it as a test. Nobody pays a test. */ test: boolean; /** The clinic's own day and time. */ on: { day: string; time: string }
}
const FILING = { Medicare: "MB", Medicaid: "MC", TRICARE: "CH", CHAMPVA: "VA", "Group health plan": "CI", FECA: "WC", Other: "ZZ" } as const
const RELATED = { Self: "18", Spouse: "01", Child: "19", Other: "G8" } as const
// The signs that separate things can't be inside a value, and accents aren't in the basic set.
const clean = (s = "") => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[*~:^]/g, " ").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim().toUpperCase()
const segment = (...parts: (string | number | undefined)[]) => { const p = parts.map((x) => String(x ?? "")); while (p.length > 1 && !p[p.length - 1]) p.pop(); return p.join("*") }
/** 11050 cents as "110.5", without zeros at the end, as X12 wants it. */
const amount = (cents: number) => String(cents / 100), day = (iso: string) => iso.replace(/-/g, ""), digits = (s = "") => s.replace(/\D/g, ""), dates = (from: string, to?: string) => (to && to !== from ? ["RD8", `${day(from)}-${day(to)}`] : ["D8", day(from)])
const person = (what: string, n: PersonName, ...id: string[]) => segment("NM1", what, "1", clean(n.last), clean(n.first), clean(n.middle), "", "", ...id), group = (what: string, name: string, ...id: string[]) => segment("NM1", what, "2", clean(name).slice(0, 60), "", "", "", "", ...id), at = (a: Address) => [segment("N3", clean(a.street)), segment("N4", clean(a.city), clean(a.state), digits(a.zip))], code = (d: string) => clean(d).replace(/\./g, "")

/** One or more claims as one 837P file. It throws when a claim can't be written, and never leaves something out quietly. */
export function to837P(claims: Claim[], e: Envelope837): string {
  if (!claims.length) throw new Error("There is no claim to send"); if (!Number.isInteger(e.control) || e.control < 1 || e.control > 999_999_999) throw new Error("The control number needs one to nine digits")
  const number = String(e.control).padStart(9, "0"), long = day(e.on.day), time = digits(e.on.time).padStart(4, "0").slice(0, 4), body: string[] = [], add = (...s: string[]) => { body.push(...s) }; let level = 0
  add(segment("BHT", "0019", "00", number, long, time, "CH"), group("41", e.sender.name, "46", clean(e.sender.id)), segment("PER", "IC", clean(e.sender.contact), "TE", digits(e.sender.phone)), group("40", e.receiver.name, "46", clean(e.receiver.id)))
  for (const c of claims) {
    if (c.other) throw new Error("A claim with a second plan can't be written yet"); if (c.outsideLab) throw new Error("A claim for an outside lab can't be written yet"); if (!c.plan.payer) throw new Error("The insurer has no number"); if (!c.lines.length || c.lines.length > 50) throw new Error("A claim needs 1 to 50 services"); if (!c.diagnoses.length || c.diagnoses.length > 12) throw new Error("A claim needs 1 to 12 diagnoses")
    const self = c.insured.relation === "Self", all = c.diagnoses.map(code), main = c.lines[0], accident = c.related.auto || c.related.other, about = [c.related.job && "EM", c.related.auto && "AA", c.related.other && "OA"].filter(Boolean), clinic = ++level
    add(segment("HL", clinic, "", "20", "1"), group("85", c.billing.name, "XX", c.billing.npi), ...at(c.billing.address), segment("REF", c.tax.kind === "EIN" ? "EI" : "SY", digits(c.tax.id))); if (c.billing.phone) add(segment("PER", "IC", clean(c.billing.name).slice(0, 60), "TE", digits(c.billing.phone)))
    const holder = ++level, sharing = c.plan.group && c.plan.group.toUpperCase() !== "NONE" ? clean(c.plan.group) : ""
    add(segment("HL", holder, clinic, "22", self ? "0" : "1"), segment("SBR", "P", self ? "18" : "", sharing, sharing ? "" : clean(c.plan.name), "", "", "", "", FILING[c.plan.kind]), person("IL", c.insured.name, "MI", clean(c.member).replace(/[\s-]/g, "")))
    if (self) add(...at(c.patient.address), segment("DMG", "D8", day(c.patient.born), c.patient.sex || "U"))
    add(group("PR", c.plan.name, "PI", clean(c.plan.payer)))
    if (!self) add(segment("HL", ++level, holder, "23", "0"), segment("PAT", RELATED[c.insured.relation]), person("QC", c.patient.name), ...at(c.patient.address), segment("DMG", "D8", day(c.patient.born), c.patient.sex || "U"))
    add(segment("CLM", clean(c.patient.account), amount(totalOf(c)), "", "", `${main.place}:B:${c.again?.code ?? "1"}`, c.signed.clinicianOn || c.clinician.last ? "Y" : "N", c.acceptsAssignment ? "A" : "C", c.signed.insured ? "Y" : "N", c.signed.patient ? "Y" : "I", "", about.length ? [...about, ...Array(3 - about.length).fill(""), c.related.auto ? clean(c.related.autoState) : ""].join(":").replace(/:+$/, "") : ""))
    if (c.started?.what === "431") add(segment("DTP", "431", "D8", day(c.started.on))); if (accident) { if (c.started?.what !== "439") throw new Error("An accident needs its date in box 14, with 439"); add(segment("DTP", "439", "D8", day(c.started.on))) } if (c.started?.what === "484") add(segment("DTP", "484", "D8", day(c.started.on)))
    if (c.offWork) add(c.offWork.to ? segment("DTP", "314", "RD8", `${day(c.offWork.from)}-${day(c.offWork.to)}`) : segment("DTP", "360", "D8", day(c.offWork.from))); if (c.hospital) { add(segment("DTP", "435", "D8", day(c.hospital.from))); if (c.hospital.to) add(segment("DTP", "096", "D8", day(c.hospital.to))) }
    if (c.paid > 0) add(segment("AMT", "F5", amount(c.paid))); if (c.approval) add(segment("REF", "G1", clean(c.approval))); if (c.again) add(segment("REF", "F8", clean(c.again.original))); if (c.note) add(segment("NTE", "ADD", clean(c.note).slice(0, 80)))
    add(segment("HI", ...all.map((d, i) => `${i ? "ABF" : "ABK"}:${d}`))); if (c.related.codes?.length) add(segment("HI", ...c.related.codes.slice(0, 12).map((x) => `BG:${clean(x)}`)))
    const id = (n?: string) => (n ? ["XX", n] : []); if (c.referring?.role === "DN") add(person("DN", c.referring.name, ...id(c.referring.npi))); if (main.npi !== c.billing.npi) add(person("82", c.clinician, "XX", main.npi))
    // Only when it isn't where the bill comes from.
    if (c.place.name && clean(c.place.address.street) !== clean(c.billing.address.street)) add(group("77", c.place.name, ...id(c.place.npi)), ...at(c.place.address)); if (c.referring?.role === "DQ") add(person("DQ", c.referring.name, ...id(c.referring.npi)))
    c.lines.forEach((l, i) => {
      const points = l.diagnoses.map((d) => all.indexOf(code(d)) + 1); if (!points.length || points.length > 4 || points.includes(0)) throw new Error(`Line ${i + 1} needs one to four diagnoses from the claim`)
      if (l.npi !== main.npi) throw new Error("One claim has one clinician. Split it.")
      add(segment("LX", i + 1), segment("SV1", ["HC", clean(l.code), ...(l.modifiers ?? []).slice(0, 4).map(clean)].join(":"), amount(l.charge), "UN", l.units, l.place === main.place ? "" : l.place, "", points.join(":"), "", l.emergency ? "Y" : "", "", l.screening ? "Y" : ""), segment("DTP", "472", ...dates(l.from, l.to))); if (c.referring?.role === "DK") add(person("DK", c.referring.name, ...id(c.referring.npi)))
    })
  }
  const pad = (s: string, n: number) => clean(s).padEnd(n).slice(0, n), sender = e.sender.qualifier ?? "ZZ", receiver = e.receiver.qualifier ?? "ZZ"
  return [`ISA*00*${" ".repeat(10)}*00*${" ".repeat(10)}*${sender}*${pad(e.sender.id, 15)}*${receiver}*${pad(e.receiver.id, 15)}*${long.slice(2)}*${time}*^*00501*${number}*0*${e.test ? "T" : "P"}*:`, segment("GS", "HC", clean(e.sender.id), clean(e.receiver.id), long, time, String(e.control), "X", "005010X222A1"), "ST*837*0001*005010X222A1", ...body, segment("SE", body.length + 2, "0001"), segment("GE", 1, String(e.control)), segment("IEA", 1, number)].map((s) => `${s}~\n`).join("")
}
