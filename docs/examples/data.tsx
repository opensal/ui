import { Allergies } from "@/components/opensal/blocks/allergies"
import { ClinicalProvider, useRecords } from "@/components/opensal/shared/data/hooks"
import { createMockAdapter } from "@/components/opensal/shared/data/mock"
import { Spinner } from "@/components/opensal/ui/spinner"

// Make it once, outside your components. In a real app this is createHttpAdapter({ url: "/api/clinical" }).
const adapter = createMockAdapter({ delay: 300 })

function AllergyList({ patientId }: { patientId: string }) {
  const { items, status, add, withdraw } = useRecords(patientId, "allergies")
  if (status === "loading") return <Spinner />
  return <Allergies className="w-full max-w-xl" allergies={items} onAdd={add} onWithdraw={withdraw} />
}

export default function Example() {
  return (
    <ClinicalProvider adapter={adapter}>
      <AllergyList patientId="demo-0042" />
    </ClinicalProvider>
  )
}
