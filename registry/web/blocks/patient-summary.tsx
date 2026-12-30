"use client"

import * as React from "react"

import { isOver, medicineName, visitDate, visitTime, type Allergy, type NoteSummary, type Patient, type Prescription, type Problem, type ReportedMedicine, type Visit } from "../../shared/clinical"
import { ageOn, formatDate, today as todayHere, type PlainDate } from "../../shared/dates"
import { AllergyIcon, CalendarIcon, CapsuleIcon, NoteIcon, ProblemListIcon, VisitIcon, type IconShape } from "../../shared/icons"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Avatar } from "../ui/avatar"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Toggle } from "../ui/toggle"

type Part = "problems" | "medicines" | "nextVisit" | "pastVisits" | "notes"
type PatientSummaryProps = Omit<React.ComponentProps<typeof Card>, "children"> & {
  patient: Patient
  allergies: Allergy[]
  problems?: Problem[]
  prescriptions?: Prescription[]
  reported?: ReportedMedicine[]
  nextVisit?: Visit | null
  pastVisits?: Visit[]
  notes?: NoteSummary[]
  today?: PlainDate
}

function Section({ icon, title, aside, empty, children }: { icon: IconShape; title: string; aside?: string; empty: string; children: React.ReactNode[] }) {
  return (
    <div role="group" aria-label={title} className="min-w-0 rounded-inset border border-border bg-card px-4.5 py-4">
      <h3 className="flex items-center gap-2 pb-1.5 font-semibold"><Icon icon={icon} size={20} />{title}{aside && <span className="font-normal text-muted-foreground">{aside}</span>}</h3>
      {children.length ? <ul>{children}</ul> : <p className="py-1.75 text-muted-foreground">{empty}</p>}
    </div>
  )
}
const Line = ({ name, detail, kind, tall }: { name: string; detail?: string; kind?: "pending" | "draft"; tall?: boolean }) => (
  <li className={cn("flex items-center justify-between gap-3", kind || tall ? "min-h-9 py-1.25" : "py-1.75")}><span>{name}</span>{kind ? <Status kind={kind} /> : <span className="text-right text-muted-foreground">{detail}</span>}</li>
)

/** The chart at a glance. Parts can be hidden, except allergies: nobody should be able to hide those. */
function PatientSummary({ patient, allergies, problems, prescriptions, reported = [], nextVisit, pastVisits, notes, today = todayHere(), className, ...props }: PatientSummaryProps) {
  const [hidden, setHidden] = React.useState<Part[]>([]), age = patient.birthDate ? ageOn(patient.birthDate, today) : null, pending = (i: { review?: string }) => (i.review === "pending" ? "pending" : undefined)
  const parts = ([["problems", "Problems", problems], ["medicines", "Medicines", prescriptions], ["nextVisit", "Next visit", nextVisit], ["pastVisits", "Past visits", pastVisits], ["notes", "Notes", notes]] as const).filter(([, , data]) => data !== undefined), on = (p: Part) => !hidden.includes(p) && parts.some(([k]) => k === p)
  return (
    <Card aria-label={`Summary for ${patient.name}`} {...props} className={cn("@container w-full", className)}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex flex-[1_1_380px] items-center gap-3.5">
          <Avatar aria-hidden="true" tone="accent" name={patient.name} className="size-13 text-lg/5" />
          <div>
            <h2 className="text-[22px]/7 font-semibold tracking-[-0.3px]">{patient.name}</h2>
            <span className="text-muted-foreground">{[patient.sex, age !== null && `${age} ${age === 1 ? "year" : "years"}`, patient.birthDate && `born ${formatDate(patient.birthDate)}`].filter(Boolean).join(", ")}{patient.recordNumber && <>. Record <span className="font-mono">{patient.recordNumber}</span></>}</span>
          </div>
        </div>
        {parts.length > 0 && <div role="group" aria-label="Parts of the summary" className="flex flex-wrap gap-2">{parts.map(([k, name]) => <Toggle key={k} pressed={on(k)} onPressedChange={(show) => setHidden((h) => (show ? h.filter((p) => p !== k) : [...h, k]))}>{name}</Toggle>)}</div>}
      </div>
      <div className="grid items-start gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
        <Section icon={AllergyIcon} title="Allergies" aside="always shown" empty="None recorded. Ask to be sure.">{allergies.map((a) => <Line tall key={a.id} name={a.substance.text} detail={a.reaction} kind={pending(a)} />)}</Section>
        {on("problems") && <Section icon={ProblemListIcon} title="Problems" empty="None recorded">{(problems ?? []).map((p) => <Line tall key={p.id} name={p.problem.text} detail={p.since && `Since ${p.since}`} kind={pending(p)} />)}</Section>}
        {on("medicines") && <Section icon={CapsuleIcon} title="Medicines" empty="None recorded">{[...(prescriptions ?? []).filter((p) => !isOver(p)).map((p) => <Line key={p.id} name={`${p.medicine.text} ${p.strength}`} detail={p.frequency ?? p.directions} />), ...reported.map((m) => <Line tall key={m.id} name={medicineName(m)} detail={m.frequency} kind={pending(m)} />)]}</Section>}
        {on("nextVisit") && <Section icon={CalendarIcon} title="Next visit" empty="None booked">{nextVisit ? [<Line key={nextVisit.id} name={visitTime(nextVisit.at)} detail={nextVisit.clinician} />] : []}</Section>}
        {on("pastVisits") && <Section icon={VisitIcon} title="Past visits" empty="None recorded">{(pastVisits ?? []).map((v) => <Line key={v.id} name={v.reason} detail={visitDate(v.at)} />)}</Section>}
        {on("notes") && <Section icon={NoteIcon} title="Notes" empty="None yet">{(notes ?? []).map((n) => <Line key={n.id} name={n.title} detail={`${n.status === "filed" ? "Filed" : n.status === "draft" ? "Started" : "Signed"}${n.date ? ` ${formatDate(n.date)}` : ""}`} kind={n.status === "draft" ? "draft" : undefined} />)}</Section>}
      </div>
    </Card>
  )
}

export { PatientSummary, type PatientSummaryProps }
