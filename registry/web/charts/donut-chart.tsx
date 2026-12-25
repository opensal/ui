"use client"

import * as React from "react"

import { donutScene, type DonutData } from "../../shared/charts/donut"
import { Chart, type ChartProps } from "./chart"

type DonutChartProps = Omit<ChartProps, "scene" | "legend" | "startWidth"> & DonutData

function DonutChart({ items, noun, labelName, pie, ...props }: DonutChartProps) {
  return <Chart {...props} scene={(width) => donutScene({ items, noun, labelName, pie }, width)} />
}

export { DonutChart, type DonutChartProps }
