import * as React from "react"

import { GynecologyScreen } from "@/components/opensal/screens/gynecology"
import { FileIcon } from "@/components/opensal/shared/icons"
import type { Cycle, Flow } from "@/components/opensal/specialty/cycle-chart"
import type { ChoiceAnswer } from "@/components/opensal/specialty/treatment-choices"
import { WombMap } from "@/components/opensal/specialty/ultrasound"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const WORD: Record<string, Flow> = { S: "spotting", L: "light", M: "medium", H: "heavy" }
/** "MHH" is a medium day and two heavy ones, from day 1. */
const cycle = (start: string, flow: string, cramps: number, spotting?: number): Cycle => ({ start, days: [...[...flow].map((f, i) => ({ day: i + 1, flow: WORD[f], cramps: i < cramps })), ...(spotting ? [{ day: spotting, flow: "spotting" as const }] : [])] })

export default function Example() {
  const [answers, setAnswers] = React.useState<Record<string, ChoiceAnswer>>({ tablets: "maybe" })
  return (
    <GynecologyScreen
      name="Nia Fixture"
      details={<>Female, 36 years, born 3 Apr 1990. Record <span className="font-mono whitespace-nowrap">DEMO-0217</span>. Heavy periods, visit today at 11:00 AM</>}
      actions={<><Button variant="secondary"><Icon icon={FileIcon} />Pregnancy record</Button><Button>Write plan</Button></>}
      steps={["Check-in", "History", "Exam", "Tests", "Choices", "Note"]}
      step={4}
      facts={[{ value: "No known allergies", note: "asked today" }, { value: "Not pregnant", note: "tested today" }, { label: "Taking", value: "Iron tablets" }]}
      cycles={{ title: "Last four cycles", description: "She keeps this on her phone", today: "2026-12-22", heavyLimit: 3, cycles: [cycle("2026-09-14", "MHHHMMLL", 2), cycle("2026-10-13", "MHHHHMLL", 3), cycle("2026-11-09", "HHHHMMMLL", 2, 22), cycle("2026-12-09", "MHHHHMML", 3)] }}
      scan={{
        picture: <WombMap where="One fibroid in the wall on her left side, pushing into the inside" fibroids={[{ x: 180, y: 98, r: 17, label: [216, 112] }]} lining={[130, 110]} />,
        findings: [{ id: "f1", number: 1, name: "Fibroid, 2.4 cm", detail: "In the wall, pushing inside" }, { id: "f2", number: 2, name: "Lining, 9 mm", detail: "Day 14 of her cycle" }, { id: "f3", name: "Both ovaries", detail: "Nothing unusual seen" }],
        measuredBy: "Dr. Sample, 10:20 AM", onOpenScan: () => undefined,
      }}
      result={{ title: "Hemoglobin", unit: "g/dL", range: { low: 12, high: 15.5 }, from: 9, since: "three months", onAcknowledge: () => undefined, points: [{ when: "Mar", value: 12.6 }, { when: "Jun", value: 12.1 }, { when: "Sep", value: 11.2, status: "low" }, { when: "Today", value: 10.4, status: "low" }] }}
      choices={{
        title: "Choices for heavy periods", question: "Can still try for a baby", onAnswer: (c, answer) => setAnswers({ ...answers, [c.id]: answer }),
        // Sample wording. Your clinicians write the real one.
        choices: [
          { id: "tablets", name: "Tablets on heavy days", about: "Less bleeding from the first cycle. She takes them only while she bleeds.", fact: "Yes" },
          { id: "coil", name: "Hormone coil", about: "Lighter periods for years. It also prevents pregnancy.", fact: "After it is taken out" },
          { id: "surgery", name: "Take out the fibroid", about: "A small operation through the vagina. No cuts on the belly.", fact: "Yes, after healing" },
        ].map((c) => ({ ...c, answer: answers[c.id] ?? null })),
      }}
      about={{ title: "What matters to her", facts: [{ label: "Would like a baby", value: "Maybe in two years" }, { label: "Misses work", value: "2 days a month" }, { label: "Birth control now", value: "Condoms" }, { label: "Pregnancy test", status: { kind: "normal", label: "Negative today" } }, { label: "Exam", status: { kind: "normal", label: "She agreed, Nurse Demo present" } }] }}
      screening={{ title: "Cervical screening", due: false, next: { when: "2028", note: "From your clinic’s rules" }, tests: [{ id: "1", when: "2017", result: "Smear, normal" }, { id: "2", when: "2020", result: "Smear, normal" }, { id: "3", when: "2023", result: "HPV test, negative" }] }}
    />
  )
}
