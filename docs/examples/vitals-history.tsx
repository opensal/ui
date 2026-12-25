import { VitalsHistory } from "@/components/opensal/blocks/vitals-history"

export default function Example() {
  return (
    <VitalsHistory
      className="w-full max-w-lg"
      vitals={[{ id: "systolic", label: "Pressure", unit: "systolic, mmHg", range: { low: 90, high: 129 }, points: ["Aug", "Sep", "Oct", "Nov"].map((label, i) => ({ label, value: [144, 141, 138, 142][i] })) }]}
    />
  )
}
