import { VitalsEntry } from "@/components/opensal/blocks/vitals-entry"

// Example ranges. Your clinic sets its own.
const RANGES = {
  systolic: { low: 90, high: 129, criticalHigh: 180 },
  diastolic: { low: 60, high: 79, criticalHigh: 120 },
  pulse: { low: 60, high: 100, criticalLow: 40, criticalHigh: 130 },
  oxygen: { low: 95, high: 100, criticalLow: 90 },
  temperature: { low: 97, high: 99.5, criticalLow: 95, criticalHigh: 104 },
}

export default function Example() {
  return (
    <VitalsEntry
      className="w-full"
      ranges={RANGES}
      lastWeight={179.6}
      defaultValues={{ systolic: "136", diastolic: "82", oxygen: "97" }}
      onSave={() => ({ outcome: "applied" })}
    />
  )
}
