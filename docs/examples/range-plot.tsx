import { RangePlot } from "@/components/opensal/charts/range-plot"

export default function Example() {
  return <RangePlot className="w-full max-w-lg" label="Systolic, mmHg" range={{ low: 90, high: 129 }} points={["Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, value: [144, 141, 138, 142, 136][i] }))} />
}
