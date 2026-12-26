import { DentistryScreen } from "@/components/opensal/screens/dentistry"
import { EyeIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  return (
    <DentistryScreen
      name="Maya Placeholder"
      details={<>Female, 34 years, born 2 Aug 1992. Record <span className="font-mono whitespace-nowrap">DEMO-0108</span>. Exam today at 10:00 AM</>}
      actions={<><Button variant="secondary"><Icon icon={EyeIcon} />X-rays</Button><Button>Finish exam</Button></>}
      steps={["Check-in", "Exam", "Plan", "Consent", "Treatment", "Note"]}
      step={1}
      facts={[{ value: "Latex allergy", note: "rash, confirmed" }, { value: "No blood thinners" }, { label: "Last seen", value: "12 Jun" }]}
      teeth={{
        teeth: {
          1: { missing: true }, 16: { missing: true }, 17: { missing: true }, 32: { missing: true },
          3: { crown: true, rootCanal: true },
          19: { surfaces: { occlusal: "filling" } },
          29: { surfaces: { distal: "decay" } },
          30: { surfaces: { mesial: "filling", occlusal: "filling", distal: "filling" } },
        },
        defaultTooth: 14,
        defaultDrafts: { 14: { surfaces: { mesial: "decay", occlusal: "decay" }, note: "Sensitive to cold for two weeks" } },
        onSave: () => ({ ok: true }),
      }}
      gums={{
        title: "Gum depths, lower left",
        limit: 3,
        teeth: [
          { tooth: 18, depths: [5, 4, 6], bleeding: true }, { tooth: 19, depths: [4, 3, 5], bleeding: true },
          { tooth: 20, depths: [3, 2, 3] }, { tooth: 21, depths: [3, 2, 3] }, { tooth: 22, depths: [2, 2, 3] },
          { tooth: 23, depths: [2, 1, 2] }, { tooth: 24, depths: [2, 2, 2] },
        ],
      }}
      plan={[
        { id: "p1", when: "Today", tooth: 14, treatment: "Filling, two surfaces", answer: "agreed" },
        { id: "p2", when: "Today", area: "Lower left", treatment: "Deep clean below the gum", answer: "agreed" },
        { id: "p3", when: "Visit 2", tooth: 29, treatment: "Filling, one surface", answer: "waiting" },
        { id: "p4", when: "In 6 months", area: "All", treatment: "Check-up and gum depths", answer: "not_booked" },
      ]}
      onAddToPlan={() => undefined}
      onEnterDepths={() => undefined}
      onShowPatient={() => undefined}
    />
  )
}
