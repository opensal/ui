import * as React from "react"
import { Schedule } from "@/components/opensal/staff/schedule"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"

export default function Example() {
  const [date, setDate] = React.useState("2026-12-30")
  return (
    <Schedule
      date={date} onDateChange={setDate} start="09:00" end="14:00" now={date === "2026-12-30" ? "09:28" : undefined}
      columns={[{ id: "test", name: "Dr. Test", hue: "amber", picture: <Picture picture={PEOPLE.maya} /> }, { id: "sample", name: "Dr. Sample", hue: "green", picture: <Picture picture={PEOPLE.finn} /> }, { id: "nurse", name: "Nurse Demo", hue: "violet" }]}
      visits={date !== "2026-12-30" ? [] : [
        { id: "1", column: "test", start: "09:00", minutes: 40, name: "Ben Placeholder", detail: "knee pain", state: "done" },
        { id: "2", column: "test", start: "09:40", minutes: 40, name: "Rowan Sample", detail: "blood pressure", hue: "blue", picture: <Picture picture={PEOPLE.rowan} /> },
        { id: "3", column: "test", start: "10:20", minutes: 40, name: "Ada Example", detail: "by video", hue: "violet" },
        { id: "4", column: "test", start: "11:00", minutes: 60, name: "Cleo Example", detail: "first visit", hue: "green" },
        { id: "5", column: "test", start: "12:00", minutes: 60, name: "Lunch", blocked: true },
        { id: "6", column: "sample", start: "09:00", minutes: 60, name: "Finn Demo", detail: "yearly check", state: "done" },
        { id: "7", column: "sample", start: "10:20", minutes: 40, name: "Mia Test", detail: "vaccines", hue: "green" },
        { id: "8", column: "sample", start: "10:40", minutes: 40, name: "Sam Sample", detail: "results", hue: "rose" },
        { id: "9", column: "nurse", start: "09:20", minutes: 40, name: "Blood pressure checks", detail: "Room 4", hue: "rose" },
        { id: "10", column: "nurse", start: "10:40", minutes: 80, name: "Blood draws", detail: "6 people", hue: "amber" },
      ]}
      onOpen={() => undefined} onBook={() => undefined}
    />
  )
}
