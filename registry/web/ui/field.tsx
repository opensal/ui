"use client"

import * as React from "react"
import { Field as FieldPrimitive, FieldDescription as DescriptionPrimitive, FieldError as ErrorPrimitive, FieldLabel as LabelPrimitive } from "@ui-sdk/react/field"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea"

import { AlertCircleIcon } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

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

function FieldError({ className, children, ...props }: Omit<React.ComponentProps<typeof ErrorPrimitive>, "children"> & { children: React.ReactNode }) {
  return (
    <ErrorPrimitive {...props} className={cn("flex items-start gap-1.5 text-sm text-destructive", className as string)}>
      <Icon icon={AlertCircleIcon} />
      {children}
    </ErrorPrimitive>
  )
}

// iPhones zoom the whole page in when a field has letters smaller than 16 pixels.
const inputStyle = "w-full pointer-coarse:text-base rounded-control border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground placeholder:opacity-100 focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-accent aria-invalid:border-destructive disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground"

/** The one-line field as a pill. A textarea is too tall for one, so it takes the same curve at its corners. */
const pillInput = "rounded-full px-4"

function Input({ className, shape, ...props }: React.ComponentProps<typeof InputPrimitive> & { /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape }) {
  return <InputPrimitive {...props} className={cn(inputStyle, "h-10.5 pointer-coarse:h-11", usePill(shape) && pillInput, className as string)} />
}

function Textarea({ className, shape, ...props }: React.ComponentProps<typeof TextareaPrimitive> & { /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape }) {
  return <TextareaPrimitive {...props} className={cn(inputStyle, "block h-22 resize-y py-2.5", usePill(shape) && "rounded-[21px] px-4", className as string)} />
}

export { Field, FieldDescription, FieldError, FieldLabel, Input, inputStyle, pillInput, Textarea }
