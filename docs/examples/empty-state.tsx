import { AllergyIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { EmptyState } from "@/components/opensal/ui/empty-state"

export default function Example() {
  return (
    <EmptyState icon={AllergyIcon} title="No allergies recorded" description="This does not mean the patient has none. Ask, then record the answer.">
      <Button variant="secondary">Record allergies</Button>
    </EmptyState>
  )
}
