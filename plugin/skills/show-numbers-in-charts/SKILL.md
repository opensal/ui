---
name: show-numbers-in-charts
description: Use when showing readings, results, counts or money as a graph, chart, trend or dashboard, or when a chart needs a tooltip on hover or touch.
---

# Show numbers in charts

1. **Ask what the person has to decide**, then pick.

| They ask | Use |
|---|---|
| Is this result getting better? | `lab-trend`, or `result-trend` in a visit |
| How were the vital signs today? | `vitals-trend`, and `blood-pressure` for pressure |
| Is this child growing well? | `growth-chart` |
| What did they take, and when? | `medication-timeline` |
| How do a few amounts change? | `line-chart`, or `area-chart` for one |
| Which is biggest? | `bar-chart` |
| What share is it? Four parts at most | `donut-chart` |
| One number beside where it came from | `sparkline` |
| How is the clinic doing? | `home-numbers-screen` |

2. **Say the finding in `summary`**, not the subject: "Both clinics grew. North overtook South in October."
3. **Leave the tooltip alone.** Every chart already says its values when someone points at it, touches it or uses the arrow keys, and has the same numbers as a table. Give small lines `labels`, so each value has a date to say.
4. **For bars and shapes of your own**, use `chart-readout`. Mark each part with `data-reading`, and it does the rest.
5. **Let it fill its room.** Charts measure the box they are in and draw themselves again. Don't set a width, and don't scale one as a picture.

```tsx
import { LineChart } from "@/components/opensal/charts/line-chart"
import { Readable } from "@/components/opensal/charts/chart-readout"

const WAITS = [{ hour: "9 AM", minutes: 12 }, { hour: "10 AM", minutes: 21 }, { hour: "11 AM", minutes: 8 }]

export function ClinicNumbers() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <LineChart title="Visits" summary="Visits grew every month since October." labelName="Month" labels={["Oct", "Nov", "Dec"]} series={[{ name: "Visits", values: [398, null, 431] }]} />
      <Readable label="Waits by hour." readings={WAITS.map((w) => ({ label: w.hour, rows: [{ value: `${w.minutes} min`, name: "wait", ink: "chart-1" }] }))} className="flex h-40 items-end gap-2">
        {() => WAITS.map((w, i) => <div key={w.hour} data-reading={i} className="flex-1 rounded-chip bg-chart-1" style={{ height: `${w.minutes * 4}%` }} />)}
      </Readable>
    </div>
  )
}
```

## What to get right

- A reading that is missing is `null`. It shows as a gap, never as zero, and never as a line drawn through it.
- Ranges, targets and critical flags come from the lab or the clinic. Leave `range` out when there is none.
- High, low and critical are said with a shape and a word. Never color a line red to say it.
- Colors come from the theme, in a fixed order. A fifth series is grey, so group the small ones as "Other".
- Never put something important only in a tooltip.
- One chart has one scale. For two units, use two charts.
