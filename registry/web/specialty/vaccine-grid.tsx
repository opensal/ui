"use client"

import * as React from "react"

import { Button } from "../ui/button"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Tick, VisitCard, type VisitCardProps } from "./visit"

type VaccineRow = { id: string; name: string; /** One for each age. Null means nothing is planned then. */ doses: ("given" | "due" | "overdue" | null)[] }
type VaccineGridProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; ages: string[]; /** The age they are now, counted from 0. */ now: number; /** What is given and due, worked out by your clinic's schedule. */ rows: VaccineRow[]; onRecordDue?: (due: VaccineRow[]) => unknown }
const CELL = { given: <span className="mx-auto flex size-7 items-center justify-center rounded-full bg-status-normal-surface text-status-normal"><Tick className="size-3.75" /><span className="sr-only">Given</span></span>, due: <span className="inline-flex h-6.5 items-center rounded-full border border-dashed border-status-pending-border bg-status-pending-surface px-2.75 text-[13px]/4.5 font-semibold text-status-pending">Due</span>, overdue: <Status kind="high">Late</Status>, none: <span className="mx-auto block size-1.5 rounded-full bg-border"><span className="sr-only">Nothing planned</span></span> }

/** Every vaccine by age. It shows what your schedule says, and works out nothing itself. */
function VaccineGrid({ title = "Vaccines", description = "Due dates come from your clinic’s schedule", ages, now, rows, onRecordDue, ...props }: VaccineGridProps) {
  const due = rows.filter((r) => r.doses.some((d) => d === "due" || d === "overdue"))
  return (
    <VisitCard title={title} description={description} action={onRecordDue && due.length > 0 && <Button onClick={() => onRecordDue(due)}>Record {due.length} {due.length === 1 ? "vaccine" : "vaccines"}</Button>} {...props}>
      <div className="@container">
        {/* On a phone each vaccine has its name on one line and its ages on the next. */}
        <table className="w-full table-fixed border-separate border-spacing-0 @[600px]:hidden">
          <thead><tr className="text-xs/4 text-muted-foreground">{ages.map((a, i) => <th key={a} scope="col" className={cn("px-0.5 pb-1.5 align-bottom font-normal", i === now && "font-semibold text-accent-foreground")}>{a}</th>)}</tr></thead>
          {rows.map((r) => <tbody key={r.id}><tr><th scope="rowgroup" colSpan={ages.length} className="border-t border-border pt-2 text-left font-semibold">{r.name}</th></tr><tr>{ages.map((a, i) => <td key={a} className={cn("h-10 text-center", i === now && "rounded-check bg-accent")}>{r.doses[i] === "due" ? <span className="text-xs font-semibold text-status-pending">Due</span> : r.doses[i] === "overdue" ? <span className="text-xs font-semibold text-status-high">Late</span> : CELL[r.doses[i] ?? "none"]}</td>)}</tr></tbody>)}
        </table>
        <table className="hidden w-full @[600px]:table table-fixed border-separate border-spacing-0">
          <thead><tr className="h-8 text-[13px]/8 text-muted-foreground"><th scope="col" className="w-37.5 text-left font-normal">Vaccine</th>{ages.map((a, i) => <th key={a} scope="col" aria-current={i === now ? "true" : undefined} className={cn("text-center font-normal", i === now && "rounded-t-inset bg-accent font-semibold text-accent-foreground")}>{a}</th>)}</tr></thead>
          <tbody>{rows.map((r, j) => <tr key={r.id} className="h-10.75 [&>*]:border-t [&>*]:border-border"><th scope="row" className="text-left font-semibold">{r.name}</th>{ages.map((a, i) => <td key={a} className={cn("text-center", i === now && "border-border-strong! bg-accent", i === now && j === rows.length - 1 && "rounded-b-inset")}>{CELL[r.doses[i] ?? "none"]}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </VisitCard>
  )
}

export { VaccineGrid, type VaccineGridProps, type VaccineRow }
