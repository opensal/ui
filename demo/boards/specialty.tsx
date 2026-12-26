// The specialty parts with callbacks that say what they were told, for the behaviour and agent tests.
import * as React from "react"
import { NavLink, Sidebar, SidebarNav } from "../../registry/web/ui/navigation"
import { HomeIcon } from "../../registry/shared/icons"
import { SurgeryScreen } from "../../registry/web/screens/surgery"
import { CriticalBanner } from "../../registry/web/specialty/critical-banner"
import { DueList } from "../../registry/web/specialty/due-list"
import { GrowthTrack, CDC_HEIGHT_GIRLS } from "../../registry/web/specialty/growth-track"
import { MedicineReview, type MedicineAnswer } from "../../registry/web/specialty/medicine-review"
import { CycleChart } from "../../registry/web/specialty/cycle-chart"
import { ScreeningHistory } from "../../registry/web/specialty/screening-history"
import { TreatmentChoices, type ChoiceAnswer } from "../../registry/web/specialty/treatment-choices"
import { PregnancyTimeline } from "../../registry/web/specialty/pregnancy"
import { ResultTrend } from "../../registry/web/specialty/result-trend"
import { AnswerList, PHQ9, ScoreTrend } from "../../registry/web/specialty/scores"
import { SessionNote } from "../../registry/web/specialty/session-note"
import type { CheckItem } from "../../registry/web/specialty/surgery-checklist"
import { ToothChart, ToothPanel, useTeeth, type Teeth } from "../../registry/web/specialty/teeth"

const Part = ({ name, children }: { name: string; children: React.ReactNode }) => <div data-spec={name}>{children}</div>
export function Specialty() {
  const [log, setLog] = React.useState<string[]>([]), say = (s: string) => setLog((l) => [...l, s])
  const [teeth, setTeeth] = React.useState<Teeth>({ 3: { crown: true } }), tries = React.useRef<string[]>([])
  const chart = useTeeth({ teeth, defaultTooth: 14, onSave: (n, f, o) => { tries.current.push(o.idempotencyKey); if (tries.current.length === 1) return { error: "The clinic could not be reached." }; setTeeth((t) => ({ ...t, [n]: f })); say(`tooth ${n} ${JSON.stringify(f)} same key ${tries.current[0] === o.idempotencyKey}`); return { ok: true } } })
  const [answers, setAnswers] = React.useState<Record<string, MedicineAnswer>>({}), [items, setItems] = React.useState<CheckItem[]>([{ id: "1", text: "Consent signed", state: "done" }, { id: "2", text: "Contact lenses out", state: "todo" }]), [decided, setDecided] = React.useState(false), [note, setNote] = React.useState<Record<string, string>>({})
  const [choice, setChoice] = React.useState<ChoiceAnswer | null>(null)
  return (
    <div className="flex w-336 flex-col gap-5 bg-background">
      <output data-testid="log">{log.join(" | ")}</output>
      <Part name="Teeth"><ToothChart chart={chart} /><ToothPanel chart={chart} /></Part>
      <Part name="Scores"><ScoreTrend dates={["1 Dec", "8 Dec", "Today"]} series={[{ form: PHQ9, scores: [16, null, 11] }]} /></Part>
      <Part name="Answers"><AnswerList form={PHQ9} answers={[1, 0, 0, 0, 0, 0, 0, 0, 1]} onRecordAsked={() => say("asked")} /></Part>
      <Part name="Unfinished"><AnswerList form={PHQ9} answers={[1, 0, 0, 0, null, 0, 0, 0, 0]} /></Part>
      <Part name="Note"><SessionNote parts={[{ id: "said", label: "What they said" }]} values={note} onValueChange={(id, v) => setNote({ ...note, [id]: v })} onOpenPrivateNotes={() => say("private")} /></Part>
      <Part name="Medicines"><MedicineReview title="Medicines" medicines={[{ id: "a", name: "Metformin", dose: "500 mg", taking: "As written", answer: answers.a ?? null }]} onAnswer={(m, a) => { setAnswers({ [m.id]: a }); say(`${m.name} ${a}`) }} /></Part>
      <Part name="Critical"><CriticalBanner title="Potassium is 6.2 mmol/L" onReview={() => say("reviewed")} /></Part>
      <Part name="Result"><ResultTrend title="PSA" unit="ng/mL" points={[{ when: "Today", value: 40 }]} range={{ high: 4 }} onAcknowledge={() => say("acknowledged")} /></Part>
      <Part name="Due"><DueList title="Due" items={[]} first={{ name: "Flu vaccine", reason: "Before winter", onRecord: () => say("recorded"), onDeclined: () => say("declined") }} /></Part>
      <Part name="Growth"><GrowthTrack from={24} to={72} measures={[{ id: "h", label: "Height", unit: "cm", reference: CDC_HEIGHT_GIRLS, points: [{ months: 48, value: 101.6 }] }, { id: "w", label: "Weight", unit: "kg", points: [{ months: 48, value: 16.2 }] }]} /></Part>
      <Part name="Pregnancy"><PregnancyTimeline due="2027-03-13" today="2026-12-22" events={[]} onChangeDue={() => say("due date")} /></Part>
      <Part name="Cycles"><CycleChart title="Cycles" today="2026-12-10" cycles={[{ start: "2026-11-10", days: [{ day: 1, flow: "heavy" }, { day: 2, flow: "light" }, { day: 20, flow: "spotting" }] }, { start: "2026-12-09", days: [{ day: 1, flow: "heavy", cramps: true }] }]} /></Part>
      <Part name="Choices"><TreatmentChoices title="Choices" question="Can still try for a baby" choices={[{ id: "t", name: "Tablets", about: "Only on heavy days", fact: "Yes", answer: choice }]} onAnswer={(c, a) => { setChoice(a); say(`${c.name} ${a}`) }} /></Part>
      <Part name="Screening"><ScreeningHistory title="Screening" tests={[]} /></Part>
      <Part name="Surgery">
        <SurgeryScreen sidebar={<Sidebar><SidebarNav><NavLink href="#home" icon={HomeIcon}>Home</NavLink></SidebarNav></Sidebar>} trail={[{ label: "Patients today", href: "#today" }]} name="Dev Testcase" steps={["Booked", "Day of surgery"]} step={1} facts={[]} onSend={() => say("sent to the operating room")}
          day={{ stages: [{ name: "Operation", from: "09:00", to: "10:00" }] }} checklist={{ phases: [{ id: "before", label: "Before", items }], onCheck: (i) => { setItems((l) => l.map((x) => (x.id === i.id ? { ...x, state: "done" } : x))); say(`checked ${i.text}`) } }}
          decision={decided ? undefined : { title: "Surgeon to decide", children: "Blood thinner", onRecord: () => { setDecided(true); say("decided") } }} operation={{ title: "Operation", facts: [] }} />
      </Part>
    </div>
  )
}
