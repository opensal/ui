import { DateOfBirth, DatePicker } from "@/components/opensal/ui/date-picker"

export default function Example() {
  return (
    <div className="flex w-80 flex-col gap-4">
      <DatePicker label="Next visit" description="Shown as 5 Jan 2027, so day and month never swap" today="2026-12-24" min="2026-12-24" />
      <DateOfBirth today="2026-12-24" />
    </div>
  )
}
