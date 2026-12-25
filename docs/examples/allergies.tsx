import * as React from "react"
import { Allergies } from "@/components/opensal/blocks/allergies"
import type { Allergy } from "@/components/opensal/shared/clinical"

export default function Example() {
  const [list, setList] = React.useState<Allergy[]>([{ id: "a1", substance: { text: "Penicillin" }, reaction: "Hives", source: "Confirmed 3 Feb 2026" }])
  return (
    <Allergies
      className="w-full max-w-xl"
      allergies={list}
      onAdd={(allergy, { idempotencyKey }) => {
        setList((all) => [...all, { ...allergy, id: idempotencyKey, review: "pending", source: "Reported today" }])
        return { outcome: "pending_review" }
      }}
      onWithdraw={(allergy) => setList((all) => all.filter((a) => a.id !== allergy.id))}
    />
  )
}
