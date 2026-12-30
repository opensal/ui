import * as React from "react"
import { addDays, formatDate } from "../../registry/shared/dates"
import { CapsuleIcon, ClockIcon, MessageIcon, PrinterIcon, UserIcon } from "../../registry/shared/icons"
import { Status, type StatusProps } from "../../registry/web/clinical/status"
import { Avatar } from "../../registry/web/ui/avatar"
import { Button } from "../../registry/web/ui/button"
import { Calendar } from "../../registry/web/ui/calendar"
import { Carousel } from "../../registry/web/ui/carousel"
import { DataTable } from "../../registry/web/ui/data-table"
import { DateField, DateOfBirth, DatePicker } from "../../registry/web/ui/date-picker"
import { DateRangePicker } from "../../registry/web/ui/date-range-picker"
import { Icon } from "../../registry/web/ui/icon"
import { Resizable } from "../../registry/web/ui/resizable"
import { Table } from "../../registry/web/ui/table"
import { TimePicker } from "../../registry/web/ui/time-picker"
import { Column, Spec } from "./parts"

const TODAY = "2026-12-24", LAST = "2026-11-26", MARKS = Object.fromEntries(["2026-12-03", TODAY, "2027-01-05", "2027-01-19"].map((d) => [d, "visit booked"]))
const READINGS = [["24 Dec", "136/82"], ["26 Nov", "142/88"], ["22 Oct", "138/84"], ["24 Sep", "141/86"], ["20 Aug", "144/88"], ["16 Jul", "150/91"], ["9 Jun", "148/92"], ["14 May", "152/94"]]
const SLIDES = [{ icon: CapsuleIcon, title: "Bring your medicines", text: "Or a list, with the dose of each one." }, { icon: ClockIcon, title: "Arrive 10 minutes early", text: "We check your details at the front desk." }, { icon: MessageIcon, title: "Write down your questions", text: "We go through them together." }]
const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"].map((time) => ({ time, taken: ["09:30", "11:00", "14:00", "15:30"].includes(time) }))
type Row = { name: string; id: string; why: string; kind: StatusProps["kind"]; since: string; who: string }
const ROWS: Row[] = ([["Rowan Sample", "0042", "Potassium result", "critical", "2026-12-24", "Not assigned"], ["Ada Example", "0017", "Allergy from intake form", "pending", "2026-12-23", "Dr. Test"], ["Ben Placeholder", "0103", "HbA1c result", "high", "2026-12-22", "Dr. Test"], ["Cleo Demo", "0088", "Hemoglobin result", "low", "2026-12-22", "Not assigned"], ["Dev Testcase", "0121", "Referral note", "draft", "2026-12-21", "Dr. Mock"], ["Esme Fixture", "0064", "Medicine reported by patient", "pending", "2026-12-21", "Dr. Test"], ["Finn Mockup", "0150", "Sodium result", "normal", "2026-12-18", "Dr. Mock"], ["Gia Specimen", "0009", "Kidney function result", "low", "2026-12-17", "Dr. Test"], ["Hal Prototype", "0137", "Follow-up note", "draft", "2026-12-16", "Dr. Mock"]] as [string, string, string, StatusProps["kind"], string, string][]).map(([name, id, why, kind, since, who]) => ({ name, id: `DEMO-${id}`, why, kind, since, who }))
const Line = ({ on, children }: { on?: boolean; children: string }) => <div className={`truncate rounded-full px-3.5 py-2.25 ${on ? "bg-accent font-semibold text-accent-foreground" : ""}`}>{children}</div>

