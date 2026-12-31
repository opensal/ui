import { HeartPulseIcon } from "@/components/opensal/shared/app-icons"
import { AllergyIcon, EditIcon, EyeIcon, FileIcon, GlucoseIcon, MessageIcon, UploadIcon, WeightIcon } from "@/components/opensal/shared/icons"
import { BoneIcon, KidneysIcon } from "@/components/opensal/shared/main-icons"
import { ChartBodyScreen, type BodyArea } from "@/components/opensal/main/chart-body"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const NOTHING = () => undefined
const lately = (all: [string, string][]) => all.map(([when, what]) => ({ when, what }))
const AREAS: BodyArea[] = [
  { id: "heart", name: "Heart", title: "Heart and pressure", icon: HeartPulseIcon, hue: "rose", at: [143, 142], summary: "Blood pressure 136/82", status: { kind: "high" }, since: "Since 2017", text: "Close to her goal of 130/80. No chest pain, no swelling.", measure: { label: "Blood pressure, mmHg", note: "goal 130", value: "136", values: [152, 146, 141, 138, 137, 136], labels: ["Sep", "Dec", "Mar", "Jun", "Sep", "Dec"], line: 130 }, medicines: [{ name: "Lisinopril", dose: "20 mg, mornings" }, { name: "Atorvastatin", dose: "40 mg, at night" }], lately: lately([["Today", "136/82 before the visit"], ["9 Nov", "Goal moved to 130/80"], ["3 Jun", "Walking every day"]]), watch: "Lisinopril can raise potassium. Check it before a refill." },
  { id: "kidneys", name: "Kidneys", icon: KidneysIcon, hue: "teal", at: [104, 222], summary: "Potassium 6.2", status: { kind: "critical" }, since: "Since 2024", text: "Slowly losing strength, about 7 points a year. Potassium is 6.2 today.", measure: { label: "eGFR, mL/min", note: "60 is the lower limit", value: "48", values: [71, 60, 58, 54, 50, 48], labels: ["Sep", "Dec", "Mar", "Jun", "Sep", "Dec"], line: 60 }, medicines: [{ name: "Lisinopril", dose: "20 mg, mornings" }], lately: lately([["Today", "Potassium 6.2, critical"], ["9 Nov", "Potassium 5.3, high"], ["12 Nov", "Told in person, copy given"]]), watch: "She takes ibuprofen for her knee. It can harm weak kidneys." },
  { id: "sugar", name: "Blood sugar", icon: GlucoseIcon, hue: "violet", at: [146, 204], summary: "Type 2, 7.8 %", status: { kind: "high" }, since: "Since 2019", text: "Going down at every check for three years.", measure: { label: "HbA1c, %", note: "goal 7.0", value: "7.8", values: [9.4, 8.8, 8.6, 8.4, 8.1, 7.8], labels: ["Sep", "Dec", "Mar", "Jun", "Sep", "Dec"], line: 7 }, medicines: [{ name: "Metformin", dose: "500 mg, twice a day" }], lately: lately([["9 Nov", "HbA1c 7.8 percent"], ["14 Sep", "HbA1c 7.9 percent"], ["9 Jun", "Feet checked, all fine"]]), watch: "Metformin needs a kidney check at this level." },
  { id: "eyes", name: "Eyes", icon: EyeIcon, hue: "blue", at: [140, 40], summary: "No damage seen", status: { kind: "normal" }, since: "Checked in October", text: "No damage from diabetes in either eye.", measure: { label: "Years without damage", value: "3", values: [1, 1.4, 1.8, 2.2, 2.6, 3], labels: ["Sep", "Dec", "Mar", "Jun", "Sep", "Dec"] }, medicines: [], lately: lately([["2 Oct", "Photo of both eyes"], ["4 Oct", "Result sent to her phone"], ["8 Oct 25", "Photo, no damage"]]), watch: "Next eye photo is due in October 2027." },
  { id: "knee", name: "Left knee", icon: BoneIcon, hue: "amber", at: [156, 376], summary: "Pain 6 of 10", status: { kind: "pending", label: "Asked" }, since: "Since September", text: "Hurts on stairs. Four physiotherapy sessions so far.", measure: { label: "Pain, 0 to 10", value: "6", values: [3, 5, 7, 7, 6, 6], labels: ["Sep", "Dec", "Mar", "Jun", "Sep", "Dec"], line: 0 }, medicines: [{ name: "Ibuprofen", dose: "400 mg, her own" }], lately: lately([["20 Dec", "Fourth physiotherapy session"], ["22 Sep", "X-ray, no break"], ["14 Sep", "First told us"]]), watch: "Ibuprofen came from her intake form. Nobody has checked it yet." },
]

export default function Example() {
  return (
    <ChartBodyScreen
      trail={[{ label: "Patients today", href: "#today" }]}
      person={{ name: "Rowan Sample", initials: "RS", about: "58 years, born 14 Mar 1968", age: "58 years", record: "DEMO-0042", warning: "Allergic to penicillin" }}
      actions={<><Button variant="secondary"><Icon icon={MessageIcon} size={20} />Message</Button><Button variant="secondary"><Icon icon={UploadIcon} size={20} />Upload</Button><Button variant="secondary"><Icon icon={FileIcon} size={20} />Send forms</Button><Button><Icon icon={EditIcon} size={20} />Start note</Button></>}
      areas={AREAS} defaultArea="kidneys"
      everywhere={[{ id: "1", icon: AllergyIcon, hue: "rose", name: "Penicillin", detail: "Hives. Do not give" }, { id: "2", icon: WeightIcon, hue: "teal", name: "71.4 kg", detail: "Down 2.6 this year" }]}
      words={{ side: "Her", takes: "What she takes for it" }}
      onAddToNote={NOTHING} onAllResults={NOTHING} onBack={NOTHING} onMore={NOTHING}
    />
  )
}
