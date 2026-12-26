"use client"

import * as React from "react"

import { gumFigure, listWords, spotsOver } from "../../shared/specialty/gums"
import { toothNumber, type GumDepth, type Numbering } from "../../shared/specialty/teeth"
import { Figure } from "../charts/figure"
import { Status } from "../clinical/status"
import { VisitCard, type VisitCardProps } from "./visit"

type GumDepthsProps = Omit<VisitCardProps, "children"> & {
  teeth: GumDepth[]
  /** Your clinic's line, in millimeters. The kit has none of its own. */
  limit: number
  numbering?: Numbering
}

/** Three spots a tooth. A spot over the clinic's line is darker, bolder and counted in words. */
function GumDepths({ teeth, limit, numbering = "universal", ...props }: GumDepthsProps) {
  const over = spotsOver(teeth, limit), name = (n: number) => toothNumber(n, numbering), bleeding = teeth.filter((t) => t.bleeding).map((t) => name(t.tooth)), words = `${over} ${over === 1 ? "spot" : "spots"} over ${limit} mm`
  return (
    <VisitCard {...props}>
      <Figure width={560} minWidth={teeth.length * 33} figure={(w) => gumFigure(teeth, limit, name, w)} label={`Gum depths in millimeters. ${over ? words : `No spot over ${limit} mm`}.`} />
      <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-3">
        {over ? <Status kind="high">{words}</Status> : <Status kind="normal">No spot over {limit} mm</Status>}
        <span className="text-muted-foreground">Dashed line is {limit} mm. {bleeding.length ? `Bleeding on ${listWords(bleeding)}.` : "No bleeding recorded."}</span>
      </div>
    </VisitCard>
  )
}

export { GumDepths, type GumDepthsProps }
