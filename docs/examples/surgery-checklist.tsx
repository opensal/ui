import * as React from "react"

import { SurgeryChecklist, type CheckItem } from "@/components/opensal/specialty/surgery-checklist"

export default function Example() {
  const [items, setItems] = React.useState<CheckItem[]>([{ id: "1", text: "Consent form signed by the patient", detail: "Signed 11 Dec, confirmed today", state: "done" }, { id: "2", text: "Blood thinner stopped", detail: "Last taken yesterday at 8 PM", state: "stopped" }, { id: "3", text: "Blood group", detail: "Sample sent 7:40 AM", state: "waiting", status: "Waiting for lab" }, { id: "4", text: "Contact lenses out", state: "todo" }])
  return <SurgeryChecklist phases={[{ id: "before", label: "Before", items }]} onCheck={(item) => setItems(items.map((i) => (i === item ? { ...i, state: "done", detail: "Nurse Demo, just now" } : i)))} />
}
