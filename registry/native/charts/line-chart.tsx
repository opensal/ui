import * as React from "react"

import { seriesInk } from "../../shared/chart"
import { lineScene, type LineData } from "../../shared/charts/line"
import { Chart, type ChartProps } from "./chart"

type LineChartProps = Omit<ChartProps, "scene" | "legend"> & LineData

function LineChart({ series, labels, fullLabels, labelName, ...props }: LineChartProps) {
  return <Chart {...props} legend={series.map((s, i) => ({ name: s.name, ink: seriesInk(i) }))} scene={(width) => lineScene({ series, labels, fullLabels, labelName }, width)} />
}

export { LineChart, type LineChartProps }
