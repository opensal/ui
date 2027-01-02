import * as Calendar from "expo-calendar"
import * as Linking from "expo-linking"

import { toast } from "@/components/opensal/ui/toast"
import { entryOf, type CalendarId, type Entry } from "./calendar-entry"

/** Opens the phone's own window to add it, so the app never asks to read their calendar. */
export async function addToCalendar(where: CalendarId, visit: Entry) {
  const e = entryOf(visit)
  try { await (where === "phone" ? Calendar.createEventInCalendarAsync({ title: "Appointment", startDate: new Date(e.from), endDate: new Date(e.to) }) : Linking.openURL(e[where])) } catch { toast.error("The calendar didn’t open. Try another one.") }
}
