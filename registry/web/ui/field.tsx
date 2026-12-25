"use client"

import * as React from "react"
import { Field as FieldPrimitive, FieldDescription as DescriptionPrimitive, FieldError as ErrorPrimitive, FieldLabel as LabelPrimitive } from "@ui-sdk/react/field"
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

function FieldError({ className, children, ...props }: Omit<React.ComponentProps<typeof ErrorPrimitive>, "children"> & { children: React.ReactNode }) {
  return (
    <ErrorPrimitive {...props} className={cn("flex items-center gap-1.5 text-sm text-destructive", className as string)}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><path d="M12 8V12" /><path d="M12.125 15.75H12M12.25 15.75C12.25 15.8881 12.1381 16 12 16C11.8619 16 11.75 15.8881 11.75 15.75C11.75 15.6119 11.8619 15.5 12 15.5C12.1381 15.5 12.25 15.6119 12.25 15.75Z" />
      </svg>
      {children}
    </ErrorPrimitive>
  )
}

function Input({ className, ...props }: React.ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      {...props}
      className={cn("h-10.5 w-full rounded-control border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground placeholder:opacity-100 focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-accent aria-invalid:border-destructive disabled:border-border disabled:bg-muted disabled:text-muted-foreground", className as string)}
    />
  )
}

export { Field, FieldDescription, FieldError, FieldLabel, Input }
