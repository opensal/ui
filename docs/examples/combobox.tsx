import { Combobox } from "@/components/opensal/ui/combobox"
import { Field, FieldLabel } from "@/components/opensal/ui/field"

export default function Example() {
  return (
    <Field name="medicine" className="w-72">
      <FieldLabel>Medicine</FieldLabel>
      <Combobox search placeholder="Search by name" options={["Amlodipine 5 mg", "Lisinopril 10 mg", "Lisinopril 20 mg", "Metformin 500 mg"].map((label) => ({ value: label, label }))} />
    </Field>
  )
}
