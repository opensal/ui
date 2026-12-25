import { Prescriptions } from "@/components/opensal/blocks/prescriptions"

export default function Example() {
  return (
    <Prescriptions
      className="w-full"
      prescriptions={[
        { id: "r1", medicine: { text: "Lisinopril" }, strength: "20 mg", directions: "One tablet, once a day", prescriber: "Dr. Test", date: "2026-02-03", refills: 3 },
        { id: "r2", medicine: { text: "Naproxen" }, strength: "250 mg", directions: "One tablet, as needed", prescriber: "Dr. Mock", date: "2026-01-12", ended: "2026-09-28" },
      ]}
    />
  )
}
