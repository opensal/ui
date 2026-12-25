import { LabTrend } from "@/components/opensal/charts/lab-trend"

export default function Example() {
  return (
    <LabTrend
      title="Potassium"
      name="Potassium"
      unit="mmol/L"
      summary="Rising since August. Now 6.2, critical."
      range={{ low: 3.5, high: 5.1 }}
      points={[
        { at: "2026-08-20T09:00", value: 4.4 },
        { at: "2026-09-24T09:00", value: 4.6 },
        { at: "2026-10-22T09:00", value: 4.9 },
        { at: "2026-11-26T09:00", value: 5.3 },
        { at: "2026-12-24T09:00", value: 6.2, status: "critical", label: "Today" },
      ]}
    />
  )
}