export function Wave3() {
  const [day, setDay] = React.useState(addDays(TODAY, -7)), [visit, setVisit] = React.useState("2027-01-05"), [born, setBorn] = React.useState<string | null>("1968-03-14"), [starts, setStarts] = React.useState<string | null>("2025-01-01"), [time, setTime] = React.useState("10:30"), [range, setRange] = React.useState({ from: LAST, to: TODAY })
  return (
    <main className="flex w-360 flex-col gap-6 bg-background px-16 py-14 text-sm text-foreground">
      <div className="grid grid-cols-3 items-start gap-6">
        <Column>
          <Spec title="Calendar" className="gap-3.5">
            <Calendar today={TODAY} value={day} onValueChange={setDay} marks={MARKS} />
            <div className="flex items-center gap-4 text-[13px]/5 text-muted-foreground"><span className="flex items-center gap-1.75"><span aria-hidden="true" className="size-3.5 rounded-full border border-ring" />Today</span><span className="flex items-center gap-1.75"><span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />Visit booked</span></div>
          </Spec>
          <Spec title="Table, compact" className="gap-3.5">
            <Table style={{ width: 373 }}>
              <thead><tr><th scope="col" className="w-[30%]">2026</th><th scope="col" className="w-[38%] text-right!">mmHg</th><th scope="col" className="w-[32%]">Status</th></tr></thead>
              <tbody>{READINGS.map(([date, value]) => <tr key={date}><th scope="row">{date}</th><td className="text-right!">{value}</td><td><Status kind="high" /></td></tr>)}</tbody>
              <tfoot><tr><th scope="row">Average</th><td className="text-right!">144/88</td><td>8 readings</td></tr></tfoot>
            </Table>
          </Spec>
        </Column>
        <Column>
          <Spec title="Date picker" className="gap-3.5">
            <DatePicker label="Next visit" description="Shown as 5 Jan 2027, so day and month never swap" today={TODAY} min={TODAY} value={visit} onValueChange={setVisit} marks={MARKS} isDisabled={(d) => new Date(d).getUTCDay() % 6 === 0} />
            <DateOfBirth value={born} onValueChange={setBorn} today={TODAY} />
            <DateField label="Plan starts" value={starts} onValueChange={setStarts} today={TODAY} />
          </Spec>
          <Spec title="Carousel" className="gap-3.5"><Carousel label="Before your visit">{SLIDES.map((s) => <div key={s.title} className="flex min-h-38 flex-col gap-3.5 bg-accent p-5.5"><Icon icon={s.icon} size={40} strokeWidth={1.3} className="text-accent-foreground" /><span><b className="text-base/5.5 font-semibold">{s.title}</b><br />{s.text}</span></div>)}</Carousel></Spec>
        </Column>
        <Column>
          <Spec title="Time picker" className="gap-3.5"><TimePicker slots={SLOTS} value={time} onValueChange={setTime} note="30 minutes, Eastern Time" /></Spec>
          <Spec title="Resizable panels" className="gap-3.5">
            <Resizable label="Resize the results list" className="h-88.5" start={<div className="flex flex-col gap-0.5 p-2"><Line on>Potassium</Line><Line>HbA1c</Line><Line>eGFR</Line><Line>Hemoglobin</Line><Line>Sodium</Line></div>} end={
              <div className="flex flex-col items-start gap-2.5 px-4 py-3.5"><Status kind="critical" /><span className="whitespace-nowrap"><b className="text-[28px]/8.5 font-semibold text-destructive tabular-nums">6.2</b> <span className="text-muted-foreground">mmol/L</span></span><span className="text-muted-foreground">Range <span className="whitespace-nowrap tabular-nums">3.5–5.1</span></span>
                <div className="self-stretch pt-1.5">{[["26 Nov", "5.3"], ["22 Oct", "4.9"], ["24 Sep", "4.6"], ["20 Aug", "4.4"]].map(([d, v]) => <span key={d} className="flex min-h-11.25 items-center justify-between gap-2 border-t border-border"><span>{d}</span><b className="font-semibold tabular-nums">{v}</b></span>)}</div></div>} />
            <p className="text-muted-foreground">Drag the handle, or focus it and use the arrow keys</p>
          </Spec>
        </Column>
      </div>
      <Spec title="Date-range picker" className="gap-3.5"><DateRangePicker today={TODAY} value={range} onApply={setRange} presets={[{ label: "Since last visit", from: LAST, to: TODAY }]} /></Spec>
      <div data-spec="Data table">
        <DataTable<Row> title="Data table" noun="patients" rows={ROWS} rowId={(r) => r.id} rowLabel={(r) => r.name} pinned={(r) => r.kind === "critical"} note="Critical results stay on top, however you sort" defaultSort={{ id: "since", direction: "descending" }}
          search={{ label: "Search patients", placeholder: "Name or record number", text: (r) => `${r.name} ${r.id}` }}
          filters={[{ label: "All", match: () => true }, { label: "Results", match: (r) => ["critical", "high", "low", "normal"].includes(r.kind) }, { label: "Pending", match: (r) => r.kind === "pending" }, { label: "Drafts", match: (r) => r.kind === "draft" }]}
          actions={() => <><Button variant="secondary"><Icon icon={UserIcon} />Assign</Button><Button variant="secondary"><Icon icon={PrinterIcon} />Print</Button></>}
          columns={[
            { id: "name", header: "Patient", width: "25%", rowHeader: true, sortBy: (r) => r.name, cell: (r) => <span className="flex items-center gap-3"><Avatar aria-hidden="true" size="sm" name={r.name} /><span><b className="font-semibold">{r.name}</b><br /><span className="font-mono text-[13px]/4.5 text-muted-foreground">{r.id}</span></span></span> },
            { id: "why", header: "Waiting for", width: "27%", cell: (r) => r.why }, { id: "status", header: "Status", width: "16%", cell: (r) => <Status kind={r.kind} /> },
            { id: "since", header: "Since", width: "13%", sortBy: (r) => r.since, cell: (r) => (r.since === TODAY ? "Today" : formatDate(r.since)) }, { id: "who", header: "Clinician", width: "15%", cell: (r) => r.who },
          ]} />
      </div>
    </main>
  )
}
