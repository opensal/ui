"use client"

import * as React from "react"

import { pressureScene, type PressureData } from "../../shared/charts/blood-pressure"
import { Chart, type ChartProps } from "./chart"

type BloodPressureProps = Omit<ChartProps, "scene" | "legend" | "startWidth"> & PressureData

function BloodPressure({ readings, target, spacing, formatDate, formatFullDate, ...props }: BloodPressureProps) {
  return <Chart {...props} scene={(width) => pressureScene({ readings, target, spacing, formatDate, formatFullDate }, width)} />
}

export { BloodPressure, type BloodPressureProps }
