import { CycleChart } from "@/components/opensal/specialty/cycle-chart"

export default function Example() {
  return (
    <CycleChart
      title="Last cycles"
      today="2026-12-15"
      heavyLimit={2}
      cycles={[
        { start: "2026-11-11", days: [{ day: 1, flow: "medium", cramps: true }, { day: 2, flow: "heavy", cramps: true }, { day: 3, flow: "heavy" }, { day: 4, flow: "medium" }, { day: 5, flow: "light" }, { day: 19, flow: "spotting" }] },
        { start: "2026-12-09", days: [{ day: 1, flow: "medium", cramps: true }, { day: 2, flow: "heavy" }, { day: 3, flow: "heavy" }, { day: 4, flow: "heavy" }, { day: 5, flow: "light" }] },
      ]}
    />
  )
}
