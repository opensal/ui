import * as React from "react"
import { LabResultIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { Command } from "@/components/opensal/ui/command"

export default function Example() {
  const [, setPicked] = React.useState("")
  return (
    <Command
      className="w-full max-w-md"
      placeholder="Search the chart"
      groups={[
        { label: "Results", actions: [{ value: "potassium", label: "Potassium, today", icon: LabResultIcon, onSelect: () => setPicked("Potassium") }] },
        { label: "Actions", actions: [{ value: "order", label: "Order potassium test", icon: TestTubeIcon, onSelect: () => setPicked("Order") }] },
      ]}
    />
  )
}
