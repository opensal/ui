import { FactList } from "@/components/opensal/specialty/fact-list"
import { VisitRow, VisitScreen } from "@/components/opensal/specialty/visit"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  return (
    <VisitScreen
      trail={[{ label: "Patients today", href: "#visit" }]}
      name="Rowan Sample"
      details={<>Female, 58 years. Record <span className="font-mono whitespace-nowrap">DEMO-0042</span>. Follow-up today at 9:30 AM</>}
      actions={<Button>Finish visit</Button>}
      steps={["Check-in", "Exam", "Plan", "Note"]}
      step={1}
      facts={[{ value: "Penicillin allergy", note: "hives, confirmed" }, { label: "Weight today", value: "71.5 kg" }]}
    >
      <VisitRow>
        <FactList title="Why they are here" className="flex-1" facts={[{ label: "Main reason", value: "Tired for two weeks" }, { label: "Since", value: "Early December" }]} />
        <FactList title="At home" className="flex-1" facts={[{ label: "Lives with", value: "Her sister" }, { label: "Smoking", value: "Never" }]} />
      </VisitRow>
    </VisitScreen>
  )
}
