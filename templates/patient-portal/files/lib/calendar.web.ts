import { entryOf, type CalendarId, type Entry } from "./calendar-entry"

// The same for a browser: a calendar file to open with whatever they use.
export async function addToCalendar(where: CalendarId, visit: Entry) {
  const e = entryOf(visit); if (where !== "phone") return void window.open(e[where], "_blank", "noopener")
  const file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Appointment//EN", "BEGIN:VEVENT", `UID:${e.flatFrom}@appointment`, `DTSTAMP:${e.flatFrom}`, `DTSTART:${e.flatFrom}`, `DTEND:${e.flatTo}`, "SUMMARY:Appointment", "END:VEVENT", "END:VCALENDAR"].join("\r\n")
  const at = URL.createObjectURL(new Blob([file], { type: "text/calendar" })); Object.assign(document.createElement("a"), { href: at, download: "appointment.ics" }).click(); URL.revokeObjectURL(at)
}
