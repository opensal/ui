"use client"

import * as React from "react"

import { CopyIcon } from "../../shared/icons"
import type { ChartPerson } from "../../shared/main/chart"
import { cn } from "../lib/utils"
import { Breadcrumb } from "../ui/breadcrumb"
import { Icon } from "../ui/icon"
import { SidebarProvider, SidebarToggle } from "../ui/navigation"
import { Initials, RING, TOUCH } from "./parts"

type ChartFrameProps = {
  /** A Sidebar. Leave it out when your app already has one around the screen. */
  sidebar?: React.ReactNode
  /** The way back, before the patient's name. */
  trail?: { label: string; href?: string }[]
  person: ChartPerson
  /** Called after the record number is on the clipboard. */
  onCopyRecord?: () => void
  actions?: React.ReactNode
  className?: string
}

/** The page around a chart on a large screen: the way back, who it is, and what you can do. */
function ChartPage({ sidebar, trail = [], person, onCopyRecord, actions, className, roomy, children }: ChartFrameProps & { roomy?: boolean; children: React.ReactNode }) {
  const path = trail.length > 0 && <Breadcrumb items={[...trail, { label: person.name }]} />
  const main = (
    <main className={cn("@container flex min-h-svh min-w-0 flex-1 flex-col bg-background px-5 pt-3.5 pb-7 text-sm text-foreground @min-[900px]/main:px-8", roomy ? "gap-4.5" : "gap-4", className)}>
      {(sidebar || path) && <div className="flex h-8 items-center gap-1.5">{sidebar && <SidebarToggle className="-ml-2.5" />}{path}</div>}
      <div className={cn("flex flex-1 flex-col", roomy ? "gap-4.5" : "gap-4")}>
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex min-w-0 items-center gap-4"><Initials size={56}>{person.initials}</Initials><div className="flex min-w-0 flex-col gap-1"><h1 className="text-3xl/9 font-semibold tracking-[-0.7px]">{person.name}</h1><div className="flex flex-wrap items-center gap-2 text-muted-foreground"><span>{person.about}</span><RecordNumber value={person.record} onCopied={onCopyRecord} /></div></div></div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </header>
        {children}
      </div>
    </main>
  )
  return sidebar ? <SidebarProvider foldBelow={1280}><div className="flex min-h-svh items-stretch">{sidebar}{main}</div></SidebarProvider> : main
}

/** The record number, with one press to copy it. */
function RecordNumber({ value, onCopied }: { value: string; onCopied?: () => void }) {
  return <button type="button" aria-label={`Copy record number ${value}`} data-agent-secret="" onClick={() => { void navigator.clipboard?.writeText(value).then(onCopied) }} className={cn("flex h-7 cursor-pointer items-center gap-1 rounded-full bg-muted px-2.5 text-status-draft hover:bg-border", TOUCH, RING)}><span className="font-mono text-[13px]/4.5">{value}</span><Icon icon={CopyIcon} size={14} /></button>
}

/** Under the name on a phone. The warning is never cut off. */
const PersonLine = ({ person }: { person: ChartPerson }) => <>{person.age}{person.warning && <>. <span className="font-semibold text-destructive">{person.warning}</span></>}</>

export { ChartPage, PersonLine, type ChartFrameProps }
