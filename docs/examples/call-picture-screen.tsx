import * as React from "react"

import { CallPictureScreen, type CallPictureScreenProps } from "@/components/opensal/main/call-picture"
import { DOCTOR, PATIENT, RELATIVE } from "@/components/opensal/shared/art/people"

const NOTHING = () => undefined

export default function Example() {
  const [seconds, setSeconds] = React.useState(754), [media, setMedia] = React.useState({ microphone: true, camera: true, captions: true })
  const [waiting, setWaiting] = React.useState<CallPictureScreenProps["waiting"]>({ id: "sam", name: "Sam", role: "Maya’s sister. She was invited.", drawing: RELATIVE }), [guests, setGuests] = React.useState<NonNullable<CallPictureScreenProps["guests"]>>([])
  React.useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t) }, [])
  return (
    <CallPictureScreen
      person={{ id: "maya", name: "Maya", fullName: "Maya Placeholder", drawing: PATIENT }} self={{ id: "you", name: "You", drawing: DOCTOR }}
      warning="Allergic to sulfa drugs" seconds={seconds} media={media} onMediaChange={setMedia}
      caption="The headaches are less often now. Maybe once a week, and mostly in the evening."
      waiting={waiting} onLetIn={(p) => { setGuests((all) => [...all, p]); setWaiting(undefined) }} onTurnAway={() => setWaiting(undefined)} guests={guests}
      factsTitle="From home this week"
      facts={[{ id: "1", label: "Blood pressure", value: "128/80", unit: "mmHg", trend: [146, 141, 139, 134, 131, 128], trendLabels: ["Wed", "Thu", "Fri", "Sat", "Sun", "Mon"] }, { id: "2", label: "Pulse", value: "72", unit: "bpm" }, { id: "3", label: "Sleep", value: "6 h 40", unit: "a night" }, { id: "4", label: "Medicine taken", value: "7 of 7", unit: "days" }]}
      onShare={NOTHING} onDraw={NOTHING} onNote={NOTHING} onChat={NOTHING} onMore={NOTHING} onBack={NOTHING} onLeave={NOTHING}
    />
  )
}
