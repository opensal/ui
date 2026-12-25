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

/** Without `match`, it follows the field's own `invalid`, as it does on UI SDK. */
function FieldError({ match, ...props }: BaseField.Error.Props) {
  return <BaseField.Error data-slot="field-error" match={match ?? true} {...props} />
}

export { Field, FieldDescription, FieldError, FieldLabel }
