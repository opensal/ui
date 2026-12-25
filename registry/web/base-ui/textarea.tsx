"use client"

import * as React from "react"
import { Input as BaseInput } from "@base-ui/react/input"

type TextareaProps = Omit<React.ComponentProps<"textarea">, "onChange" | "defaultValue" | "value"> & { value?: string; defaultValue?: string; onValueChange?: (value: string) => void }

/** Base UI's input renders the textarea, so it stays wired to its Field. */
function Textarea({ onValueChange, value, defaultValue, ...props }: TextareaProps) {
  return <BaseInput data-slot="textarea" value={value} defaultValue={defaultValue} onValueChange={(next) => onValueChange?.(next)} render={<textarea {...props} />} />
}

export { Textarea }
