"use client"

import * as React from "react"
import { Field as BaseField } from "@base-ui/react/field"

const Invalid = React.createContext(false)

function Field(props: BaseField.Root.Props) {
  return <Invalid.Provider value={!!props.invalid}><BaseField.Root data-slot="field" {...props} /></Invalid.Provider>
}
function FieldLabel(props: BaseField.Label.Props) {
  return <BaseField.Label data-slot="field-label" {...props} />
}
function FieldDescription(props: BaseField.Description.Props) {
  return <BaseField.Description data-slot="field-description" {...props} />
}

/** Without `match`, it follows the field's own `invalid`, as it does on UI SDK. */
function FieldError({ match, ...props }: BaseField.Error.Props) {
  return <BaseField.Error data-slot="field-error" match={match ?? React.useContext(Invalid)} {...props} />
}

export { Field, FieldDescription, FieldError, FieldLabel }
