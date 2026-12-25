"use client"

import * as React from "react"
import { Field as FieldPrimitive, FieldDescription as DescriptionPrimitive, FieldLabel as LabelPrimitive } from "@ui-sdk/react/field"
import { Input as InputPrimitive } from "@ui-sdk/react/input"

import { cn } from "../lib/utils"

type FieldProps = React.ComponentProps<typeof FieldPrimitive> & {
  /** An agent can fill this field but only ever reads "[redacted]" back. Use it for identifiers. */
  agentSecret?: boolean
}

function Field({ className, agentSecret, ...props }: FieldProps) {
  return <FieldPrimitive {...props} data-agent-secret={agentSecret ? "" : undefined} className={cn("flex flex-col gap-1.5", className as string)} />
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof LabelPrimitive>) {
  return <LabelPrimitive {...props} className={cn("text-sm font-semibold", className as string)} />
}

function FieldDescription({ className, ...props }: React.ComponentProps<typeof DescriptionPrimitive>) {
  return <DescriptionPrimitive {...props} className={cn("text-sm text-muted-foreground", className as string)} />
}

function Input({ className, ...props }: React.ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      {...props}
      className={cn("h-10.5 w-full rounded-control border border-input bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-accent disabled:bg-muted disabled:text-muted-foreground", className as string)}
    />
  )
}

export { Field, FieldDescription, FieldLabel, Input }
