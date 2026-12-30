import * as React from "react"
import { CallNoteScreen, type CallNoteScreenProps } from "@/components/opensal/main/call-note"

// Your video service. LiveKit and others give you an element to show.
declare function PatientVideo(): React.ReactElement
declare function SelfVideo(): React.ReactElement
declare function saveNote(note: CallNoteScreenProps["note"]): Promise<void>

/** What this page keeps itself. The rest, such as the facts beside the call, comes from your records. */
type Mine = "person" | "self" | "media" | "onMediaChange" | "note" | "onNoteChange" | "onLeave"

export default function VisitPage({ visit, onDone }: { visit: Omit<CallNoteScreenProps, Mine>; onDone: () => void }) {
  const [media, setMedia] = React.useState({ microphone: true, camera: true, captions: false })
  const [note, setNote] = React.useState([{ id: "says", label: "They say", text: "" }, { id: "plan", label: "Plan", text: "" }])
  return (
    <CallNoteScreen
      {...visit}
      person={{ id: "rowan", name: "Rowan", fullName: "Rowan Sample", video: <PatientVideo /> }} self={{ id: "you", name: "You", video: <SelfVideo /> }}
      media={media} onMediaChange={setMedia}
      note={note} onNoteChange={(part, text) => setNote((all) => all.map((p) => (p.id === part.id ? { ...p, text } : p)))}
      onLeave={() => void saveNote(note).then(onDone)}
    />
  )
}
