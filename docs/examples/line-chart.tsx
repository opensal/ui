import { LineChart } from "@/components/opensal/charts/line-chart"

export default function Example() {
  return (
    <LineChart
      title="Visits by clinic"
      summary="Both clinics grew. North overtook South in October."
      labelName="Month"
      labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
      series={[{ name: "North", values: [310, 332, 351, 398, 412, 431] }, { name: "South", values: [342, 348, 362, 371, 380, 392] }]}
    />
  )
}
