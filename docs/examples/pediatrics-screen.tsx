import { PediatricsScreen } from "@/components/opensal/screens/pediatrics"
import { PrinterIcon } from "@/components/opensal/shared/icons"
import { CDC_HEIGHT_GIRLS } from "@/components/opensal/specialty/growth-track"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const AGES = [24, 30, 36, 42, 48.3], over = (values: number[]) => values.map((value, i) => ({ months: AGES[i], value }))

export default function Example() {
  return (
    <PediatricsScreen
      name="Ada Example"
      details={<>Girl, 4 years, born 18 Dec 2022. Record <span className="font-mono whitespace-nowrap">DEMO-0204</span>. Here with Cleo Example, her mother</>}
      actions={<><Button variant="secondary"><Icon icon={PrinterIcon} />Print school form</Button><Button>Finish visit</Button></>}
      steps={["Check-in", "Growth", "Milestones", "Exam", "Vaccines", "Advice"]}
      step={2}
      facts={[{ value: "Peanut allergy", note: "hives, confirmed" }, { label: "Weight today", value: "16.2 kg" }, { value: "No regular medicines" }]}
      growth={{ from: 24, to: 72, measures: [{ id: "height", label: "Height", unit: "cm", reference: CDC_HEIGHT_GIRLS, points: over([84.6, 89.1, 93.5, 97.4, 101.6]) }, { id: "weight", label: "Weight", unit: "kg", points: over([12, 13.1, 14.2, 15.1, 16.2]) }, { id: "bmi", label: "BMI", unit: "kg/m²", points: over([16.8, 16.5, 16.2, 15.9, 15.7]) }] }}
      milestones={{
        title: "Milestones at 4 years", onGoThrough: () => undefined,
        // Made-up rows. Use the list your clinic screens with.
        milestones: [
          { id: "m1", text: "Comforts a friend who is upset", area: "Social", answer: "yes" }, { id: "m2", text: "Talks in full sentences", area: "Language", answer: "yes" },
          { id: "m3", text: "Answers who, what and where", area: "Language", answer: "yes" }, { id: "m4", text: "Knows some colors", area: "Thinking", answer: "yes" },
          { id: "m5", text: "Draws a person with a head and legs", area: "Thinking", answer: "not_yet" }, { id: "m6", text: "Catches a big ball", area: "Movement", answer: "yes" },
          { id: "m7", text: "Holds a crayon like a pencil", area: "Movement", answer: null },
        ],
      }}
      vaccines={{
        ages: ["Birth", "2 mo", "4 mo", "6 mo", "12 mo", "15 mo", "4 years"], now: 6, onRecordDue: () => undefined,
        rows: [
          { id: "hepb", name: "Hepatitis B", doses: ["given", "given", null, "given", null, null, null] }, { id: "dtap", name: "DTaP", doses: [null, "given", "given", "given", null, "given", "due"] },
          { id: "polio", name: "Polio", doses: [null, "given", "given", "given", null, null, "due"] }, { id: "pcv", name: "Pneumococcal", doses: [null, "given", "given", "given", "given", null, null] },
          { id: "mmr", name: "MMR", doses: [null, null, null, null, "given", null, "due"] }, { id: "var", name: "Chickenpox", doses: [null, null, null, null, "given", null, "due"] },
        ],
      }}
      home={{ title: "At home", facts: [{ label: "Lives with", value: "Mother and brother" }, { label: "Preschool", value: "Starts in January" }, { label: "Sleep", value: "10 hours, one nap" }, { label: "Dentist", value: "Seen in October" }, { label: "Vision and hearing", status: { kind: "pending", label: "Test today" } }, { label: "May consent for her", value: "Cleo Example, mother" }] }}
    />
  )
}
