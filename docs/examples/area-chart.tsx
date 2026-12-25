import { AreaChart } from "@/components/opensal/charts/area-chart"

export default function Example() {
  return (
    <AreaChart
      title="Results waiting for review"
      summary="5 wait now, down from a peak of 16."
      labelName="Month"
      noun="waiting"
      points={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, value: [9, 14, 16, 12, 8, 5][i] }))}
    />
  )
}
