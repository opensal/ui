import { Checkbox } from "@/components/opensal/ui/checkbox"
import { Option } from "@/components/opensal/ui/option"

export default function Example() {
  return (
    <div className="flex flex-col gap-1">
      <Option><Checkbox />Take with food</Option>
      <Option><Checkbox />Patient reported this medicine</Option>
    </div>
  )
}
