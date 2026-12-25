"use client"

import * as React from "react"

import { vitalsScene, type VitalsData } from "../../shared/charts/vitals"
import { Chart, type ChartProps } from "./chart"

type VitalsTrendProps = Omit<ChartProps, "scene" | "legend" | "startWidth"> & VitalsData

function VitalsTrend({ times, vitals, now, ...props }: VitalsTrendProps) {
  return <Chart {...props} startWidth={816} scene={(width) => vitalsScene({ times, vitals, now }, width)} />
}

export { VitalsTrend, type VitalsTrendProps }
