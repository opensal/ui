"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { ChevronRightIcon, SearchIcon } from "../../shared/icons"
import { UserAddIcon } from "../../shared/main-icons"
import { patientLine, patientMarks, usePatientSearch, type FoundPatient } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Skeleton } from "../ui/skeleton"
import { FOCUS, PersonSpot } from "./parts"

type PatientFinderProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  /** Ask your server. It answers with the patients this person may see. */
  onSearch: (words: string) => Promise<FoundPatient[]>
  onOpen: (patient: FoundPatient) => unknown
  onNew?: () => unknown
  /** Shown before anybody types: today's patients, the ones opened lately. */
  groups?: { title: string; patients: FoundPatient[] }[]
  title?: string
  /** The one that is open now. */
  open?: string
  note?: string
}

/** Finding the right patient by name, birth date or record number. Two of those always show, so nobody opens the wrong chart. */
function PatientFinder({ onSearch, onOpen, onNew, groups = [], title = "Patients", open, note, className, ...props }: PatientFinderProps) {
  const s = usePatientSearch(onSearch), id = React.useId()
  const list = (all: FoundPatient[]) => <ul className="overflow-hidden rounded-card border border-border bg-card">{all.map((p) => <li key={p.id} className="border-t border-border first:border-t-0"><ButtonPrimitive aria-label={[p.name, patientLine(p)].filter(Boolean).join(", ")} aria-current={p.id === open || undefined} onClick={() => onOpen(p)} className={cn("flex min-h-17 w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left hover:bg-muted @lg/finder:px-4", p.id === open && "bg-accent hover:bg-accent", FOCUS, "-outline-offset-2")}><PersonSpot {...p} /><span className="min-w-0 flex-1 @xl/finder:flex @xl/finder:items-center @xl/finder:gap-4"><b className="block font-semibold wrap-anywhere @xl/finder:flex-1">{p.name}</b><span className="block text-sm text-pretty text-muted-foreground @xl/finder:hidden">{patientMarks(p)}{p.detail && <span className="block">{p.detail}</span>}</span><span className="hidden w-30 text-sm text-muted-foreground @xl/finder:block">{p.detail}</span><span className="hidden w-26 text-sm text-muted-foreground tabular-nums @xl/finder:block">{p.born}</span><span className="hidden w-24 font-mono text-sm text-muted-foreground @xl/finder:block">{p.recordNumber}</span></span><Icon icon={ChevronRightIcon} size={20} className="text-muted-foreground" /></ButtonPrimitive></li>)}</ul>
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/finder flex w-full min-w-0 flex-col gap-4 text-base/5.5 text-foreground", className)}>
      <div className="flex items-center justify-between gap-3"><h2 id={id} className="text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</h2>{onNew && <Button className="pointer-coarse:h-11" onClick={onNew}><Icon icon={UserAddIcon} />New patient</Button>}</div>
      <label data-agent-secret="" className="relative block"><span className="sr-only">Find a patient</span><Icon icon={SearchIcon} size={22} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground" /><Input type="search" autoComplete="off" spellCheck={false} placeholder="Name, birth date or number" value={s.words} onChange={(e: React.ChangeEvent<HTMLInputElement>) => s.setWords(e.target.value)} className="h-12.5 pl-12 text-base pointer-coarse:h-12.5" /></label>
      <p role="status" className="sr-only">{s.searching && (s.state === "looking" ? "Looking" : s.found && `${s.found.length} found`)}</p>
      {s.searching ? <>
        {s.state === "looking" && <div aria-hidden="true" className="flex flex-col gap-px overflow-hidden rounded-card border border-border bg-card">{[0, 1, 2].map((n) => <div key={n} className="flex min-h-17 items-center gap-3 px-3.5"><Skeleton className="size-11 rounded-full" /><Skeleton className="h-4 w-2/5" /></div>)}</div>}
        {s.state === "failed" && <div className="flex flex-col items-start gap-2.5"><Alert variant="destructive" className="w-full" title="The search didn’t work.">Check your connection and try again.</Alert><Button variant="secondary" onClick={s.retry}>Try again</Button></div>}
        {s.found && (s.found.length ? list(s.found) : <div className="flex flex-col items-center gap-1 rounded-card border border-border bg-card px-4 py-8 text-center"><b className="font-semibold">Nobody found</b><p className="text-pretty text-muted-foreground">Check the spelling, or try the birth date.</p></div>)}
      </> : groups.filter((g) => g.patients.length).map((g) => <section key={g.title} aria-label={g.title} className="flex flex-col gap-2.5"><h3 className="text-lg/6 font-semibold">{g.title}</h3>{list(g.patients)}</section>)}
      {note && <p className="text-sm text-pretty text-muted-foreground">{note}</p>}
    </section>
  )
}

export { PatientFinder, type PatientFinderProps }
