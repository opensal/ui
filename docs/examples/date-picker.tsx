import * as React from "react"

import { DateField, DateOfBirth, DatePicker } from "@/components/opensal/ui/date-picker"

export default function Example() {
  const [starts, setStarts] = React.useState<string | null>("2025-01-01"), [born, setBorn] = React.useState<string | null>("1968-03-14")
  return (
    <div className="flex w-80 flex-col gap-5">
      <DateOfBirth value={born} onValueChange={setBorn} today="2026-12-24" />
      <DateField label="Plan starts" description="Type it, or press the month in the calendar to change the year" value={starts} onValueChange={setStarts} today="2026-12-24" />
      <DatePicker label="Next visit" description="Shown as 5 Jan 2027, so day and month never swap" today="2026-12-24" min="2026-12-24" />
    </div>
  )
}
