import { BloodPressureIcon, WeightIcon } from "@/components/opensal/shared/icons"
import { FactList } from "@/components/opensal/specialty/fact-list"

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      <FactList readings title="Today" facts={[{ icon: BloodPressureIcon, label: "Blood pressure", value: "118/72", unit: "mmHg", status: { kind: "normal" } }, { icon: WeightIcon, label: "Weight", value: "68.4", unit: "kg" }]} />
      <FactList title="At home" facts={[{ label: "Lives with", value: "Mother and brother" }, { label: "Sleep" }, { label: "Vision and hearing", status: { kind: "pending", label: "Test today" } }]} />
    </div>
  )
}
