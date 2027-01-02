---
name: build-an-app-for-patients
description: Use when patients need to find a doctor, book and prepare a visit, read a result in plain words, take their medicines, see what a visit costs, or get started in a new app.
---

# Build an app for patients

Patients open an app rarely, often worried, and sometimes for somebody else. Show one thing to do on a page, in plain words, and say what happens next. These items take data and callbacks, and they fit a phone, a tablet and a computer.

| Item | When |
|---|---|
| `intro-page` | The first pages: a picture, a few words, one question, one thing to do |
| `choice-cards` | A question with a face or an icon for each answer |
| `scene` | A landscape behind the top of a home screen |
| `doctor-card`, `free-times` | Finding a doctor, and choosing a time |
| `who-pays` | What a visit costs, before they book and on a bill |
| `visit-ticket` | A visit they booked, with the buttons for it |
| `visit-list` | All their visits |
| `care-path` | What to do before the visit: three to five steps |
| `waiting-room`, `video-visit` | A visit by video, with a check of the camera before |
| `body-places` | The way into their own record |
| `plain-result` | One result, in words first |
| `trend-line` | A few values over time, read in words |
| `dose-list` | The medicines of this part of the day |
| `feeling-scale` | How they feel, in a check-in |
| `goal-walk` | How far they are with a goal |
| `sign-box` | To sign a consent. Ask `signingProblem` before you send it |
| `insurance-card` | To show at a desk |
| `done-banner` | After something went well |

```tsx
import * as React from "react"
import { FreeTimes } from "@/components/opensal/patient/free-times"
import { Button } from "@/components/opensal/ui/button"

/** Your server: it knows what is free, and holds a time for one person. */
declare function book(time: string, key: string): Promise<{ error: string } | { id: string }>

export function ChooseTime({ times, onBooked }: { times: string[]; onBooked: (id: string) => void }) {
  const [time, setTime] = React.useState<string | null>(null), [error, setError] = React.useState<string | null>(null), key = React.useRef(crypto.randomUUID())
  const send = async () => { if (!time) return setError("Choose a time first."); const answer = await book(time, key.current); if ("error" in answer) setError(answer.error); else onBooked(answer.id) }
  return (
    <div className="flex flex-col gap-4">
      <FreeTimes times={times} value={time} onValueChange={(t) => { setTime(t); setError(null) }} />
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button agentConfirm={`Book ${time}`} onClick={send}>Book this time</Button>
    </div>
  )
}
```

## Rules to keep

1. **Getting started.** Ask only what you need for the first page after it, let them skip, and let them go back. Ask to send reminders only after saying what they are for.
2. **Times.** They come from your server, in the clinic's own time. Say so when somebody took the time in between, and show the next ones. Send the same key when they try again, so they never book twice.
3. **Results.** `says` is written by the clinic, not by your app. Leave it out of the app until a clinician said it can be shown, when that is your rule. Say how to reach somebody next to it.
4. **Medicines.** Tick nothing for them. A list of what they took is not an order, and changing a dose belongs to the clinic.
5. **Money.** Send the amounts already written out, and say when it is an estimate.
6. **For somebody else.** Always show whose record is open. Your server decides who may see a child's or a parent's record, and what stays private.
7. **Emergencies.** Say on the home screen, and where they write a message, whom to call when it can't wait. Use the number of their country.
8. **Notifications.** Never put a name of a medicine, a result or a doctor's specialty in one. It is read on a locked phone.
