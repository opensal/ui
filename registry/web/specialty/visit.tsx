"use client"

import * as React from "react"

import { statusShapes } from "../../shared/status"
import { cn } from "../lib/utils"
import { Breadcrumb } from "../ui/breadcrumb"
import { Card } from "../ui/card"
import { SidebarProvider, SidebarToggle } from "../ui/navigation"

/** The same tick as the "normal" status. */
const Tick = ({ className }: { className?: string }) => <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{statusShapes("normal").map(({ d }) => <path key={d} d={d} />)}</svg>

/** One thing to keep in view for the whole visit. The value is bold. */
type VisitFact = { label?: string; value: string; note?: string }
type VisitScreenProps = {
  /** A Sidebar. Leave it out when your app already has one around the screen. */
  sidebar?: React.ReactNode
  /** The way back, before the patient's name. */
  trail?: { label: string; href?: string }[]
  name: string
  /** Under the name: age, record number and why they are here. */
  details?: React.ReactNode
  actions?: React.ReactNode
  steps: string[]
  /** The step they are on, counted from 0. */
  step: number
  facts: VisitFact[]
  className?: string
  children: React.ReactNode
}

/** The frame of a visit: who it is, how far along, what must not be forgotten, and room for the work. */
function VisitScreen({ sidebar, trail = [], name, details, actions, steps, step, facts, className, children }: VisitScreenProps) {
  const path = trail.length > 0 && <Breadcrumb items={[...trail, { label: name }]} />
  const main = (
    <main className={cn("@container flex min-w-0 flex-1 flex-col gap-5 bg-background px-4 pt-3.5 pb-8 text-sm text-foreground sm:px-8", className)}>
      {(sidebar || path) && <div className="flex min-h-10 items-center gap-1.5">{sidebar && <SidebarToggle className="-ml-2.5" />}{path}</div>}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1.5"><h1 className="text-3xl/9 font-semibold tracking-[-0.7px]">{name}</h1>{details && <span className="text-muted-foreground">{details}</span>}</div>
        {actions && <div className="flex flex-wrap gap-2 @max-md:w-full @max-md:[&>button]:flex-1">{actions}</div>}
      </header>
      <Card aria-label="This visit" className="gap-3 px-5 py-4 @3xl:flex-row @3xl:flex-wrap @3xl:items-center @3xl:justify-between @3xl:gap-x-5 @3xl:gap-y-2.5 @3xl:py-2.5 @3xl:pl-2.5">
        <div className="flex flex-col gap-2.5 @3xl:hidden">
          <div className="flex items-baseline justify-between gap-3"><b className="text-base/5.5 font-semibold text-accent-foreground">{steps[step]}</b><span className="text-muted-foreground">Step {step + 1} of {steps.length}{steps[step + 1] && <>, then {steps[step + 1]}</>}</span></div>
          <div aria-hidden="true" className="flex gap-1">{steps.map((s, i) => <span key={s} className={cn("h-1.5 flex-1 rounded-full bg-border", i < step && "bg-status-normal", i === step && "bg-accent-foreground")} />)}</div>
        </div>
        <ol aria-label="Steps of this visit" className="hidden flex-wrap items-center gap-1 @3xl:flex">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <li aria-current={i === step ? "step" : undefined} className={cn("flex h-9 items-center gap-2 rounded-full px-4 font-semibold whitespace-nowrap text-muted-foreground", i < step && "pl-3 text-status-normal", i === step && "bg-accent text-accent-foreground")}>{i < step && <><Tick /><span className="sr-only">Done: </span></>}{s}</li>
              {i < steps.length - 1 && <li aria-hidden="true" className="hidden h-px w-3.5 bg-border-strong @3xl:block" />}
            </React.Fragment>
          ))}
        </ol>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 @3xl:pl-2.5">
          {facts.map((f, i) => (
            <React.Fragment key={f.value}>
              {i > 0 && <li aria-hidden="true" className="hidden h-4.5 w-px bg-border-strong @3xl:block" />}
              <li className="flex items-center gap-2">{f.label && <span className="text-muted-foreground">{f.label}</span>}<b className="font-semibold">{f.value}</b>{f.note && <span className="text-muted-foreground">{f.note}</span>}</li>
            </React.Fragment>
          ))}
        </ul>
      </Card>
      {children}
    </main>
  )
  return sidebar ? <SidebarProvider><div className="flex min-h-svh items-stretch">{sidebar}{main}</div></SidebarProvider> : main
}

type VisitCardProps = Omit<React.ComponentProps<typeof Card>, "title"> & { title: string; description?: React.ReactNode; /** Beside the title. */ action?: React.ReactNode }
/** One part of the visit, with its heading and what you can do about it. */
function VisitCard({ title, description, action, className, children, ...props }: VisitCardProps) {
  return (
    <Card aria-label={title} {...props} className={cn("w-full gap-3.5 px-5 pt-4.5 pb-5", className)}>
      <div className="flex min-h-6.5 flex-wrap items-center justify-between gap-x-3 gap-y-2"><div className="flex min-w-0 flex-col gap-0.5"><h2 className="text-lg/6 font-semibold">{title}</h2>{description && <span className="text-muted-foreground">{description}</span>}</div>{action}</div>
      {children}
    </Card>
  )
}
/** Cards side by side when there is room, and under each other when there isn't. */
function VisitRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} className={cn("flex min-w-0 flex-col gap-5 @5xl:flex-row", className)} />
}

export { Tick, VisitCard, VisitRow, VisitScreen, type VisitCardProps, type VisitFact, type VisitScreenProps }
