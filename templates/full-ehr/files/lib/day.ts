// Days as the clinic sees them, whatever the time zone of the server is.
const ZONE = "America/New_York"
const ISO = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }), CLOCK = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit" })
const SHORT = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }), LONG = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }), WEEKDAY = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" })
const noon = (iso: string) => new Date(`${iso}T12:00:00Z`)
export const isoToday = () => ISO.format(new Date())
export const clinicClock = () => CLOCK.format(new Date())
/** "Dec 28" */ export const shortDay = (iso: string) => SHORT.format(noon(iso))
/** "Dec 28, 2026" */ export const longDay = (iso: string) => LONG.format(noon(iso))
/** "Monday, December 28" */ export const weekDay = (iso: string) => WEEKDAY.format(noon(iso))
export const addDays = (iso: string, days: number) => { const d = noon(iso); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10) }
/** "Mar 14, 1968" as "1968-03-14". Null when it isn't a day. */
export function isoOf(words: string) { const d = new Date(`${words} 12:00 UTC`); return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10) }
