import * as React from "react"
import { TimePicker } from "@/components/opensal/ui/time-picker"

export default function Example() {
  const [time, setTime] = React.useState("10:30")
  return <TimePicker className="w-80" note="30 minutes, Eastern Time" value={time} onValueChange={setTime} slots={["09:00", "09:30", "10:00", "10:30", "13:00", "13:30"].map((t) => ({ time: t, taken: t === "09:30" }))} />
}
