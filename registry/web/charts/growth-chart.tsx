"use client"

import * as React from "react"

import { growthScene, type GrowthData } from "../../shared/charts/growth"
import { Chart, type ChartProps } from "./chart"

type GrowthChartProps = Omit<ChartProps, "scene" | "legend" | "startWidth"> & GrowthData

/** The reference's source always shows under the chart. */
function GrowthChart({ reference, points, ...props }: GrowthChartProps) {
  return <Chart {...props} startWidth={816} scene={(width) => growthScene({ reference, points }, width)}><p className="text-[13px]/4.5 text-muted-foreground">{reference.source}</p></Chart>
}

export { CDC_HEIGHT_BOYS, CDC_HEIGHT_GIRLS } from "../../shared/charts/cdc-height"
export { GrowthChart, type GrowthChartProps }
