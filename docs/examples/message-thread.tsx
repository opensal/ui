import * as React from "react"
import { MessageThread } from "@/components/opensal/staff/message-thread"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"
import type { ThreadMessage } from "@/components/opensal/shared/staff"

export default function Example() {
  const [messages, setMessages] = React.useState<ThreadMessage[]>([
    { id: "1", day: "Today", text: "Good morning Dr. Test. Can I take the new tablets with food?", at: "9:22 AM" },
    { id: "2", day: "Today", mine: true, text: "Yes. Take one with breakfast and one with dinner.", at: "9:31 AM", state: "read" },
    { id: "3", day: "Today", text: "Thank you! And is it fine with my allergy tablets?", at: "9:33 AM" },
  ])
  return (
    <MessageThread
      className="overflow-hidden rounded-panel border border-border bg-card"
      name="Ada Example" detail="45 years, diabetes" hue="rose" picture={<Picture picture={PEOPLE.maya} />}
      messages={messages}
      suggestions={["Yes, they go together.", "Let me check and write back."]}
      onOpenChart={() => undefined}
      // Send it from your server, then show it. Return { error } when it didn't go.
      onSend={(text) => setMessages((all) => [...all, { id: String(all.length + 1), day: "Today", mine: true, text, at: "Now", state: "sent" }])}
    />
  )
}
