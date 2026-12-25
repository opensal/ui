import * as React from "react"

import { cn } from "../lib/utils"
import { Input } from "./field"

/** Grows with its text, so it always keeps its corners. Put it in a Field with a FieldLabel. */
function Textarea({ className, ...props }: React.ComponentProps<typeof Input>) {
  return <Input multiline textAlignVertical="top" {...props} shape="default" className={cn("h-auto min-h-27.5 py-2.5 text-base/5.5", className)} />
}

export { Textarea }
