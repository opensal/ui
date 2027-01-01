---
name: build-the-daily-work
description: Use when clinic staff need an inbox, messages with patients, a list or calendar of today's visits, dictation, patient search, refill answers, or a screen for a lost connection.
---

# Build the daily work of a clinic

These items take data and callbacks. Your server keeps the messages, runs the search, and knows who may see what. Each one fits a phone, a tablet and a computer by the room it has, so put it in a column as it is.

| Item | When |
|---|---|
| `inbox` | Patients, results, refills and the team in one list, with the open one beside it when there is room |
| `message-thread` | One conversation, in the inbox or on its own |
| `next-visit`, `day-list` | The top of a home screen: who comes next, and the rest of the day |
| `schedule` | A day by clinician or by room |
| `menu-list` | What waits for somebody, the parts of a chart, or settings |
| `patient-finder` | Finding the right chart |
| `patient-bar`, `vital-tiles` | On top of a chart |
| `dictation` | Listening to a visit and writing the note |
| `refill-request` | Answering a pharmacy |
| `no-connection` | A line on top of the app, and a page |

```tsx
import * as React from "react"
import { Inbox } from "@/components/opensal/staff/inbox"
import { MessageThread } from "@/components/opensal/staff/message-thread"
import type { InboxThread, ThreadMessage } from "@/components/opensal/shared/staff"

/** Your server: it checks who is asking, and saves a message with the same key only once. */
declare function sendMessage(thread: string, text: string, key: string): Promise<{ error: string } | undefined>

export function InboxPage({ threads, messages }: { threads: InboxThread[]; messages: Record<string, ThreadMessage[]> }) {
  const [open, setOpen] = React.useState<string | null>(null), thread = threads.find((t) => t.id === open)
  return (
    <Inbox className="h-full" threads={threads} open={open} onOpen={(t) => setOpen(t.id)}>
      {thread && <MessageThread key={thread.id} {...thread} messages={messages[thread.id] ?? []} onBack={() => setOpen(null)} onSend={(text, { idempotencyKey }) => sendMessage(thread.id, text, idempotencyKey)} />}
    </Inbox>
  )
}
```

## Rules to keep

1. **Messages.** Return `{ error }` when a message didn't go. The words stay in the box, and the same key comes again. Give each thread its own `key`, so a half-written answer never lands with somebody else.
2. **Urgent.** Set `urgent` only from your own rules, such as a critical flag from the lab. It is not for "important".
3. **Dictation.** `agreed` starts as false, and only a person can turn it on. Save who asked and when. Show `written` on every part your software wrote, and take it away only in `onRead`. A signature needs all of them read, also after the app was closed, so save the mark with the words. If your speech service gives only words, pass `into` and `onInto`, and the provider chooses the part. Never send sound from a phone to a speech company: send it to your own server, which holds the key.
4. **Search.** Search on the server. Never load all patients into the page, and never put what was typed in an address or a log.
5. **Allergies.** Leave `allergies` out when nobody asked. `"none"` means somebody did.
6. **Refills.** Put your own checks in `checks`. The buttons are for a person only, so ask who it is again with `confirm-identity`, and check the right on your server.
7. **No connection.** Keep no charts on the device. Say `unsaved` only when something really is.

In React Native, `inbox` takes a function: `{(beside) => <MessageThread onBack={beside ? undefined : back} />}`. On a tablet, stand `tab-bar` at the edge with `side`.
