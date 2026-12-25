import * as React from "react"
import { LabResults } from "@/components/opensal/blocks/lab-results"
import { panel } from "@/components/opensal/ui/dialog"
import type { LabPanel } from "@/components/opensal/shared/blocks/labs"

export default function Example() {
  const [panels, setPanels] = React.useState<LabPanel[]>([
    {
      id: "chem", name: "Blood chemistry", shortName: "chemistry", date: "2026-12-24", taken: "Taken today, 7:40 AM",
      results: [
        { id: "k", name: "Potassium", value: "6.2", unit: "mmol/L", critical: true, range: { low: 3.5, high: 5.1 }, history: [{ label: "Oct", value: 4.9 }, { label: "Nov", value: 5.3 }] },
        { id: "na", name: "Sodium", value: "139", unit: "mmol/L", range: { low: 135, high: 145 }, history: [{ label: "Oct", value: 141 }, { label: "Nov", value: 140 }] },
      ],
    },
  ])
  return (
    <LabResults
      className="w-full"
      today="2026-12-24"
      panels={panels}
      onAcknowledge={(panel, note) => {
        setPanels((all) => all.map((p) => (p.id === panel.id ? { ...p, acknowledged: { by: "Dr. Test", when: "just now", note } } : p)))
        return { ok: true }
      }}
    />
  )
}
