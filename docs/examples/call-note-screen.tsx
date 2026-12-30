import * as React from "react"

import { CallNoteScreen, type CallMessage } from "@/components/opensal/main/call-note"
import { DOCTOR, PATIENT } from "@/components/opensal/shared/art/people"

const NOTHING = () => undefined

export default function Example() {
  const [seconds, setSeconds] = React.useState(754), [media, setMedia] = React.useState({ microphone: true, camera: true, captions: true })
  const [note, setNote] = React.useState([
    { id: "says", label: "She says", text: "Headaches started in October.\nWorse after long days at work.\nShe measures her pressure every Monday." },
    { id: "see", label: "You see", text: "" }, { id: "think", label: "You think", text: "" }, { id: "plan", label: "Plan", text: "" },
  ])
  const [heard, setHeard] = React.useState([{ id: "1", text: "Headaches about once a week.", added: false }, { id: "2", text: "They come in the evening.", added: false }, { id: "3", text: "No cough and no dizziness on lisinopril.", added: false }])
  const [messages, setMessages] = React.useState<CallMessage[]>([{ id: "1", text: "Here is my list from the pressure cuff." }, { id: "2", file: "Pressure list" }, { id: "3", mine: true, text: "Thank you, that helps a lot." }])
  React.useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t) }, [])
  const write = (id: string, text: string) => setNote((all) => all.map((p) => (p.id === id ? { ...p, text } : p)))
  return (
    <CallNoteScreen
      // Pass `video` with your video element. Until then a drawn person stands in.
      person={{ id: "maya", name: "Maya", fullName: "Maya Placeholder", drawing: PATIENT }} self={{ id: "you", name: "You", drawing: DOCTOR }}
      about="34 years" warning="Allergic to sulfa drugs" seconds={seconds} connection="Good connection" media={media} onMediaChange={setMedia}
      caption="The headaches are less often now. Maybe once a week, and mostly in the evening."
      note={note} onNoteChange={(part, text) => write(part.id, text)}
      heard={heard} onAddHeard={(line, part) => { write(part.id, `${part.text}${part.text && "\n"}${line.text}`); setHeard((all) => all.map((h) => (h.id === line.id ? { ...h, added: true } : h))) }}
      home={{ id: "bp", label: "Blood pressure", value: "128/80", trend: [146, 141, 139, 134, 131, 128], trendLabels: ["Wed", "Thu", "Fri", "Sat", "Sun", "Mon"] }}
      facts={[{ id: "1", label: "Lisinopril", value: "10 mg, mornings" }, { id: "2", label: "Last visit", value: "16 November" }, { id: "3", label: "Potassium", value: "4.4", status: { kind: "normal" } }, { id: "4", label: "Pregnancy", value: "Not pregnant" }]}
      question={{ title: "She wants to ask", text: "Can I stop the tablets if my pressure stays good?" }}
      messages={messages} onSend={(text) => setMessages((all) => [...all, { id: String(all.length + 1), mine: true, text }])}
      people={[{ id: "maya", name: "Maya", fullName: "Maya Placeholder", role: "Patient", initials: "MP", hue: "green" }, { id: "you", name: "You", role: "Host", initials: "DT" }]}
      onOpenChart={NOTHING} onInvite={NOTHING} onCopyLink={NOTHING} onSettings={NOTHING} onShare={NOTHING} onDraw={NOTHING} onRecord={NOTHING} onBack={NOTHING} onLeave={NOTHING}
    />
  )
}
