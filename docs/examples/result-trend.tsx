import { ResultTrend } from "@/components/opensal/specialty/result-trend"

export default function Example() {
  return <ResultTrend title="PSA" unit="ng/mL" range={{ high: 4 }} since="a year" onAcknowledge={() => undefined} points={[{ when: "2023", value: 2.4 }, { when: "2024", value: 2.6 }, { when: "2025", value: 3.1 }, { when: "Today", value: 4.6, status: "high" }]} />
}
