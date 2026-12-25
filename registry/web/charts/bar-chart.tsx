"use client"

import * as React from "react"

import { barScene, type BarData } from "../../shared/charts/bar"
import { Chart, type ChartProps } from "./chart"

type BarChartProps = Omit<ChartProps, "scene" | "legend" | "startWidth"> & BarData

function BarChart({ items, noun, labelName, ...props }: BarChartProps) {
  return <Chart {...props} scene={(width) => barScene({ items, noun, labelName }, width)} />
}

export { BarChart, type BarChartProps }
