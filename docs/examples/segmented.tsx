import { Segmented } from "@/components/opensal/ui/segmented"

export default function Example() {
  return <Segmented aria-label="Period" defaultValue="month" options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
}
