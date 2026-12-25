import * as React from "react"

import { medicinesScene, type MedicinesData } from "../../shared/charts/medicines"
import { Chart, type ChartProps } from "./chart"

type MedicationTimelineProps = Omit<ChartProps, "scene" | "legend"> & MedicinesData

function MedicationTimeline({ medicines, start, now, ...props }: MedicationTimelineProps) {
  return <Chart {...props} scene={(width) => medicinesScene({ medicines, start, now }, width)} />
}

export { MedicationTimeline, type MedicationTimelineProps }
