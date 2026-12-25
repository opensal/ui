import { LabTrend } from "../../registry/web/charts/lab-trend"
import { Page } from "./parts"

const HBA1C = [["2025-03-15", 8.9], ["2025-06-15", 8.6], ["2025-09-15", 8.4], ["2025-12-15", 8.2], ["2026-03-15", 8.1], ["2026-06-15", 7.9], ["2026-09-15", 7.9], ["2026-12-15", 7.8]].map(([at, value]) => ({ at: `${at}T12:00:00`, value: value as number }))

export function Labs() {
  return <Page><LabTrend data-spec="Lab trend" title="Lab trend" summary="HbA1c fell from 8.9 to 7.8% in 21 months. Still above range." name="HbA1c" unit="%" spacing="even" range={{ low: 4, high: 5.6 }} points={HBA1C} /></Page>
}
