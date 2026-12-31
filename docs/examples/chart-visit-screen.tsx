import * as React from "react"

import { ChartVisitScreen, type ChartDifference } from "@/components/opensal/main/chart-visit"
import { AllergyIcon, BloodPressureIcon, CalendarIcon, CapsuleIcon, EditIcon, FileIcon, LabResultIcon, MessageIcon, PhoneIcon, ProblemListIcon, UploadIcon, UsersIcon, WeightIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const NOTHING = () => undefined
const PARTS = ["Overview", "Notes", "Vitals", "Medicines", "Labs", "Files", "Billing", "Mail"]

export default function Example() {
  const [note, setNote] = React.useState("")
  const [differences, setDifferences] = React.useState<ChartDifference[]>([
    { id: "allergy", kind: "Allergy", theirs: "Shellfish, lip swelling", chart: "Not on the chart yet" },
    { id: "phone", kind: "Phone", theirs: "555 0188", chart: "The chart says 555 0142" },
    { id: "medicine", kind: "Medicine", theirs: "Ibuprofen 400 mg, most days", chart: "Not on the chart yet" },
  ])
  return (
    <ChartVisitScreen
      trail={[{ label: "Patients today", href: "#today" }]}
      person={{ name: "Rowan Sample", initials: "RS", about: "58 years, born 14 Mar 1968", age: "58 years", record: "DEMO-0042", warning: "Allergic to penicillin" }}
      actions={<><Button variant="secondary"><Icon icon={MessageIcon} size={20} />Message</Button><Button variant="secondary"><Icon icon={UploadIcon} size={20} />Upload</Button><Button variant="secondary"><Icon icon={FileIcon} size={20} />Send forms</Button><Button><Icon icon={EditIcon} size={20} />Start note</Button></>}
      sections={PARTS.map((label, i) => ({ label, href: `#${label.toLowerCase()}`, current: i === 0, count: label === "Notes" ? 12 : undefined }))}
      place={{ title: "In room 2 since 9:22", detail: "Follow-up for blood pressure and diabetes. 30 minutes with you.", short: "Blood pressure and diabetes", action: "Check out", onAction: NOTHING }}
      facts={[{ icon: AllergyIcon, name: "Penicillin", detail: "hives", alert: true }, { icon: ProblemListIcon, name: "Diabetes, high blood pressure, kidney disease 3a" }, { icon: CapsuleIcon, name: "3", detail: "medicines" }]}
      measures={[
        { id: "k", label: "Potassium", icon: LabResultIcon, hue: "rose", value: "6.2", unit: "mmol/L", status: { kind: "critical" } },
        { id: "bp", label: "Blood pressure", icon: BloodPressureIcon, hue: "violet", value: "136/82", status: { kind: "high" } },
        { id: "w", label: "Weight", icon: WeightIcon, hue: "teal", value: "71.4", unit: "kg", trend: [74, 73.6, 73, 72.4, 72, 71.4], trendLabels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
      ]}
      differences={differences}
      // Save the choice in your own system, then show it here.
      onChoose={(d, choice) => setDifferences((all) => all.map((x) => (x.id === d.id ? { ...x, choice: choice ?? undefined } : x)))}
      words={{ form: "Her intake form says something different", formShort: "Her form differs", use: "Use hers", contact: "Reach her" }}
      note={note} onNoteChange={setNote} onSaveNote={NOTHING} onUseTemplate={NOTHING} onDictate={NOTHING} onAttach={NOTHING}
      events={[
        { id: "1", kind: "visit", title: "Blood pressure visit", detail: "You, 30 minutes", when: "Today" },
        { id: "2", kind: "result", title: "Potassium 6.2", detail: "Critical, not seen yet", when: "9:10" },
        { id: "3", kind: "message", title: "Asked about dizziness", detail: "Answered by Nurse Demo", when: "22 Dec" },
        { id: "4", kind: "money", title: "Paid $40.00", detail: "Visit on 9 November", when: "10 Nov" },
        { id: "5", kind: "visit", title: "Diabetes check", detail: "HbA1c went down to 7.8", when: "9 Nov" },
        { id: "6", kind: "result", title: "Eye photo", detail: "No damage seen", when: "2 Oct" },
        { id: "7", kind: "visit", title: "New knee pain", detail: "Sent to physiotherapy", when: "14 Sep" },
      ]}
      contacts={[{ id: "1", icon: PhoneIcon, name: "555 0142", detail: "mobile, texts are fine" }, { id: "2", icon: UsersIcon, name: "Lee Sample", detail: "daughter, may be told results" }, { id: "3", icon: CalendarIcon, name: "12 January", detail: "next visit" }]}
      onBack={NOTHING} onMessage={NOTHING} onMore={NOTHING} onStartNote={NOTHING}
    />
  )
}
