import { BellyMap, DecisionCard, OperationCard } from "@/components/opensal/specialty/operation"

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      <DecisionCard title="Surgeon to decide" by="Before 9 AM" call="Dr. Test" onCall={() => undefined} onRecord={() => undefined}>He took his blood thinner 12 hours ago. Your clinic’s rule for this operation is 48 hours.</DecisionCard>
      <OperationCard title="Gallbladder removal, keyhole" picture={<BellyMap where="one at the navel and one under the breastbone" cuts={[{ x: 92, y: 144, length: 12, label: [118, 144] }, { x: 94, y: 84, length: 8, label: [116, 84] }]} />} facts={[{ label: "Surgeon", value: "Dr. Test" }, { label: "Expected", value: "75 minutes" }]} />
    </div>
  )
}
