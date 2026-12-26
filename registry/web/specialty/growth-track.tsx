"use client"

import * as React from "react"

import { growthFigure, growthNow, type GrowthMeasure } from "../../shared/specialty/growth"
import { Figure } from "../charts/figure"
import { Segmented } from "../ui/segmented"
import { VisitCard, type VisitCardProps } from "./visit"

type GrowthTrackProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; measures: GrowthMeasure[]; defaultMeasure?: string; /** The part of the curve to show, in months. */ from: number; to: number }

/** Growth from one visit to the next, zoomed in on the years around the child. */
function GrowthTrack({ title = "Growth", measures, defaultMeasure, from, to, ...props }: GrowthTrackProps) {
  const [id, setId] = React.useState(defaultMeasure ?? measures[0]?.id), m = measures.find((x) => x.id === id) ?? measures[0], now = m && growthNow(m)
  return (
    <VisitCard title={title} action={measures.length > 1 && <Segmented size="default" aria-label="Measure" options={measures.map((x) => ({ value: x.id, label: x.label }))} value={m.id} onValueChange={setId} />} {...props}>
      {!now ? <p className="border-t border-border pt-3 text-muted-foreground">No measurements yet</p> : <Figure width={780} figure={(w) => growthFigure(m, from, to, w)} label={`${m.label} is ${now.point.value.toFixed(1)} ${m.unit}${now.percentile ? `, ${now.percentile}` : ""}. ${m.points.length} measurements.`} />}
      {m && <p className="text-[13px]/4.5 text-muted-foreground">{m.reference ? m.reference.source : `There are no reference curves for ${m.label === m.label.toUpperCase() ? m.label : m.label.toLowerCase()} here, only this child’s own numbers.`}</p>}
    </VisitCard>
  )
}

export { CDC_HEIGHT_BOYS, CDC_HEIGHT_GIRLS } from "../../shared/charts/cdc-height"
export { GrowthTrack, type GrowthTrackProps }
