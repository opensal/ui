import type { Day } from "./days"

/*
 * A VISIT IN A CALENDAR. The entry says "Appointment", and never the doctor or the reason: calendars are shared with families and with work.
 */
export type Entry = { day: Day; time: string; minutes: number }
const clock = (time: string, plus: number) => { const [h, m] = time.split(":").map(Number), all = h * 60 + m + plus; return `${String(Math.floor(all / 60) % 24).padStart(2, "0")}:${String(all % 60).padStart(2, "0")}:00` }
const flat = (t: string) => t.replace(/[-:]/g, "")
/** When it begins and ends, in the clinic's own time, and the address that opens it in a calendar on the web. */
export function entryOf({ day, time, minutes }: Entry) {
  const from = `${day}T${clock(time, 0)}`, to = `${day}T${clock(time, minutes)}`
  return { from, to, flatFrom: flat(from), flatTo: flat(to), google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Appointment&dates=${flat(from)}/${flat(to)}`, outlook: `https://outlook.live.com/calendar/0/deeplink/compose?subject=Appointment&startdt=${from}&enddt=${to}` }
}
export type CalendarId = "phone" | "google" | "outlook"
export const CALENDARS: { id: CalendarId; name: string }[] = [{ id: "phone", name: "Calendar on this device" }, { id: "google", name: "Google Calendar" }, { id: "outlook", name: "Outlook" }]
