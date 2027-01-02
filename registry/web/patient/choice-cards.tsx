"use client"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { Radio as RadioPrimitive, RadioGroup as GroupPrimitive } from "@ui-sdk/react/radio"

import { CheckIcon } from "../../shared/icons"
import { UserAddIcon } from "../../shared/main-icons"
import type { Choice } from "../../shared/patient"
import { cn } from "../lib/utils"
import { FOCUS, TINT } from "../staff/parts"
import { Icon } from "../ui/icon"

type ChoiceCardsProps = {
  /** The question, for a screen reader: "Who is it for?" */
  label: string
  choices: Choice[]
  value: readonly string[]
  onValueChange: (value: string[]) => void
  /** More than one can be true. */
  multiple?: boolean
  /** How many stand beside each other. */
  columns?: 2 | 3
  /** A last card that adds somebody. */
  add?: { label: string; onPress: () => unknown }
  className?: string
}
const CARD = "relative flex min-w-0 cursor-pointer flex-col items-center justify-end gap-2 rounded-panel border-2 px-2 py-3.5 text-center text-base/5.5"

/** A question with a picture or an icon for each answer. Nothing is chosen for the person. */
function ChoiceCards({ label, choices, value, onValueChange, multiple, columns = 3, add, className }: ChoiceCardsProps) {
  const big = columns === 2, tall = big ? "min-h-43" : choices.some((c) => c.picture) ? "min-h-37" : "min-h-31", grid = cn("grid gap-2.5", big ? "grid-cols-2" : "grid-cols-2 @min-[18rem]/choices:grid-cols-3")
  const card = (c: Choice) => cn(CARD, tall, "border-transparent hover:border-border-strong", TINT[c.hue ?? "blue"].surface, value.includes(c.value) && "border-primary hover:border-primary", FOCUS)
  const inside = (c: Choice) => { const on = value.includes(c.value); return <>
    <span aria-hidden="true" className={cn("absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-md border-2 border-input bg-card", on && "border-primary bg-primary text-primary-foreground")}>{on && <Icon icon={CheckIcon} size={16} strokeWidth={2.4} />}</span>
    {c.picture ? <span aria-hidden="true" className={cn("flex items-end justify-center overflow-hidden rounded-full [&>*]:h-auto [&>*]:w-[88%]", big ? "size-21" : "size-18.5", TINT[c.hue ?? "blue"].soft)}>{c.picture}</span> : c.icon && <Icon icon={c.icon} size={28} />}
    <span><span className="block font-semibold">{c.label}</span>{c.detail && <span className="block text-[13px]/4.5 text-muted-foreground">{c.detail}</span>}</span>
  </> }
  const more = add && <ButtonPrimitive type="button" onClick={() => void add.onPress()} className={cn(CARD, tall, "justify-center border-dashed border-border-strong bg-card font-semibold hover:bg-muted", FOCUS)}><Icon icon={UserAddIcon} size={28} />{add.label}</ButtonPrimitive>
  return (
    <div className={cn("@container/choices w-full min-w-0", className)}>{multiple
      ? <div role="group" aria-label={label} className={grid}>{choices.map((c) => <ButtonPrimitive key={c.value} type="button" aria-pressed={value.includes(c.value)} onClick={() => onValueChange(value.includes(c.value) ? value.filter((v) => v !== c.value) : [...value, c.value])} className={card(c)}>{inside(c)}</ButtonPrimitive>)}{more}</div>
      : <div className={grid}><GroupPrimitive aria-label={label} value={value[0] ?? ""} onValueChange={(v: string | null) => { if (v) onValueChange([v]) }} className="contents">{choices.map((c) => <RadioPrimitive key={c.value} value={c.value} aria-label={[c.label, c.detail].filter(Boolean).join(", ")} className={card(c)}>{inside(c)}</RadioPrimitive>)}</GroupPrimitive>{more}</div>}
    </div>
  )
}

export { ChoiceCards, type ChoiceCardsProps }
