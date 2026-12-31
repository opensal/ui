import { MetricList } from "@/components/opensal/charts/sparkline"

export default function Example() {
  return (
    <MetricList
      className="w-full max-w-md"
      items={[
        { label: "Wait to be seen", unit: "min", values: [24, 25, 23, 24, 22, 21, 20, 19, 18], labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], since: "in April" },
        { label: "Missed visits", unit: "%", values: [9.1, 8.8, 9.4, 8.6, 7.9, 7, 6.6, 6.1, 5.4], labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], since: "in April" },
      ]}
    />
  )
}
