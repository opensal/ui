import { TreatmentPlan } from "@/components/opensal/specialty/treatment-plan"

export default function Example() {
  return <TreatmentPlan steps={[{ id: "1", when: "Today", tooth: 14, treatment: "Filling, two surfaces", answer: "agreed" }, { id: "2", when: "Visit 2", tooth: 29, treatment: "Filling, one surface", answer: "waiting" }, { id: "3", when: "Visit 2", area: "Upper right", treatment: "Whitening", answer: "declined" }]} />
}
