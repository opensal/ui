"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import type { Hue } from "../../shared/main/hue"
import { vitalWords, type VitalTile } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { FOCUS, TINT } from "./parts"

type VitalTilesProps = Omit<React.ComponentProps<"ul">, "children"> & { vitals: VitalTile[]; /** Open the readings behind one. */ onOpen?: (vital: VitalTile) => unknown }
const TURN: Hue[] = ["rose", "teal", "violet", "blue", "amber", "green"]

/** The last readings at a glance. What was not measured says so, and is never a zero. */
function VitalTiles({ vitals, onOpen, className, ...props }: VitalTilesProps) {
  return (
    <div className={cn("@container/vitals w-full min-w-0", className)}>
      <ul aria-label="Last readings" {...props} className={cn("grid grid-cols-2 gap-2 text-foreground @lg/vitals:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] @lg/vitals:gap-3", vitals.length % 3 === 0 && "@xs/vitals:grid-cols-3")}>
        {vitals.map((v, i) => {
          const hue = TINT[v.hue ?? TURN[i % TURN.length]], look = cn("flex size-full min-h-21 flex-col items-start rounded-[20px] px-3.5 py-3 text-left @lg/vitals:p-4", hue.surface)
          const body = <><span className={cn("text-[13px]/4.5 font-semibold @lg/vitals:text-sm", hue.text)}>{v.label}</span>{v.value ? <b className="text-[22px]/7 font-bold tracking-[-0.5px] whitespace-nowrap tabular-nums @lg/vitals:text-[28px]/9">{v.value}</b> : <span className="pt-1 text-sm">Not measured</span>}<span className="text-[13px]/4.5 text-pretty text-muted-foreground">{[v.value && v.unit, v.when].filter(Boolean).join(", ")}</span>{v.status && <Status kind={v.status} size="sm" className="mt-1.5" />}</>
          return <li key={v.id} className="min-w-0">{onOpen ? <ButtonPrimitive aria-label={vitalWords(v)} onClick={() => onOpen(v)} className={cn(look, "cursor-pointer", FOCUS)}>{body}</ButtonPrimitive> : <div className={look}>{body}</div>}</li>
        })}
      </ul>
    </div>
  )
}

export { VitalTiles, type VitalTilesProps }
