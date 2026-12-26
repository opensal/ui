"use client"

import * as React from "react"

import { AlertCircleIcon, BellIcon, HomeIcon, PhoneIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { VisitCard, type VisitCardProps } from "./visit"

const ICON = { signs: BellIcon, helps: HomeIcon, people: PhoneIcon, urgent: AlertCircleIcon }
type SafetyPlanPart = { kind: keyof typeof ICON; title: string; text: string }
type SafetyPlanProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; /** In the patient's own words. The numbers to call come from your clinic. */ parts: SafetyPlanPart[]; /** "Last read 3 Nov" */ read?: string; onGoThrough?: () => unknown }

/** What the patient and the clinician agreed to do on a hard day. */
function SafetyPlan({ title = "Safety plan", parts, read, onGoThrough, ...props }: SafetyPlanProps) {
  return (
    <VisitCard title={title} action={read && <Status kind="stale">{read}</Status>} {...props}>
      {!parts.length ? <p className="border-t border-border py-3">No safety plan yet. Write one together.</p> : <ul className="-mt-1">{parts.map((p) => <li key={p.kind} className="flex items-start gap-3 border-t border-border py-3"><Icon icon={ICON[p.kind]} size={20} className="text-muted-foreground" /><span className="flex-1"><b className="font-semibold">{p.title}</b><br /><span className="text-muted-foreground">{p.text}</span></span></li>)}</ul>}
      {onGoThrough && <Button variant="secondary" onClick={onGoThrough}>Go through it together</Button>}
    </VisitCard>
  )
}

export { SafetyPlan, type SafetyPlanPart, type SafetyPlanProps }
