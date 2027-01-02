import { addDays, today as onThisDevice, weekday } from "@/components/opensal/shared/dates"
import { formatTime as clock } from "@/components/opensal/shared/times"

/** A day is "2027-01-20" and a time is "09:40", both in the clinic's own time. Your server sends them like that. */
export type Day = string

const set = process.env.EXPO_PUBLIC_TODAY
/** Today. Set EXPO_PUBLIC_TODAY to try the app on another day. */
export const today = (): Day => set || onThisDevice()
export const inDays = (n: number, from = today()) => addDays(from, n)
/** How many days from today. Yesterday is -1. */
export const daysFrom = (d: Day) => Math.round((Date.parse(d) - Date.parse(today())) / 86_400_000)
export const isWeekend = (d: Day) => weekday(d) === 0 || weekday(d) === 6

const say = (d: Day, o: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", ...o })
/** "Wed" */
export const shortWeekday = (d: Day) => say(d, { weekday: "short" })
/** "Wednesday" */
export const longWeekday = (d: Day) => say(d, { weekday: "long" })
/** "Jan" */
export const shortMonth = (d: Day) => say(d, { month: "short" })
/** "Jan 20" */
export const monthDay = (d: Day) => say(d, { month: "short", day: "numeric" })
/** "Wed, Jan 20" */
export const dayWords = (d: Day) => say(d, { weekday: "short", month: "short", day: "numeric" })
/** "January 8, 2027" */
export const longDay = (d: Day) => say(d, { month: "long", day: "numeric", year: "numeric" })
/** "Wed, Jan 20 at 9:00 AM", or "Today at 2:10 PM" */
export const whenWords = (d: Day, time: string) => `${daysFrom(d) === 0 ? "Today" : dayWords(d)} at ${formatTime(time)}`
/** "Today", "Tomorrow", "In 9 days" */
export const untilWords = (d: Day) => { const n = daysFrom(d); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n > 1 ? `In ${n} days` : "Past" }
/** "January 11 to 15", or "January 29 to February 4" */
export const spanWords = (a: Day, b: Day) => `${say(a, { month: "long", day: "numeric" })} to ${a.slice(0, 7) === b.slice(0, 7) ? Number(b.slice(8)) : say(b, { month: "long", day: "numeric" })}`
/** "10:20 AM", kept on one line. */
export function formatTime(time: string) { return clock(time).replace(" ", "\u00a0") }
