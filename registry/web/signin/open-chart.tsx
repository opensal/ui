"use client"

import * as React from "react"

import { AllergyIcon, ClockIcon, CloseIcon, UsersIcon, type IconShape } from "../../shared/icons"
import { today as todayHere, type PlainDate } from "../../shared/dates"
import { initialsOf } from "../../shared/names"
import { useOpenChart, type OpenChartOptions } from "../../shared/sign-in"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Tile } from "./parts"

type OpenChartProps = Omit<React.ComponentProps<"section">, "children"> & Omit<OpenChartOptions, "today"> & {
  /** Where the record comes from: "City Hospital". */
  place: string
  /** Today as "2026-12-25". The device's own date when left out. */
  today?: PlainDate
  /** Leave it out when the record system closes the chart itself. */
  onClose?: () => unknown
  /** The record system has opened somebody else. Nothing changes here until a person says so. */
  other?: { name: string; onOpen: () => unknown; onStay: () => unknown }
  onStaySignedIn?: () => unknown
}

function Note({ icon, tone, title, children, actions }: { icon: IconShape; tone: "other" | "ending"; title: string; children: string; actions?: React.ReactNode }) {
  return (
    <div role="alert" className={cn("flex flex-col gap-3 px-4 py-3.5 @4xl:mt-3.5 @4xl:min-h-16 @4xl:flex-row @4xl:items-center @4xl:rounded-panel @4xl:py-2 @4xl:pr-2.5 @4xl:pl-4.5", tone === "other" ? "bg-status-high-surface" : "bg-status-pending-surface")}>
      <Icon icon={icon} size={22} className={cn("hidden @4xl:block", tone === "other" ? "text-status-high" : "text-status-pending")} />
      <span className="min-w-0 flex-1"><b className="font-semibold">{title}</b>{` ${children}`}</span>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** Whose chart is open, always in sight. It speaks up when the record system moves on to somebody else, and before the sign-in ends. */
function OpenChart({ patient, allergies, place, today = todayHere(), endsAt, warnAt, onEnded, onClose, other, onStaySignedIn, className, ...props }: OpenChartProps) {
  const o = useOpenChart({ patient, allergies, today, endsAt, warnAt, onEnded }), first = patient.name.split(" ")[0], theirs = other?.name.split(" ")[0]
  const allergy = (short: boolean) => <><Icon icon={AllergyIcon} size={short ? 18 : 16} /><span className="min-w-0">{short ? <><span className="sr-only">Allergies: </span>{o.allergy}</> : o.allergyLine}</span></>
  return (
    <section aria-label={`Open chart: ${patient.name}`} {...props} className={cn("@container w-full min-w-0 text-base/5.5 text-foreground", className)}>
      <div className="overflow-hidden rounded-[26px] border border-border bg-card @4xl:overflow-visible @4xl:rounded-none @4xl:border-0 @4xl:bg-transparent">
        <div className="flex items-center gap-3 py-2.5 pr-2 pl-3 @4xl:min-h-18.5 @4xl:gap-4 @4xl:rounded-panel @4xl:border @4xl:border-border @4xl:bg-card @4xl:py-2 @4xl:pr-3.5 @4xl:pl-4">
          <Tile tone="blue" size={44} round>{initialsOf(patient.name)}</Tile>
          <div className="flex min-w-0 flex-1 flex-col @4xl:flex-none @4xl:shrink">
            <b className="font-semibold text-pretty @4xl:text-lg/6">{patient.name}</b>
            <span className="hidden text-sm text-muted-foreground @4xl:block">{o.who}</span>
            <span className="text-sm text-muted-foreground @4xl:hidden">{o.bornShort}{patient.recordNumber && <>, <span className="font-mono">{patient.recordNumber}</span></>}</span>
            <span className={cn("flex items-center gap-1 text-sm font-semibold @4xl:hidden", o.calm ? "text-muted-foreground" : "text-status-high")}>{allergy(false)}</span>
          </div>
          <span aria-hidden="true" className="hidden h-8 w-px bg-border @4xl:block" />
          <div className="hidden shrink-0 flex-col text-sm @4xl:flex">{patient.recordNumber && <span className="font-mono">{patient.recordNumber}</span>}<span className="text-muted-foreground">{place}</span></div>
          <span className={cn("hidden min-h-8 min-w-0 items-center gap-1.5 rounded-2xl py-1 pr-3 pl-2.25 text-sm font-semibold @4xl:flex", o.calm ? "bg-muted text-muted-foreground" : "bg-status-high-surface text-status-high")}>{allergy(true)}</span>
          <span className="hidden flex-1 @4xl:block" />
          {onClose && <><Button variant="secondary" className="hidden shrink-0 @4xl:inline-flex" agentConfirm={`Closes ${patient.name}’s chart`} onClick={onClose}>Close chart</Button><Button variant="ghost" size="icon" className="size-11 @4xl:hidden" aria-label="Close chart" agentConfirm={`Closes ${patient.name}’s chart`} onClick={onClose}><Icon icon={CloseIcon} size={22} /></Button></>}
        </div>
        {other && <Note icon={UsersIcon} tone="other" title={`${place} now shows ${other.name}.`} actions={<><Button className="bg-card text-foreground hover:bg-border" onClick={other.onStay}>{`Stay with ${first}`}</Button><Button personOnly onClick={other.onOpen}>{`Open ${theirs}’s chart`}</Button></>}>{`You’re still in ${first}’s chart here.`}</Note>}
        {o.ending && <Note icon={ClockIcon} tone="ending" title={o.ending} actions={onStaySignedIn && <Button onClick={onStaySignedIn}>Stay signed in</Button>}>{onStaySignedIn ? "Save what you’re writing, or stay signed in." : "Save what you’re writing."}</Note>}
      </div>
    </section>
  )
}

export { OpenChart, type OpenChartProps }
