import { Status } from "@/components/opensal/clinical/status"
import { DataTable } from "@/components/opensal/ui/data-table"

const ROWS = [
  { id: "1", name: "Rowan Sample", why: "Potassium result", kind: "critical" as const },
  { id: "2", name: "Ada Example", why: "Allergy from intake form", kind: "pending" as const },
  { id: "3", name: "Ben Placeholder", why: "HbA1c result", kind: "high" as const },
]

export default function Example() {
  return (
    <DataTable
      className="w-full"
      title="Waiting for review"
      noun="patients"
      rows={ROWS}
      rowId={(r) => r.id}
      rowLabel={(r) => r.name}
      pinned={(r) => r.kind === "critical"}
      note="Critical results stay on top, however you sort"
      search={{ label: "Search patients", placeholder: "Name", text: (r) => r.name }}
      filters={[{ label: "All", match: () => true }, { label: "Pending", match: (r) => r.kind === "pending" }]}
      columns={[
        { id: "name", header: "Patient", width: "40%", rowHeader: true, sortBy: (r) => r.name, cell: (r) => r.name },
        { id: "why", header: "Waiting for", width: "35%", cell: (r) => r.why },
        { id: "status", header: "Status", width: "25%", cell: (r) => <Status kind={r.kind} /> },
      ]}
    />
  )
}
