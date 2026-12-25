import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@/components/opensal/ui/field"

export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field name="substance">
        <FieldLabel>Allergic to</FieldLabel>
        <Input placeholder="Medicine, food or other" />
        <FieldDescription>A clinician reviews this before it joins the record.</FieldDescription>
      </Field>
      <Field name="dose" invalid>
        <FieldLabel>Dose in mg</FieldLabel>
        <Input defaultValue=".5" inputMode="decimal" />
        <FieldError>Write 0.5, with the zero first</FieldError>
      </Field>
    </div>
  )
}
