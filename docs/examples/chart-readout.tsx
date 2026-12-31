import { Readable } from "@/components/opensal/charts/chart-readout"

const DAYS = [{ day: "Mon", booked: 14, walked: 5 }, { day: "Tue", booked: 18, walked: 4 }, { day: "Wed", booked: 11, walked: 8 }, { day: "Thu", booked: 20, walked: 3 }, { day: "Fri", booked: 16, walked: 6 }]

export default function Example() {
  return (
    <Readable
      label="Visits by day."
      readings={DAYS.map((d) => ({ label: d.day, rows: [{ value: String(d.booked), name: "booked", ink: "chart-1" }, { value: String(d.walked), name: "walked in", ink: "chart-2" }], note: `${d.booked + d.walked} in all` }))}
      className="flex w-full max-w-120 items-end gap-2 sm:gap-4"
    >
      {(active) => DAYS.map((d, i) => (
        <div key={d.day} data-reading={i} className={`flex flex-1 flex-col items-center gap-2 text-sm text-muted-foreground transition-opacity motion-reduce:transition-none ${active === null || active === i ? "" : "opacity-45"}`}>
          <span className="flex w-full max-w-14 flex-col gap-0.5"><span className="rounded-[8px] bg-chart-2" style={{ height: d.walked * 7 }} /><span className="rounded-[8px] bg-chart-1" style={{ height: d.booked * 7 }} /></span>
          {d.day}
        </div>
      ))}
    </Readable>
  )
}
