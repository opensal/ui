"use client"

import { Field as BaseField } from "@base-ui/react/field"

function Field(props: BaseField.Root.Props) {
  return <BaseField.Root data-slot="field" {...props} />
}
function FieldLabel(props: BaseField.Label.Props) {
  return <BaseField.Label data-slot="field-label" {...props} />
}
function FieldDescription(props: BaseField.Description.Props) {
  return <BaseField.Description data-slot="field-description" {...props} />
}

export { Field, FieldDescription, FieldLabel }
