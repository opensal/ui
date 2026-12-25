import * as React from "react"
import { Calendar } from "@/components/opensal/ui/calendar"

export default function Example() {
  const [day, setDay] = React.useState("2026-12-17")
  return <Calendar className="w-80" today="2026-12-24" value={day} onValueChange={setDay} marks={{ "2027-01-05": "visit booked" }} />
}
