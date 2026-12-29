// How the insurance screens write days, money and addresses, on the web and on phones.
import type { Address } from "../claims/claim"

export const usDate = (d?: string, none = "Not filled in") => (d && /^\d{4}-\d\d-\d\d$/.test(d) ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : none)
export const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents % 100 ? 2 : 0 })
export const oneLine = (a?: Address) => (a?.street || a?.city ? [a.street, a.city, [a.state, a.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "")
export const toCents = (s: string) => { const n = s.replace(/[$,\s]/g, ""); return /^\d{1,9}(\.\d{1,2})?$/.test(n) ? Math.round(Number(n) * 100) : null }
let count = 0
/** A name for something new on the screen. Your server gives it its own when it keeps it. A phone may have no `crypto`. */
export const newId = () => `n${(globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${(++count).toString(36)}${Math.random().toString(36).slice(2, 8)}`).replace(/-/g, "").slice(-12)}`
