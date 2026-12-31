import * as React from "react"
import { Inbox } from "@/components/opensal/staff/inbox"
import { MessageThread } from "@/components/opensal/staff/message-thread"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"
import type { InboxThread, ThreadMessage } from "@/components/opensal/shared/staff"

const THREADS: InboxThread[] = [
  { id: "ada", kind: "patient", name: "Ada Example", preview: "And is it fine with my allergy tablets?", when: "9:33", unread: 1, hue: "rose", picture: <Picture picture={PEOPLE.maya} /> },
  { id: "lab", kind: "result", name: "City Lab", preview: "Potassium 6.2, Rowan Sample", when: "9:10", unread: 1, urgent: true },
  { id: "cleo", kind: "patient", name: "Cleo Example", preview: "Thank you! See you at 11.", when: "8:47", hue: "violet" },
  { id: "pharmacy", kind: "refill", name: "Main Street Pharmacy", preview: "Refill request, metformin", when: "8:30", unread: 1 },
  { id: "team", kind: "team", name: "Nurse Demo", preview: "Room 4 is ready for the ECG", when: "8:12" },
]

export default function Example() {
  const [open, setOpen] = React.useState<string | null>(null), thread = THREADS.find((t) => t.id === open)
  const [messages, setMessages] = React.useState<ThreadMessage[]>([
    { id: "1", day: "Today", text: "Good morning Dr. Test. Can I take the new tablets with food?", at: "9:22 AM" },
    { id: "2", day: "Today", mine: true, text: "Yes. Take one with breakfast and one with dinner.", at: "9:31 AM", state: "read" },
    { id: "3", day: "Today", text: "Thank you! And is it fine with my allergy tablets?", at: "9:33 AM" },
  ])
  return (
    <Inbox className="h-160" threads={THREADS} open={open} onOpen={(t) => setOpen(t.id)} onWrite={() => undefined}>
      {thread && <MessageThread key={thread.id} {...thread} detail={thread.kind === "patient" ? "45 years, diabetes" : undefined} messages={thread.id === "ada" ? messages : [{ id: "1", day: "Today", text: thread.preview, at: thread.when }]} onBack={() => setOpen(null)} onOpenChart={() => undefined} onSend={(text) => setMessages((all) => [...all, { id: String(all.length + 1), day: "Today", mine: true, text, at: "Now", state: "sent" }])} />}
    </Inbox>
  )
}
