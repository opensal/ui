// Money is kept in cents, as whole numbers, so nothing is lost to rounding.
import type { Invoice } from "./billing"

export const money = (cents: number) => `${cents < 0 ? "−" : ""}$${(Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
/** Without cents, for a headline. */
export const dollars = (cents: number) => `$${Math.round(cents / 100).toLocaleString("en-US")}`
/** What somebody typed, such as "$1,250.50". Null when it isn't an amount. */
export function toCents(words: string) { const t = words.replace(/[$,\s]/g, ""); if (!/^\d{1,7}(\.\d{0,2})?$/.test(t)) return null; const [d, c = ""] = t.split("."); return Number(d) * 100 + Number(c.padEnd(2, "0")) }
export const plain = (cents: number) => (cents / 100).toFixed(2)
const part = (cents: number, percent: number) => Math.round((cents * Math.round(percent * 100)) / 10000)

export const lineTotal = (l: Invoice["lines"][number]) => { const all = l.price * l.quantity; return all - part(all, l.off) }
/** Every amount on an invoice. The screen and the server both use this one, so they can't disagree. */
export function amounts(i: Pick<Invoice, "lines" | "discount" | "tax" | "insuranceFirst" | "insurancePart" | "payments" | "takenOff" | "copay">) {
  const services = i.lines.reduce((t, l) => t + l.price * l.quantity, 0), afterLines = i.lines.reduce((t, l) => t + lineTotal(l), 0), off = part(afterLines, i.discount), tax = part(afterLines - off, i.tax), total = afterLines - off + tax
  const own = i.copay === null ? total : "percent" in i.copay ? part(total, i.copay.percent) : Math.min(total, i.copay.cents), insurance = i.insurancePart ?? (i.insuranceFirst ? total - own : 0), paid = i.payments.reduce((t, p) => t + p.amount, 0)
  return { services, linesOff: services - afterLines, off, tax, total, insurance, paid, takenOff: i.takenOff, due: Math.max(0, total - insurance - paid - i.takenOff) }
}
/** A copay as the plan writes it: "$25" or "20%". Null when nobody knows it. */
export const copayOf = (words: string): Invoice["copay"] => { const p = /^(\d{1,3})%/.exec(words), c = toCents(words.split(" ")[0]); return p ? { percent: Number(p[1]) } : c === null ? null : { cents: c } }
