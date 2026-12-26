import * as React from "react"

import { SessionNote } from "@/components/opensal/specialty/session-note"

export default function Example() {
  const [note, setNote] = React.useState<Record<string, string>>({ said: "Slept better this week." })
  return <SessionNote parts={[{ id: "said", label: "What they said" }, { id: "next", label: "What happens next", placeholder: "For example, what to practice before next time" }]} values={note} onValueChange={(id, value) => setNote({ ...note, [id]: value })} onOpenPrivateNotes={() => undefined} />
}
