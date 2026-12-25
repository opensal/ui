// Calendar maths on plain dates like "2026-12-24". A plain date has no time zone, so a birthday can't move by a day.
export type PlainDate = string
const DAY = 86_400_000
const ms = (d: PlainDate) => Date.parse(`${d}T00:00:00Z`)
const plain = (t: number): PlainDate => new Date(t).toISOString().slice(0, 10)

export const isPlainDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(ms(d)) && plain(ms(d)) === d
export const addDays = (d: PlainDate, days: number) => plain(ms(d) + days * DAY)
/** Both ends count, so one day is 1. */
export const daysBetween = (from: PlainDate, to: PlainDate) => Math.round((ms(to) - ms(from)) / DAY) + 1
export const weekday = (d: PlainDate) => new Date(ms(d)).getUTCDay()
export const monthOf = (d: PlainDate) => d.slice(0, 7)
export function addMonths(month: string, by: number) {
  const [y, m] = month.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7)
}
/** Today where the person is, not in UTC. */
export function today(now = new Date()): PlainDate {
  return plain(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
}
const part = (d: PlainDate, options: Intl.DateTimeFormatOptions, locale: string) => new Date(ms(d)).toLocaleDateString(locale, { ...options, timeZone: "UTC" })
/** "5 Jan 2027". The month is a word, so day and month never swap. */
export const formatDate = (d: PlainDate, locale = "en-US") => `${Number(d.slice(8))} ${part(d, { month: "short" }, locale)} ${d.slice(0, 4)}`
export const formatLong = (d: PlainDate, locale = "en-US") => `${part(d, { weekday: "long" }, locale)} ${Number(d.slice(8))} ${part(d, { month: "long" }, locale)} ${d.slice(0, 4)}`
export const formatMonth = (month: string, locale = "en-US") => `${part(`${month}-01`, { month: "long" }, locale)} ${month.slice(0, 4)}`
export const monthNames = (locale = "en-US") => Array.from({ length: 12 }, (_, i) => part(`2026-${String(i + 1).padStart(2, "0")}-01`, { month: "long" }, locale))
/** Monday first by default. 0 is Sunday. */
export function weekdayNames(firstDay = 1, locale = "en-US") {
  return Array.from({ length: 7 }, (_, i) => { const d = addDays("2026-11-01", (firstDay + i) % 7); return { short: part(d, { weekday: "short" }, locale).slice(0, 2), long: part(d, { weekday: "long" }, locale) } })
}
/** The month's days, with null for the blanks before the 1st. */
export function monthDays(month: string, firstDay = 1): (PlainDate | null)[] {
  const first = `${month}-01`, lead = (weekday(first) - firstDay + 7) % 7, count = daysBetween(first, addDays(`${addMonths(month, 1)}-01`, -1))
  return [...Array.from({ length: lead }, () => null), ...Array.from({ length: count }, (_, i) => addDays(first, i))]
}
/** Whole years, or null when the date isn't a real past date. */
export function ageOn(birth: PlainDate, on: PlainDate): number | null {
  if (!isPlainDate(birth) || birth > on || birth < "1900-01-01") return null
  return Number(on.slice(0, 4)) - Number(birth.slice(0, 4)) - (on.slice(5) < birth.slice(5) ? 1 : 0)
}
