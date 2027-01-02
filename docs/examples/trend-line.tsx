import { TrendLine } from "@/components/opensal/patient/trend-line"
import type { PlainPoint } from "@/components/opensal/shared/patient"

const points: PlainPoint[] = [["Jan 2", 138, 88], ["Jan 5", 134, 86], ["Jan 8", 132, 84], ["Jan 10", 129, 82]].map(([label, top, bottom]) => ({ label: String(label), value: Number(top), words: `${top} over ${bottom}` }))

export default function Example() {
  return <TrendLine className="max-w-110 rounded-card border border-border bg-card p-4" label="Blood pressure at home" points={points} />
}
