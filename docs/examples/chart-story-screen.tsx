import { ChartStoryScreen } from "@/components/opensal/main/chart-story"
import { AllergyIcon, CapsuleIcon, EditIcon, FileIcon, GlucoseIcon, LabResultIcon, MessageIcon, UploadIcon, VisitIcon } from "@/components/opensal/shared/icons"
import { BedIcon, KidneysIcon } from "@/components/opensal/shared/main-icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const NOTHING = () => undefined
const points = (all: [number, number][]) => all.map(([at, value]) => ({ at, value }))

export default function Example() {
  return (
    <ChartStoryScreen
      trail={[{ label: "Patients today", href: "#today" }]}
      person={{ name: "Rowan Sample", initials: "RS", about: "58 years, born 14 Mar 1968", age: "58 years", record: "DEMO-0042", warning: "Allergic to penicillin" }}
      actions={<><Button variant="secondary"><Icon icon={MessageIcon} size={20} />Message</Button><Button variant="secondary"><Icon icon={UploadIcon} size={20} />Upload</Button><Button variant="secondary"><Icon icon={FileIcon} size={20} />Send forms</Button><Button><Icon icon={EditIcon} size={20} />Start note</Button></>}
      title="Three years with us"
      summary="Kidney function fell from 71 to 48 over three years. HbA1c fell from 9.4 to 7.8 percent. Three medicines were started. One hospital stay in June 2024."
      // A year with its fraction: 2026.5 is the end of June 2026.
      periods={[
        { id: "3y", label: "3 years", from: 2024, to: 2027, bands: [2024, 2025, 2026].map((y) => ({ label: String(y), from: y, to: y + 1 })) },
        { id: "1y", label: "1 year", from: 2026, to: 2027, bands: ["Jan to Mar", "Apr to Jun", "Jul to Sep", "Oct to Dec"].map((label, i) => ({ label, from: 2026 + i / 4, to: 2026.25 + i / 4 })) },
        { id: "90d", label: "90 days", from: 2026.75, to: 2027, bands: ["October", "November", "December"].map((label, i) => ({ label, from: 2026.75 + i / 12, to: 2026.75 + (i + 1) / 12 })) },
      ]}
      moments={[
        { id: "1", at: 2024.12, icon: VisitIcon, when: "12 February 2024", title: "First visit", text: "Tired and thirsty for months. Blood sugar was high, so she started metformin the same day.", numbers: [{ value: "9.4", label: "HbA1c, %" }, { value: "168/96", label: "Blood pressure" }] },
        { id: "2", at: 2024.46, icon: BedIcon, when: "18 June 2024", title: "Three nights in hospital", text: "A stomach infection left her very dry. Her kidneys dipped and came most of the way back.", numbers: [{ value: "60", label: "eGFR" }, { value: "3", label: "nights" }] },
        { id: "3", at: 2024.95, icon: CapsuleIcon, when: "12 December 2024", title: "Started lisinopril", text: "To protect her kidneys and bring her blood pressure down.", numbers: [{ value: "152/90", label: "Before" }, { value: "138/84", label: "After 3 months" }] },
        { id: "4", at: 2025.42, icon: VisitIcon, when: "3 June 2025", title: "Diabetes check", text: "Walking every day. She asked for a plan she can keep on her phone.", numbers: [{ value: "8.6", label: "HbA1c, %" }, { value: "-4 kg", label: "Since 2024" }] },
        { id: "5", at: 2025.86, icon: LabResultIcon, when: "10 November 2025", title: "Kidney result", value: "54", text: "Now stage 3a. She was told in person and has a copy in her language.", numbers: [{ value: "54", label: "eGFR" }, { value: "Stage 3a", label: "New problem" }] },
        { id: "6", at: 2026.44, icon: CapsuleIcon, when: "9 June 2026", title: "Started atorvastatin", text: "Her heart risk was over the clinic’s limit. No side effects at six weeks.", numbers: [{ value: "4.1", label: "LDL, mmol/L" }, { value: "2.3", label: "After 3 months" }] },
        { id: "7", at: 2026.72, icon: VisitIcon, when: "14 September 2026", title: "New knee pain", text: "Left knee, worse on stairs. Sent to physiotherapy. She now takes ibuprofen for it.", numbers: [{ value: "6 of 10", label: "Pain" }, { value: "4", label: "Sessions so far" }] },
        { id: "8", at: 2026.985, icon: LabResultIcon, critical: true, when: "Today, 9:10 AM", title: "Potassium is too high", value: "6.2", text: "It was 5.3 in November. Ibuprofen with lisinopril and weak kidneys can do this.", numbers: [{ value: "6.2", label: "mmol/L today" }, { value: "48", label: "eGFR" }, { value: "5.3", label: "in November" }] },
      ]}
      lines={[
        { id: "egfr", label: "Kidneys", unit: "eGFR", ink: "teal", low: 46, high: 72, points: points([[2024.12, 71], [2024.5, 60], [2024.95, 63], [2025.42, 58], [2025.86, 54], [2026.44, 52], [2026.72, 50], [2026.985, 48]]) },
        { id: "a1c", label: "Blood sugar", unit: "HbA1c, %", short: "HbA1c, %", ink: "violet", low: 7.7, high: 9.5, points: points([[2024.12, 9.4], [2024.95, 8.8], [2025.42, 8.6], [2025.86, 8.4], [2026.44, 8.1], [2026.72, 7.9], [2026.985, 7.8]]) },
      ]}
      medicines={[{ id: "1", name: "Metformin", from: 2024.14 }, { id: "2", name: "Lisinopril", from: 2024.95 }, { id: "3", name: "Atorvastatin", from: 2026.44 }]}
      nowTitle="Where she is now"
      now={[
        { id: "1", icon: AllergyIcon, hue: "rose", name: "Penicillin", detail: "Hives. Do not give" },
        { id: "2", icon: KidneysIcon, hue: "teal", name: "Kidney disease, stage 3a", detail: "Falling about 7 points a year", status: { kind: "low" } },
        { id: "3", icon: GlucoseIcon, hue: "violet", name: "Type 2 diabetes", detail: "Better every check", status: { kind: "high", label: "7.8 %" } },
        { id: "4", icon: CapsuleIcon, hue: "blue", name: "3 medicines", detail: "All refilled this month" },
      ]}
      onOpenRecord={NOTHING} onBack={NOTHING} onSearch={NOTHING} onMore={NOTHING} onStartNote={NOTHING}
    />
  )
}
