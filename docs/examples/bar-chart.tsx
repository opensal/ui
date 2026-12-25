import { BarChart } from "@/components/opensal/charts/bar-chart"

export default function Example() {
  return (
    <BarChart
      title="Why people come in"
      summary="Follow-ups are almost half of all visits."
      labelName="Reason"
      noun="visits"
      items={[{ label: "Follow-up", value: 248 }, { label: "New problem", value: 131 }, { label: "Blood test", value: 96 }, { label: "Yearly review", value: 65 }]}
    />
  )
}
