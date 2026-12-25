import * as React from "react"

import { growthScene, type GrowthData } from "../../shared/charts/growth"
import { Text } from "../ui/text"
import { Chart, type ChartProps } from "./chart"

type GrowthChartProps = Omit<ChartProps, "scene" | "legend"> & GrowthData

/** The reference's source always shows under the chart. */
function GrowthChart({ reference, points, ...props }: GrowthChartProps) {
  return <Chart {...props} scene={(width) => growthScene({ reference, points }, width)}><Text className="text-[13px]/4.5 text-muted-foreground">{reference.source}</Text></Chart>
}

export { CDC_HEIGHT_BOYS, CDC_HEIGHT_GIRLS } from "../../shared/charts/cdc-height"
export { GrowthChart, type GrowthChartProps }
