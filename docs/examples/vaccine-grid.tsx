import { VaccineGrid } from "@/components/opensal/specialty/vaccine-grid"

export default function Example() {
  return <VaccineGrid ages={["2 mo", "4 mo", "6 mo", "12 mo", "4 years"]} now={4} onRecordDue={() => undefined} rows={[{ id: "dtap", name: "DTaP", doses: ["given", "given", "given", null, "due"] }, { id: "polio", name: "Polio", doses: ["given", "given", null, null, "overdue"] }, { id: "mmr", name: "MMR", doses: [null, null, null, "given", "due"] }]} />
}
