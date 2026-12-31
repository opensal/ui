import { VitalTiles } from "@/components/opensal/staff/vital-tiles"

export default function Example() {
  return (
    <VitalTiles
      onOpen={() => undefined}
      vitals={[
        { id: "bp", label: "Pressure", value: "136/82", unit: "mmHg", when: "today", status: "high" },
        { id: "pulse", label: "Pulse", value: "78", unit: "a minute", when: "today" },
        { id: "a1c", label: "HbA1c", value: "7.8", unit: "%", when: "October" },
        { id: "weight", label: "Weight" },
      ]}
    />
  )
}
