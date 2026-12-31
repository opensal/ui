import { BellyHeight, PregnancyTimeline, VisitTable } from "@/components/opensal/specialty/pregnancy"

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      <PregnancyTimeline due="2027-03-13" today="2026-12-22" onChangeDue={() => undefined} events={[{ id: "1", name: "Dating scan", week: 8.6, done: true }, { id: "2", name: "Anatomy scan", week: 20.1, done: true }, { id: "3", name: "Growth scan", week: 32 }]} />
      <BellyHeight within={2} points={[{ week: 20.1, cm: 20 }, { week: 24.6, cm: 24 }, { week: 28.4, cm: 28 }]} />
      <VisitTable title="Visits so far" columns={["Pregnancy", "Date", "Blood pressure", "Position"]} rows={[{ id: "1", cells: ["28 w 3 d", "Today", "118/72", "Head down"] }, { id: "2", cells: ["24 w 4 d", "25 Nov", "112/70", null] }]} />
    </div>
  )
}
