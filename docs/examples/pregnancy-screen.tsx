import { PregnancyScreen } from "@/components/opensal/screens/pregnancy"
import { Status } from "@/components/opensal/clinical/status"
import { BloodPressureIcon, ClockIcon, FileIcon, GlucoseIcon, PulseIcon, UsersIcon, WeightIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const NORMAL = { kind: "normal" } as const

export default function Example() {
  return (
    <PregnancyScreen
      name="Esme Fixture"
      details={<>Female, 31 years, born 7 May 1995. Record <span className="font-mono whitespace-nowrap">DEMO-0189</span>. Second pregnancy, one child</>}
      actions={<><Button variant="secondary"><Icon icon={FileIcon} />Gynecology record</Button><Button>Finish visit</Button></>}
      steps={["Check-in", "Mother", "Baby", "Due now", "Next visit", "Note"]}
      step={2}
      facts={[{ value: "No known allergies", note: "asked today" }, { value: "O negative" }, { label: "Taking", value: "Folic acid, iron" }]}
      pregnancy={{
        due: "2027-03-13", today: "2026-12-22", onChangeDue: () => undefined,
        events: [{ id: "e1", name: "Dating scan", week: 8.6, done: true }, { id: "e2", name: "Blood tests", week: 12.4, done: true }, { id: "e3", name: "Anatomy scan", week: 20.1, done: true }, { id: "e4", name: "Glucose test", week: 24.6, done: true }, { id: "e5", name: "Growth scan", week: 32 }, { id: "e6", name: "Group B strep", week: 36 }],
      }}
      belly={{ within: 2, points: [{ week: 20.1, cm: 20 }, { week: 22.4, cm: 22 }, { week: 24.6, cm: 24 }, { week: 26.4, cm: 25 }, { week: 28.43, cm: 28 }] }}
      today={{
        title: "Mother and baby today", action: <Button variant="secondary">Edit</Button>,
        facts: [
          { icon: BloodPressureIcon, label: "Blood pressure", value: "118/72", unit: "mmHg", status: NORMAL }, { icon: GlucoseIcon, label: "Protein in urine", value: "None", status: NORMAL }, { icon: WeightIcon, label: "Weight", value: "68.4", unit: "kg" },
          { icon: PulseIcon, label: "Baby’s heartbeat", value: "142", unit: "bpm", status: NORMAL }, { icon: UsersIcon, label: "Baby’s position", value: "Head down" }, { icon: ClockIcon, label: "Movements", value: "Felt today" },
        ],
      }}
      due={{
        title: "Due now", onAct: () => undefined,
        first: { name: "Anti-D injection", reason: <>Her blood group is <b className="font-semibold">O negative</b>. Your clinic gives it at 28 weeks.</>, onRecord: () => undefined, onDeclined: () => undefined },
        items: [{ id: "tdap", name: "Whooping cough vaccine", detail: "Weeks 27 to 36", action: "Record" }, { id: "cbc", name: "Repeat blood count", detail: "Hemoglobin was 11.2 in week 12", action: "Order" }, { id: "birth", name: "Birth plan", detail: "Talk about it from now on", action: "Start" }],
      }}
      visits={{
        title: "Visits so far", action: <Button variant="secondary">All 7 visits</Button>,
        columns: ["Pregnancy", "Date", "Blood pressure", "Belly, cm", "Heartbeat, bpm", "Position", "Note"],
        rows: [
          { id: "v4", cells: ["28 w 3 d", "Today", "118/72", "28", "142", "Head down", <Status key="s" kind="draft" />] }, { id: "v3", cells: ["26 w 3 d", "8 Dec", "116/70", "25", "146", "Bottom down", "Glucose test normal"] },
          { id: "v2", cells: ["24 w 4 d", "25 Nov", "112/70", "24", "148", null, "Glucose test taken"] }, { id: "v1", cells: ["20 w 1 d", "25 Oct", "110/68", "20", "150", null, "Anatomy scan normal"] },
        ],
      }}
    />
  )
}
