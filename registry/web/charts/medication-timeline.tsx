"use client"

import * as React from "react"

import { medicinesScene, type MedicinesData } from "../../shared/charts/medicines"
import { Chart, type ChartProps } from "./chart"

type MedicationTimelineProps = Omit<ChartProps, "scene" | "legend" | "startWidth"> & MedicinesData

function MedicationTimeline({ medicines, start, now, ...props }: MedicationTimelineProps) {
  return <Chart {...props} startWidth={816} scene={(width) => medicinesScene({ medicines, start, now }, width)} />
}

export { MedicationTimeline, type MedicationTimelineProps }
