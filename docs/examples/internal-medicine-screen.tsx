import * as React from "react"

import { InternalMedicineScreen } from "@/components/opensal/screens/internal-medicine"
import { LabResultIcon } from "@/components/opensal/shared/icons"
import type { MedicineAnswer } from "@/components/opensal/specialty/medicine-review"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  const [answers, setAnswers] = React.useState<Record<string, MedicineAnswer>>({ metformin: "keep", atorvastatin: "keep" })
  return (
    <InternalMedicineScreen
      name="Rowan Sample"
      details={<>Female, 58 years, born 14 Mar 1968. Record <span className="font-mono whitespace-nowrap">DEMO-0042</span>. Follow-up today at 9:30 AM</>}
      actions={<><Button variant="secondary"><Icon icon={LabResultIcon} />Order tests</Button><Button>Write note</Button></>}
      steps={["Check-in", "Vitals", "Problems", "Medicines", "Plan", "Note"]}
      step={2}
      facts={[{ value: "Penicillin allergy", note: "hives, confirmed" }, { label: "Weight today", value: "71.5 kg" }]}
      critical={{ title: "Potassium is 6.2 mmol/L", children: ", from 7:40 this morning. No one has acknowledged it yet.", onTrend: () => undefined, onReview: () => undefined }}
      problems={{
        onAddProblem: () => undefined, onAddStep: () => undefined,
        problems: [
          { id: "dm", name: "Type 2 diabetes", since: "Since 2019", value: "7.8", unit: "%", goal: "HbA1c, goal under 7", trend: { values: [8.6, 8.3, 8.1, 7.9, 7.8], labels: ["Dec", "Mar", "Jun", "Sep", "Dec"], goal: [6.4, 7], scale: [6.4, 8.8], status: "high" }, medicines: [{ name: "Metformin 500 mg", how: "twice a day" }], plan: ["Repeat HbA1c in 3 months"] },
          { id: "bp", name: "High blood pressure", since: "Since 2017", value: "136/82", unit: "mmHg", goal: "Goal under 130/80", trend: { values: [152, 148, 150, 144, 138, 136], labels: ["Feb", "Apr", "Jun", "Aug", "Oct", "Dec"], goal: [122, 130], scale: [122, 156], status: "high" }, medicines: [{ name: "Lisinopril 20 mg", how: "once a day" }], plan: ["Home readings for 2 weeks"] },
          { id: "ckd", name: "Kidney disease, stage 3a", since: "Since 2024", value: "48", unit: "mL/min", goal: "eGFR, was 52 in Sep", trend: { values: [58, 56, 55, 52, 48], labels: ["Dec", "Mar", "Jun", "Sep", "Dec"], goal: [60, 72], scale: [42, 72], status: "low" }, medicines: [{ name: "No kidney medicine", how: "on the list" }], plan: ["Urine albumin today"] },
          { id: "chol", name: "High cholesterol", since: "Since Jun 2026", value: "96", unit: "mg/dL", goal: "LDL, goal under 70", trend: { values: [148, 131, 118, 102, 96], labels: ["Dec", "Mar", "Jun", "Sep", "Dec"], goal: [60, 70], scale: [60, 155], status: "high" }, medicines: [{ name: "Atorvastatin 40 mg", how: "at night" }], plan: ["Keep the same dose"] },
        ],
      }}
      medicines={{
        title: "What she really takes", onAnswer: (m, answer) => setAnswers({ ...answers, [m.id]: answer }),
        medicines: [
          { id: "lisinopril", name: "Lisinopril", dose: "20 mg, once a day", taking: "Takes it as written", rule: "Clinic rule: review when potassium is high" },
          { id: "metformin", name: "Metformin", dose: "500 mg, twice a day", taking: "Misses the evening dose twice a week" },
          { id: "atorvastatin", name: "Atorvastatin", dose: "40 mg, at night", taking: "Takes it as written" },
          { id: "ibuprofen", name: "Ibuprofen", dose: "400 mg, as needed", taking: "Bought without a prescription, takes it 3 times a week", rule: "Clinic rule: avoid with kidney disease" },
        ].map((m) => ({ ...m, answer: answers[m.id] ?? null })),
      }}
      due={{
        title: "Due for her", action: <span className="whitespace-nowrap text-muted-foreground">From your clinic’s rules</span>, onAct: () => undefined,
        items: [{ id: "eye", name: "Eye exam", detail: "Diabetes, last one Nov 2025", action: "Refer" }, { id: "foot", name: "Foot check", detail: "Diabetes, last one Jan 2026", action: "Record" }, { id: "flu", name: "Flu vaccine", detail: "This season", action: "Record" }, { id: "shingles", name: "Shingles vaccine", detail: "Age 50 and over", action: "Record" }, { id: "colon", name: "Colon cancer screening", detail: "Done 2023, next 2033", done: "Up to date" }],
      }}
    />
  )
}
