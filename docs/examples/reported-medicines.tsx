import * as React from "react"
import { ReportedMedicines } from "@/components/opensal/blocks/reported-medicines"
import type { ReportedMedicine } from "@/components/opensal/shared/clinical"

export default function Example() {
  const [list, setList] = React.useState<ReportedMedicine[]>([{ id: "m1", medicine: { text: "Ibuprofen" }, dose: "400 mg", frequency: "As needed", source: "Reported today", review: "pending" }])
  return (
    <ReportedMedicines
      className="w-full max-w-xl"
      medicines={list}
      onAdd={(medicine, { idempotencyKey }) => {
        setList((all) => [...all, { ...medicine, id: idempotencyKey, review: "pending", source: "Reported today" }])
        return { outcome: "pending_review" }
      }}
    />
  )
}
