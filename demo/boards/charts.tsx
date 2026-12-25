import { AreaChart } from "../../registry/web/charts/area-chart"
import { BarChart } from "../../registry/web/charts/bar-chart"
import { BloodPressure } from "../../registry/web/charts/blood-pressure"
import { DonutChart } from "../../registry/web/charts/donut-chart"
import { CDC_HEIGHT_GIRLS, GrowthChart } from "../../registry/web/charts/growth-chart"
import { LineChart } from "../../registry/web/charts/line-chart"
import { MedicationTimeline } from "../../registry/web/charts/medication-timeline"
import { MetricList, MiniPlot } from "../../registry/web/charts/sparkline"
import { VitalsTrend } from "../../registry/web/charts/vitals-trend"
import { Card, CardTitle } from "../../registry/web/ui/card"
import { addDays } from "../../registry/shared/dates"

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), NOW = "2026-12-24T08:00:00"
const TIMES = Array.from({ length: 13 }, (_, i) => { const h = 8 + i * 2; return `2026-12-${h < 24 ? 23 : 24}T${String(h % 24).padStart(2, "0")}:00:00` })
const VITALS = [
  { name: "Pulse", unit: "bpm", values: [92, 96, 101, 108, 112, 106, 98, 94, 90, 88, 84, 82, 80], range: { low: 60, high: 100 }, scale: [50, 120] as [number, number] },
  { name: "Breathing", unit: "a minute", values: [18, 19, 22, 24, 23, 21, 19, 18, 17, 16, 16, 16, 15], range: { low: 12, high: 20 }, scale: [9, 26] as [number, number] },
  { name: "Temperature", short: "Temp. °F", unit: "°F", values: [99.1, 99.9, 101.2, 102.0, 102.4, 101.5, 100.6, 99.8, 99.3, 98.9, 98.7, 98.6, 98.4], range: { low: 97.0, high: 99.5 }, scale: [96, 103] as [number, number] },
]
const PRESSURE = [[152, 94], [148, 92], [150, 91], [144, 88], [141, 86], [138, 84], [142, 88], [136, 82]].map(([systolic, diastolic], i) => ({ at: new Date(2026, 4 + i, 14), systolic, diastolic }))
const MEDICINES = [
  { name: "Metformin", how: "twice a day", courses: [{ to: "2026-09-16T00:00", dose: "500 mg", amount: 500, when: "Since before July" }, { from: "2026-09-16T00:00", dose: "1,000 mg", amount: 1000, when: "Raised 16 Sep" }] },
  { name: "Amlodipine", how: "once a day", courses: [{ from: "2026-08-07T05:00", dose: "5 mg", amount: 5, when: "Started 7 Aug" }] },
  { name: "Prednisone", how: "once a day, in mg", ended: "Finished", courses: [{ from: "2026-10-04T00:00", to: "2026-10-14T23:00", dose: "20 mg", short: "20", amount: 20, when: "4 to 14 Oct" }, { from: "2026-10-14T23:00", to: "2026-10-25T19:00", dose: "10 mg", short: "10", amount: 10, when: "15 to 25 Oct" }, { from: "2026-10-25T19:00", to: "2026-11-05T12:00", dose: "5 mg", short: "5", amount: 5, when: "26 Oct to 5 Nov" }] },
  { name: "Naproxen", how: "as needed", ended: "Stopped", courses: [{ to: "2026-09-28T00:00", dose: "250 mg", amount: 250, when: "Stopped 28 Sep" }] },
  { name: "Vitamin D", how: "reported by patient", pending: true, courses: [{ from: "2026-09-01T00:00", when: "Reported from 1 Sep" }] },
]
const HEIGHTS = [83.6, 92.3, 99.2, 105.9, 113.0, 119.4, 125.3, 130.2].map((value, i) => ({ months: 24 + i * 12, value }))
const WAITING = [9, 11, 10, 14, 16, 15, 12, 8, 7, 9, 6, 5, 7, 5].map((value, i) => ({ value, label: i === 13 ? "Today" : `${Number(addDays("2026-12-11", i).slice(8))} Dec` }))
const at = (values: (number | null)[]) => values.map((value, i) => ({ at: i * 1000, value }))

