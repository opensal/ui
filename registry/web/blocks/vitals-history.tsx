"use client"

import * as React from "react"

import { levelIn, type VitalRange } from "../../shared/blocks/vitals"
import { RangePlot } from "../charts/range-plot"
import { Status } from "../clinical/status"
import { Segmented } from "../ui/segmented"
import { Block, type BlockProps } from "./record-list"

type VitalHistory = { id: string; label: string; /** "systolic, mmHg" */ unit: string; range?: VitalRange; /** Oldest first. `when` is said beside the number, `label` under the line. */ points: { label: string; when?: string; value: number }[] }

/** One vital sign at a time, against its range. */
function VitalsHistory({ vitals, title = "Vitals trend", ...props }: Omit<BlockProps, "children"> & { vitals: VitalHistory[] }) {
  const [id, setId] = React.useState(vitals[0]?.id), vital = vitals.find((v) => v.id === id) ?? vitals[0], last = vital?.points[vital.points.length - 1], level = vital && last && levelIn(last.value, vital.range)
  return (
    <Block title={title} {...props}>
      <Segmented size="lg" aria-label="Which vital" options={vitals.map((v) => ({ value: v.id, label: v.label }))} value={vital?.id ?? null} onValueChange={setId} />
      {!last ? <p className="text-muted-foreground">No readings recorded</p> : <>
        <div aria-live="polite" className="flex min-h-9 items-baseline gap-2"><b className="text-[28px]/8.5 font-semibold tabular-nums">{last.value}</b><span className="flex-1 text-muted-foreground">{vital.unit}, {last.when ?? last.label}</span>{level && <Status kind={level} />}</div>
        <RangePlot label={vital.label} height={324} startWidth={371} points={vital.points} range={vital.range} levelOf={(v) => levelIn(v, vital.range) ?? "normal"} />
      </>}
    </Block>
  )
}

export { VitalsHistory, type VitalHistory }
