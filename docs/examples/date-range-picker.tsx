import * as React from "react"
import { DateRangePicker } from "@/components/opensal/ui/date-range-picker"

export default function Example() {
  const [range, setRange] = React.useState({ from: "2026-11-26", to: "2026-12-24" })
  return <DateRangePicker today="2026-12-24" value={range} onApply={setRange} presets={[{ label: "Since last visit", from: "2026-11-26", to: "2026-12-24" }]} />
}
