import { CDC_HEIGHT_GIRLS, GrowthChart } from "@/components/opensal/charts/growth-chart"

export default function Example() {
  return (
    <GrowthChart
      title="Height for age"
      summary="Following the same curve since age 2."
      reference={CDC_HEIGHT_GIRLS}
      points={[83.6, 92.3, 99.2, 105.9, 113, 119.4].map((value, i) => ({ months: 24 + i * 12, value }))}
    />
  )
}
