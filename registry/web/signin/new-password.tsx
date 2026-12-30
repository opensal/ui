"use client"

import * as React from "react"

import { CheckIcon } from "../../shared/icons"
import { passwordRules } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"

type NewPasswordProps = {
  value: string
  onChange: (password: string) => void
  label?: string
  /** Their name and email, so neither can be in it. */
  not?: string[]
  error?: string | null
  disabled?: boolean
  className?: string
}

/** A new password, with what it still needs. It can be shown, so nobody has to type it twice. */
function NewPassword({ value, onChange, label = "New password", not, error, disabled, className }: NewPasswordProps) {
  const [seen, setSeen] = React.useState(false), rules = React.useId()
  return (
    <div className={cn("flex w-full max-w-100 min-w-0 flex-col gap-2.5", className)}>
      <Field invalid={!!error} agentSecret><FieldLabel>{label}</FieldLabel><div className="relative"><Input type={seen ? "text" : "password"} name="new-password" autoComplete="new-password" autoCapitalize="none" spellCheck={false} disabled={disabled} aria-describedby={rules} value={value} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} className="h-12 pr-20 pointer-coarse:h-12" /><Button variant="ghost" size="sm" personOnly aria-pressed={seen} aria-label={seen ? "Hide the password" : "Show the password"} disabled={disabled} onClick={() => setSeen(!seen)} className="absolute top-1 right-1 h-10">{seen ? "Hide" : "Show"}</Button></div>{error && <FieldError>{error}</FieldError>}</Field>
      <ul id={rules} className="flex flex-col gap-1">{passwordRules(value, not).map((r) => <li key={r.id} className={cn("flex min-h-5.5 items-center gap-2 text-sm", r.ok ? "text-green-foreground" : "text-muted-foreground")}><span aria-hidden="true" className={cn("flex size-4.5 shrink-0 items-center justify-center rounded-full", r.ok ? "bg-green-surface" : "border border-border-strong")}>{r.ok && <Icon icon={CheckIcon} size={12} strokeWidth={2.4} />}</span>{r.words}<span className="sr-only">{r.ok ? ", done" : ", not yet"}</span></li>)}</ul>
    </div>
  )
}

export { NewPassword, type NewPasswordProps }
