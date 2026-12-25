import { Field, FieldLabel } from "@/components/opensal/ui/field"
import { Option } from "@/components/opensal/ui/option"
import { Radio, RadioGroup } from "@/components/opensal/ui/radio-group"

export default function Example() {
  return (
    <Field name="smoking" className="gap-2">
      <FieldLabel>Smoking</FieldLabel>
      <RadioGroup defaultValue="stopped">
        <Option><Radio value="never" />Never</Option>
        <Option><Radio value="stopped" />Stopped</Option>
        <Option><Radio value="current" />Current</Option>
      </RadioGroup>
    </Field>
  )
}
