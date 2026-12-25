import { VitalsTrend } from "@/components/opensal/charts/vitals-trend"

export default function Example() {
  return (
    <VitalsTrend
      title="Vitals trend"
      summary="The fever is down, and the pulse is back in range."
      now="2026-12-24T08:00:00"
      times={["2026-12-23T20:00:00", "2026-12-24T00:00:00", "2026-12-24T04:00:00", "2026-12-24T08:00:00"]}
      vitals={[
        { name: "Pulse", unit: "bpm", values: [112, 104, 94, 82], range: { low: 60, high: 100 }, scale: [50, 120] },
        { name: "Temperature", short: "Temp. °F", unit: "°F", values: [102.4, 101.1, 99.4, 98.6], range: { low: 97, high: 99.5 }, scale: [96, 103] },
      ]}
    />
  )
}
