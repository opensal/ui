import { InsuranceCard } from "@/components/opensal/patient/insurance-card"

export default function Example() {
  return <InsuranceCard company="Sample Health" name="Rowan Sample" member="DEMO-0042" group="0042" back={{ title: "For doctors and pharmacies", lines: ["Call (555) 010-0188", "Payer number DEMO1"] }} />
}
