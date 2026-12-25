import { MedicationTimeline } from "@/components/opensal/charts/medication-timeline"

export default function Example() {
  return (
    <MedicationTimeline
      title="Medicines since July"
      summary="Metformin was raised in September. Naproxen was stopped."
      start="2026-07-01T00:00"
      now="2026-12-24T08:00"
      medicines={[
        { name: "Metformin", how: "twice a day", courses: [{ to: "2026-09-16T00:00", dose: "500 mg", amount: 500, when: "Since before July" }, { from: "2026-09-16T00:00", dose: "1,000 mg", amount: 1000, when: "Raised 16 Sep" }] },
        { name: "Naproxen", how: "as needed", ended: "Stopped", courses: [{ to: "2026-09-28T00:00", dose: "250 mg", amount: 250, when: "Stopped 28 Sep" }] },
      ]}
    />
  )
}
