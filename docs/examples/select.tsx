import { Field, FieldLabel } from "@/components/opensal/ui/field"
import { Select } from "@/components/opensal/ui/select"

export default function Example() {
  return (
    <Field name="route" className="w-64">
      <FieldLabel>How it is taken</FieldLabel>
      <Select placeholder="Choose one" options={[{ value: "mouth", label: "By mouth" }, { value: "skin", label: "On the skin" }, { value: "inhaled", label: "Breathed in" }]} />
    </Field>
  )
}
