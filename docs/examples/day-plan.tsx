import { DayPlan } from "@/components/opensal/specialty/day-plan"

export default function Example() {
  return <DayPlan now="08:18" note="Room 2 is on time" stages={[{ name: "Arrive", from: "07:00", to: "07:45", state: "done" }, { name: "Get ready", from: "07:45", to: "09:30", state: "now" }, { name: "Operation", from: "09:30", to: "10:45", state: "operation" }, { name: "Ward", from: "10:45", to: "13:00" }, { name: "Home", from: "13:00", to: "14:00" }]} />
}
