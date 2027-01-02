"use client"

import * as React from "react"

import { Radio as RadioPrimitive, RadioGroup as GroupPrimitive } from "@ui-sdk/react/radio"

import { FaceGoodIcon, FaceGreatIcon, FaceLowIcon, FaceOkayIcon, FaceUpsetIcon } from "../../shared/app-icons"
import { FEELINGS, type FeelingChoice } from "../../shared/patient"
import { cn } from "../lib/utils"
import { FOCUS, TINT } from "../staff/parts"
import { Icon } from "../ui/icon"

type FeelingScaleProps = Omit<React.ComponentProps<"div">, "children" | "hidden" | "onChange"> & { /** "In the last 2 weeks I felt" */ label: string; /** From best to worst, three to five. */ choices?: FeelingChoice[]; value?: string | null; onValueChange: (value: string) => void }
const FACES = [FaceGreatIcon, FaceGoodIcon, FaceOkayIcon, FaceLowIcon, FaceUpsetIcon], HUES = ["green", "teal", "amber", "coral", "rose"] as const
const CHOSEN = { green: "data-checked:border-green-foreground", teal: "data-checked:border-teal-foreground", amber: "data-checked:border-amber-foreground", coral: "data-checked:border-coral-foreground", rose: "data-checked:border-rose-foreground" }
const spread = (n: number) => (n === 3 ? [0, 2, 4] : n === 4 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4])

/** How somebody feels, with a face and a word for each. Nothing is chosen for them, and only a person can answer. */
function FeelingScale({ label, choices = FEELINGS, value, onValueChange, className, ...props }: FeelingScaleProps) {
  const id = React.useId(), at = spread(choices.length)
  return (
    <div {...props} className={cn("flex w-full min-w-0 flex-col gap-3 text-base/5.5", className)}><p id={id} className="text-[17px]/6 font-semibold">{label}</p>
      <GroupPrimitive aria-labelledby={id} value={value ?? ""} onValueChange={(v: string | null, details?: { source?: string }) => { if (v && details?.source !== "agent") onValueChange(v) }} className="flex gap-1.5">{choices.map((c, i) => <RadioPrimitive key={c.value} value={c.value} aria-label={c.label} data-person-only="" data-agent-confirm="Only a person can do this" className={cn("flex min-h-21 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-card border-2 border-transparent px-1 text-center text-[13px]/4.5 font-medium", CHOSEN[HUES[at[i]]], TINT[HUES[at[i]]].surface, FOCUS)}><Icon icon={FACES[at[i]]} size={32} className={TINT[HUES[at[i]]].text} />{c.label}</RadioPrimitive>)}</GroupPrimitive>
    </div>
  )
}

export { FeelingScale, type FeelingScaleProps }
