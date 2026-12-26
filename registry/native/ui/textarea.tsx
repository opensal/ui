import * as React from "react"

import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Input } from "./field"

/** Grows with its text. As a pill it is too tall for round ends, so it takes the same curve at its corners. Put it in a Field with a FieldLabel. */
function Textarea({ className, shape, ...props }: React.ComponentProps<typeof Input>) {
  return <Input multiline textAlignVertical="top" {...props} shape={shape} className={cn("h-auto min-h-27.5 py-2.5 text-base/5.5", usePill(shape) && "rounded-[24px]", className)} />
}

export { Textarea }
