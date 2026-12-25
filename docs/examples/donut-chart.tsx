import { DonutChart } from "@/components/opensal/charts/donut-chart"

export default function Example() {
  return (
    <DonutChart
      title="Visits in December"
      summary="29 of 540 visits were missed."
      labelName="Outcome"
      noun="visits"
      items={[{ label: "Attended", value: 412 }, { label: "Moved", value: 58 }, { label: "Cancelled", value: 41 }, { label: "Missed", value: 29 }]}
    />
  )
}
