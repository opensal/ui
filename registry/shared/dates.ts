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

// ---- Typing a date ----
/** The order somebody writes a date in. Americans put the month first. */
export type DateOrder = "mdy" | "dmy" | "ymd"
export function dateOrder(locale = "en-US"): DateOrder {
  const at = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(0)).map((p) => p.type[0]).filter((t) => "mdy".includes(t)).join("")
  return at === "dmy" || at === "ymd" ? at : "mdy"
}
export const datePattern = (order: DateOrder) => ({ mdy: "MM/DD/YYYY", dmy: "DD/MM/YYYY", ymd: "YYYY/MM/DD" })[order]
export const typedDate = (d: PlainDate | null | undefined, order: DateOrder) => (d && isPlainDate(d) ? [...order].map((c) => (c === "y" ? d.slice(0, 4) : c === "m" ? d.slice(5, 7) : d.slice(8))).join("/") : "")
const sizeOf = (c: string) => (c === "y" ? 4 : 2), pad = (n: string, size: number) => (n && size === 2 ? n.padStart(2, "0") : n)
/** What the box shows after a key: the slashes come by themselves, and a 3 for March becomes 03/. Words such as "14 mar 1968" stay as they are. */
export function typeDate(before: string, text: string, order: DateOrder): string {
  const whole = text.trim().match(/^(\d{4})\D(\d{1,2})\D(\d{1,2})(?:T.*)?$/)
  if (whole && (text.length > before.length + 1 || whole[3].length === 2)) return typedDate(`${whole[1]}-${pad(whole[2], 2)}-${pad(whole[3], 2)}`, order) || [...order].map((c) => (c === "y" ? whole[1] : pad(whole[c === "m" ? 2 : 3], 2))).join("/")
  if (/\p{L}/u.test(text)) return text.slice(0, 30)
  const sizes = [...order].map(sizeOf), given = text.split(/\D+/)
  if (given.length === 3 && given.every(Boolean)) return given.map((p, i) => (i < 2 ? pad(p, sizes[i]) : p).slice(0, sizes[i])).join("/")
  if (text.length < before.length) return text.replace(/[^\d/]/g, "")
  const parts = [""]
  for (const c of text) {
    const i = parts.length - 1
    if (/\d/.test(c)) { if (parts[i].length < sizes[i]) parts[i] += c; else if (i < 2) parts.push(c) }
    else if (parts[i] && i < 2) { parts[i] = pad(parts[i], sizes[i]); parts.push("") }
  }
  const i = parts.length - 1, full = parts[i].length === sizes[i], only = parts[i].length === 1 && ((order[i] === "m" && +parts[i] > 1) || (order[i] === "d" && +parts[i] > 3))
  if (i < 2 && (full || only)) { parts[i] = pad(parts[i], sizes[i]); parts.push("") }
  return parts.join("/")
}
type Limits = { order: DateOrder; today: PlainDate; min?: PlainDate; max?: PlainDate; locale?: string }
/** The date in what somebody typed, or an empty string. When they are `done`, 68 can be 1968. */
export function readDate(text: string, { order, today: now, max, locale }: Limits, done = false): PlainDate | "" {
  const words = text.trim().toLowerCase(), near: Record<string, number> = { today: 0, yesterday: -1, tomorrow: 1 }
  if (words in near) return addDays(now, near[words])
  let y = "", m = "", d = ""
  const name = words.match(/\p{L}{3,}/u)?.[0]
  if (name) {
    const at = monthNames(locale).findIndex((n) => n.toLowerCase().startsWith(name)), rest = words.match(/\d+/g) ?? []
    if (at < 0 || rest.length !== 2) return ""
    m = String(at + 1); [d, y] = rest[0].length === 4 ? [rest[1], rest[0]] : rest
  } else { const p = words.split(/\D+/); if (p.length !== 3) return ""; [...order].forEach((c, i) => { if (c === "y") y = p[i]; else if (c === "m") m = p[i]; else d = p[i] }) }
  if (done && y.length === 2) {
    // A birth year is in the past. Any other year is near today.
    const last = max ? +max.slice(0, 4) : +now.slice(0, 4) + 30
    y = String(last - ((last - +y) % 100 + 100) % 100)
  }
  const date = `${y}-${pad(m, 2)}-${pad(d, 2)}`
  return y.length === 4 && isPlainDate(date) ? date : ""
}
/** What is wrong with a typed date, in words, or nothing. While somebody still types, half a date is not wrong. */
export function dateProblem(text: string, limits: Limits, done = false): string {
  const { order, min, max, locale } = limits, date = readDate(text, limits, done)
  if (date) return min && date < min ? `Not before ${formatDate(min, locale)}` : max && date > max ? `Not after ${formatDate(max, locale)}` : ""
  if (!text.trim()) return ""
  const p = text.split(/\D+/), at = (c: string) => p[order.indexOf(c)] ?? "", m = +at("m"), d = +at("d"), whole = !/\p{L}/u.test(text) && p.length === 3 && at("y").length === 4
  if (!whole) return done ? `Finish the date, like ${typedDate("1968-03-14", order)}` : ""
  if (m < 1 || m > 12) return `There is no month ${m}.${order === "mdy" && m <= 31 ? " The month comes first." : order === "dmy" ? " The day comes first." : ""}`
  const month = `${at("y")}-${pad(at("m"), 2)}`
  return d < 1 ? "There is no day 0." : /^[12]\d{3}/.test(month) ? `${formatMonth(month, locale)} has ${monthDays(month).filter(Boolean).length} days.` : "Check the year."
}
/** "Fri, 20 Nov" */
export const formatDay = (d: PlainDate, locale = "en-US") => `${part(d, { weekday: "short" }, locale)}, ${Number(d.slice(8))} ${part(d, { month: "short" }, locale)}`
/** "14 March 1968" */
export const formatWords = (d: PlainDate, locale = "en-US") => `${Number(d.slice(8))} ${part(d, { month: "long" }, locale)} ${d.slice(0, 4)}`
/** An age the way a clinic says it: 5 days, 7 weeks, 14 months, 58 years. Nothing when it isn't a real past date. */
export function ageWords(birth: PlainDate, on: PlainDate): string {
  const years = ageOn(birth, on); if (years === null) return ""
  const days = daysBetween(birth, on) - 1, months = (+on.slice(0, 4) - +birth.slice(0, 4)) * 12 + +on.slice(5, 7) - +birth.slice(5, 7) - (on.slice(8) < birth.slice(8) ? 1 : 0)
  const [n, word] = years >= 2 ? [years, "year"] : months >= 3 ? [months, "month"] : days >= 14 ? [Math.floor(days / 7), "week"] : [days, "day"]
  return `${n} ${word}${n === 1 ? "" : "s"}`
}
/** The years to choose from, in tens. */
export function decades(from: number, to: number): { name: string; years: number[] }[] {
  return Array.from({ length: Math.floor(to / 10) - Math.floor(from / 10) + 1 }, (_, i) => { const start = (Math.floor(from / 10) + i) * 10; return { name: `${start}s`, years: Array.from({ length: 10 }, (_, k) => start + k).filter((y) => y >= from && y <= to) } })
}
