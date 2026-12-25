import * as React from "react"
import { Problems } from "@/components/opensal/blocks/problems"
import type { Problem } from "@/components/opensal/shared/clinical"

const icd = (text: string, code: string) => ({ text, codings: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code }] })
const CONDITIONS = [icd("Asthma", "J45.909"), icd("High blood pressure", "I10"), icd("Type 2 diabetes", "E11.9")]

export default function Example() {
  const [list, setList] = React.useState<Problem[]>([{ id: "p1", problem: icd("Type 2 diabetes", "E11.9"), since: "2019" }])
  return (
    <Problems
      className="w-full max-w-xl"
      problems={list}
      options={CONDITIONS}
      onAdd={(problem, { idempotencyKey }) => {
        setList((all) => [...all, { ...problem, id: idempotencyKey, review: "pending", source: "Reported today" }])
        return { outcome: "pending_review" }
      }}
    />
  )
}
