import * as React from "react"
import { ChoiceRow } from "@/components/opensal/ui/choice"

export default function Example() {
  const [picked, setPicked] = React.useState("Follow-up")
  return (
    <div role="radiogroup" aria-label="Visit" className="flex w-72 flex-col gap-2">
      {["Follow-up", "New problem"].map((name) => <ChoiceRow key={name} selected={picked === name} detail="30 minutes" onClick={() => setPicked(name)}>{name}</ChoiceRow>)}
    </div>
  )
}
