"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { AlertCircleIcon, type IconShape } from "../../shared/icons"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

type SegmentedProps<T extends string> = {
  options: { value: T; label: string; count?: number; icon?: IconShape }[]
  /** Null when nothing is chosen yet. */
  value?: T | null
  defaultValue?: T
  onValueChange?: (value: T) => void
  "aria-label": string
  /** "lg" is as tall as a form field. "sm" sits beside one, for a unit. */
  size?: "sm" | "default" | "lg"
  /** For a choice only a person may make, such as stopping a medicine. An agent can never press it. */
  personOnly?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  className?: string
}

/** Two to four short choices. In a form, use SegmentedField, which has a label and starts with nothing chosen. */
function Segmented<T extends string>({ options, value, defaultValue, onValueChange, size, personOnly, shape, className, ...props }: SegmentedProps<T>) {
  const pill = usePill(shape)
  const [own, setOwn] = React.useState<T | null>(defaultValue ?? options[0]?.value), now = value === undefined ? own : value
  return (
    <div role="group" {...props} className={cn("flex gap-0.75 rounded-[10px] bg-muted p-0.75", size === "sm" && "inline-flex gap-0 rounded-lg p-0.5", pill && "rounded-full", className)}>
      {options.map((o) => (
        <ButtonPrimitive key={o.value} aria-pressed={o.value === now} data-agent-confirm={personOnly ? "Only a person can do this" : undefined} data-person-only={personOnly ? "" : undefined} onClick={(_: React.MouseEvent<HTMLElement>, details?: { source?: string }) => { if (personOnly && details?.source === "agent") return; setOwn(o.value); onValueChange?.(o.value) }} className={cn("relative h-8.5 flex-1 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 cursor-pointer rounded-chip px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-segment aria-pressed:text-foreground", size === "lg" && "h-9 px-2 pointer-coarse:after:-inset-y-1", size === "sm" && "h-7 pointer-coarse:after:-inset-y-2 min-w-8.5 flex-none rounded-check px-2 text-[13px]/4.5", pill && "rounded-full")}>
          {o.icon && <Icon icon={o.icon} size={size === "sm" ? 16 : 18} className="mr-1.5 inline-block align-[-3px]" />}{o.count === undefined ? o.label : <>{`${o.label} `}<span className="font-normal tabular-nums">{o.count}</span></>}
        </ButtonPrimitive>
      ))}
    </div>
  )
}

type SegmentedFieldProps<T extends string> = Pick<SegmentedProps<T>, "options" | "onValueChange" | "shape" | "className"> & { label: string; value: T | null; error?: string }
/** A form answer with a few choices. It never picks one for the person. */
function SegmentedField<T extends string>({ label, error, className, ...props }: SegmentedFieldProps<T>) {
  return <div className={cn("flex flex-col gap-1.5 text-sm", className)}><span aria-hidden="true" className="font-semibold">{label}</span><Segmented size="lg" aria-label={label} {...props} />{error && <span role="alert" className="flex items-center gap-1.5 text-destructive"><Icon icon={AlertCircleIcon} />{error}</span>}</div>
}

export { Segmented, SegmentedField, type SegmentedProps }
