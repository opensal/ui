"use client"

import * as React from "react"

import { ChevronLeftIcon, MessageIcon, PhoneIcon } from "../../shared/icons"
import { allergyLine, type KnownAllergies, type Someone } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { PersonSpot } from "./parts"

type PatientBarProps = Omit<React.ComponentProps<"header">, "children"> & Someone & {
  /** "58 years" */
  age?: string
  recordNumber?: string
  /** Their allergies, "none" when somebody asked, and nothing when nobody did. */
  allergies?: KnownAllergies
  onBack?: () => unknown
  onCall?: () => unknown
  onMessage?: () => unknown
  onStart?: () => unknown
  /** "Start visit" */
  start?: string
  /** Something else at the end, such as how long a recording runs. */
  children?: React.ReactNode
}

/** Whose chart this is, on top of every page of it, with their allergies. It never says there are none when nobody asked. */
function PatientBar({ name, picture, hue, age, recordNumber, allergies, onBack, onCall, onMessage, onStart, start = "Start visit", children, className, ...props }: PatientBarProps) {
  const a = allergyLine(allergies)
  return (
    <header {...props} className={cn("@container/patient w-full min-w-0 text-base/5.5 text-foreground", className)}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <div className="flex min-w-56 flex-1 items-center gap-3">{onBack && <Button variant="ghost" size="icon" className="-mr-1 -ml-2 size-11" aria-label="Back" onClick={onBack}><Icon icon={ChevronLeftIcon} size={24} /></Button>}<PersonSpot name={name} picture={picture} hue={hue} size={48} /><div className="min-w-0 flex-1"><h1 className="text-xl/6 font-semibold tracking-[-0.3px] wrap-anywhere">{name}</h1><p className="text-sm text-muted-foreground">{[age, recordNumber && "record "].filter(Boolean).join(", ")}{recordNumber && <span className="font-mono whitespace-nowrap">{recordNumber}</span>}</p></div></div>
          <div className="flex items-center gap-2 empty:hidden @max-[34rem]/patient:w-full">{children}{onCall && <Button variant="secondary" size="icon" className="size-11" aria-label={`Call ${name}`} onClick={onCall}><Icon icon={PhoneIcon} size={20} /></Button>}{onMessage && <Button variant="secondary" size="icon" className="size-11" aria-label={`Write to ${name}`} onClick={onMessage}><Icon icon={MessageIcon} size={20} /></Button>}{onStart && <Button className="h-11 @max-[34rem]/patient:flex-1" agentConfirm={`Start the visit with ${name}`} onClick={onStart}>{start}</Button>}</div>
        </div>
        <p className={cn("flex items-center gap-2.5 rounded-[18px] px-4 py-2.75 text-[15px]/5 font-semibold", a.alarm ? "bg-rose-surface text-rose-foreground" : "bg-muted text-muted-foreground")}><Icon icon={a.icon} size={20} /><span className="min-w-0 text-pretty">{a.text}</span></p>
      </div>
    </header>
  )
}

export { PatientBar, type PatientBarProps }
