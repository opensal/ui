"use client"

import * as React from "react"

import { areaScene, type AreaData } from "../../shared/charts/area"
import { Chart, type ChartProps } from "./chart"

type AreaChartProps = Omit<ChartProps, "scene" | "legend" | "startWidth"> & AreaData

function AreaChart({ points, noun, labelName, ...props }: AreaChartProps) {
  return <Chart {...props} scene={(width) => areaScene({ points, noun, labelName }, width)} />
}

export { AreaChart, type AreaChartProps }
