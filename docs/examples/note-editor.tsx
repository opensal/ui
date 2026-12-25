import { NoteEditor } from "@/components/opensal/blocks/note-editor"

export default function Example() {
  return (
    <NoteEditor
      className="w-full"
      title="Note for Rowan Sample"
      sections={[{ id: "says", label: "What the patient says" }, { id: "plan", label: "Plan" }]}
      defaultText={{ says: "Feels well." }}
      suggestion={{ id: "s1", section: "says", text: "Taking ibuprofen most days for knee pain.", source: "From the visit recording, 9:04 AM." }}
      clinicians={[{ id: "test", name: "Dr. Test" }]}
      onSave={() => ({ outcome: "draft" })}
      onSend={() => ({ outcome: "pending_review" })}
      onTakeBack={() => undefined}
    />
  )
}
