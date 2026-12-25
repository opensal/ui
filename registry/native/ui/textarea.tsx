import * as React from "react"

import { cn } from "../lib/utils"
import { Input } from "./field"

/** Grows with its text. Put it in a Field with a FieldLabel. */
function Textarea({ className, ...props }: React.ComponentProps<typeof Input>) {
  return <Input multiline textAlignVertical="top" {...props} className={cn("h-auto min-h-24 py-2.5", className)} />
}

export { Textarea }
