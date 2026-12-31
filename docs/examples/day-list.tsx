import { DayList } from "@/components/opensal/staff/day-list"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"

export default function Example() {
  return (
    <DayList
      onOpen={() => undefined}
      visits={[
        { id: "1", time: "09:00", name: "Ben Placeholder", reason: "Knee pain", place: "Room 1", state: "done", hue: "green", picture: <Picture picture={PEOPLE.finn} /> },
        { id: "2", time: "09:40", name: "Rowan Sample", reason: "Blood pressure", place: "Room 2", state: "next", picture: <Picture picture={PEOPLE.rowan} /> },
        { id: "3", time: "10:20", name: "Ada Example", reason: "Diabetes check", video: true, hue: "rose", picture: <Picture picture={PEOPLE.maya} /> },
        { id: "4", time: "11:00", name: "Cleo Example", reason: "First visit", state: "late", hue: "violet" },
      ]}
    />
  )
}
