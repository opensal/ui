import * as React from "react"

import { CallBoardScreen, type Agreement, type BoardPointer, type BoardStroke, type BoardWords } from "@/components/opensal/main/call-board"
import { DOCTOR, PATIENT } from "@/components/opensal/shared/art/people"

const NOTHING = () => undefined
// Points are thousandths of the chart, so this circle is around 18 November on every screen.
const CIRCLE: BoardStroke = { id: "1", by: "dr", color: "rose", path: "M145 345C139 218 246 182 348 209C455 241 484 377 409 445C328 509 154 491 145 332" }
const BOARD = {
  title: "Your blood pressure since November", detail: "The top number, from the cuff at home",
  summary: "Blood pressure fell from 146 to 128 in seven weeks. The space around 18 November is circled, with the words New tablet.",
  readings: { from: 115, to: 153, ticks: [120, 130, 140, 150], goal: { label: "Where we want it", from: 115, to: 130 }, points: [{ label: "3 Nov", value: 146 }, { label: "10 Nov", value: 141 }, { label: "18 Nov", value: 139 }, { label: "1 Dec", value: 134 }, { label: "14 Dec", value: 131 }, { label: "Today", value: 128, now: true }] },
}

export default function Example() {
  const [seconds, setSeconds] = React.useState(754), [media, setMedia] = React.useState({ microphone: true, camera: true, captions: true })
  const [strokes, setStrokes] = React.useState([CIRCLE]), [words, setWords] = React.useState<BoardWords[]>([{ id: "w1", by: "dr", color: "rose", at: [380, 164], text: "New tablet" }]), pointers: BoardPointer[] = [{ name: "Maya", color: "green", at: [891, 609] }]
  const [agreed, setAgreed] = React.useState<Agreement[]>([
    { id: "1", text: "Keep taking lisinopril", detail: "10 mg, every morning", on: true }, { id: "2", text: "Measure on Mondays", detail: "Before breakfast, sitting down", on: true },
    { id: "3", text: "Note when a headache starts", detail: "And what you ate", on: false }, { id: "4", text: "Talk again on 25 January", detail: "By video", on: false },
  ])
  React.useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t) }, [])
  return (
    <CallBoardScreen
      person={{ id: "maya", name: "Maya", fullName: "Maya Placeholder", drawing: PATIENT }} self={{ id: "you", name: "You", drawing: DOCTOR }} warning="Allergic to sulfa drugs"
      seconds={seconds} media={media} onMediaChange={setMedia} caption="The headaches are less often now. Maybe once a week, and mostly in the evening."
      board={BOARD} strokes={strokes} words={words} pointers={pointers}
      onDraw={(s) => setStrokes((all) => [...all, { ...s, id: String(Date.now()), by: "you" }])} onWrite={(w) => setWords((all) => [...all, { ...w, id: String(Date.now()), by: "you" }])}
      onUndo={() => setStrokes((all) => { const mine = all.filter((s) => s.by === "you"); return all.filter((s) => s !== mine[mine.length - 1]) })}
      onClearMine={() => { setStrokes((all) => all.filter((s) => s.by !== "you")); setWords((all) => all.filter((w) => w.by !== "you")) }}
      agreed={agreed} onAgreedChange={(item, on) => setAgreed((all) => all.map((a) => (a.id === item.id ? { ...a, on } : a)))} onAddAgreed={(text) => setAgreed((all) => [...all, { id: String(all.length + 1), text, on: true }])}
      helper={{ name: "Interpreter", detail: "Spanish, on the line" }} shared={{ title: "Maya sees this too", detail: "She can point and draw on it from her phone." }}
      agreedDetail="She gets this when you hang up" sendDetail="In Spanish and English, on her phone"
      onPoint={NOTHING} onAddPicture={NOTHING} onChangeBoard={NOTHING} onViewChange={NOTHING} onSaveBoard={NOTHING} onBack={NOTHING} onLeave={NOTHING}
    />
  )
}