export function Charts() {
  return (
    <main className="grid w-360 grid-cols-3 items-start gap-6 bg-background px-16 py-14 text-sm text-foreground">
      <VitalsTrend data-spec="Vitals trend" className="col-span-2" title="Vitals trend" summary="Fever peaked at 102.4 °F at 4 PM yesterday. All three are back in range." times={TIMES} vitals={VITALS} now={NOW} />
      <BloodPressure data-spec="Blood pressure" title="Blood pressure" summary="Falling since May. Now 136/82, still above the 130/80 target." readings={PRESSURE} target={{ systolic: 130, diastolic: 80 }} spacing="even" />
      <MedicationTimeline data-spec="Medication timeline" className="col-span-2" title="Medication timeline" summary="Metformin was raised in September. Prednisone was stepped down over a month." medicines={MEDICINES} start="2026-07-01T00:00" now="2026-12-24T20:50" />
      <Card data-spec="Chart base" className="gap-3.5">
        <div><CardTitle>Chart base</CardTitle><p className="mt-0.5 text-muted-foreground">What every chart does when data is missing, late or old</p></div>
        {[
          { title: "No data yet", note: "Never drawn as zero", plot: <MiniPlot label="Example with no data" points={[]} scale={[0, 60]} /> },
          { title: "A missed reading", note: "The gap is dotted, so nobody reads it as measured", plot: <MiniPlot label="Example with a gap" points={[...at([26, 34, 30, 44, null, 52, 46]), { at: 7000, value: 64 }, { at: 7905, value: 58 }]} scale={[0, 60]} from={0} to={8000} /> },
          { title: "Old data", note: "Drawn in grey, with its age", plot: <MiniPlot label="Example with old data" points={at([26, 34, 30, 44, 40, 52, 46])} scale={[0, 60]} from={0} to={8000} stale="Stale, 3 h old" /> },
        ].map((e) => <div key={e.title} className="flex flex-col gap-2"><b className="font-semibold">{e.title}</b>{e.plot}<span className="text-muted-foreground">{e.note}</span></div>)}
      </Card>
      <GrowthChart data-spec="Growth chart" className="col-span-2" title="Growth chart" summary="Juno Sample has stayed between the 33rd and 37th percentiles for height since age 2." reference={CDC_HEIGHT_GIRLS} points={HEIGHTS} />
      <Card data-spec="Sparkline" className="gap-3.5"><div><CardTitle>Sparkline</CardTitle><p className="mt-0.5 text-muted-foreground">January to December, for tables and summaries</p></div><MetricList items={[{ label: "Wait to be seen", unit: "min", values: [24, 25, 23, 24, 22, 21, 22, 20, 20, 19, 18, 18], since: "in January" }, { label: "Missed visits", unit: "%", values: [9.1, 8.8, 9.4, 8.6, 8.1, 7.7, 7.9, 7.0, 6.6, 6.1, 5.8, 5.4], since: "in January" }, { label: "New patients", values: [31, 28, 36, 34, 39, 37, 33, 38, 44, 42, 47, 45], since: "in January" }, { label: "Hours to review a result", unit: "h", values: [14, 13, 15, 12, 12, 11, 11, 9, 9, 8, 7, 6], since: "in January" }]} /></Card>
      <LineChart data-spec="Line" className="col-span-2" title="Line" summary="Telehealth more than doubled this year, from 64 to 148 visits a month." labelName="Month" labels={MONTHS} fullLabels={MONTHS.map((m) => `${m} 2026`)} series={[{ name: "In person", values: [212, 205, 231, 224, 238, 229, 216, 221, 240, 246, 238, 219] }, { name: "Telehealth", values: [64, 70, 82, 88, 97, 104, 110, 118, 126, 133, 141, 148] }, { name: "Phone", values: [48, 45, 51, 44, 42, 39, 37, 35, 36, 32, 30, 28] }]} />
      <BarChart data-spec="Bar" title="Bar" summary="Cardiology took 38 of 133 referrals this quarter." labelName="Clinic" noun="referrals" items={[{ label: "Cardiology", value: 38 }, { label: "Kidney clinic", value: 31 }, { label: "Eye clinic", value: 24 }, { label: "Physiotherapy", value: 19 }, { label: "Skin clinic", value: 12 }, { label: "Other", value: 9, rest: true }]} />
      <AreaChart data-spec="Area" title="Area" summary="5 results wait for review, down from a peak of 16 on 15 December." labelName="Day" noun="waiting" points={WAITING} />
      <DonutChart data-spec="Pie and donut" title="Pie and donut" summary="29 of 540 visits were missed in December." labelName="Outcome" noun="visits" items={[{ label: "Attended", value: 412 }, { label: "Moved", value: 58 }, { label: "Cancelled", value: 41 }, { label: "Missed", value: 29 }]} />
    </main>
  )
}
