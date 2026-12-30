import * as React from "react"
import { OpenChart } from "@/components/opensal/signin/open-chart"

const ROWAN = { name: "Rowan Sample", birthDate: "1984-03-14", sex: "Female", recordNumber: "DEMO-0042" }

export default function Example() {
  const [other, setOther] = React.useState(true)
  return <OpenChart patient={ROWAN} allergies={["Penicillin"]} place="City Hospital" today="2026-12-28" onClose={() => {}} other={other ? { name: "Ada Sample", onOpen: () => setOther(false), onStay: () => setOther(false) } : undefined} />
}
