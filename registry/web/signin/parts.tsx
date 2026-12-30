"use client"

import * as React from "react"

import { AllergyIcon, CapsuleIcon, ChevronLeftIcon, ImmunizationIcon, LabResultIcon } from "../../shared/icons"
import { initialsOf } from "../../shared/names"
import type { SignInTone } from "../../shared/sign-in"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"

/** Your app, as the person knows it. */
export interface SignInApp { name: string; /** Your logo, that many pixels wide. It stands on your main color. Initials show without one. */ mark?: (size: number) => React.ReactNode }

const TONE: Record<SignInTone, string> = { blue: "bg-blue-surface text-blue-foreground", teal: "bg-teal-surface text-teal-foreground", amber: "bg-amber-surface text-amber-foreground", green: "bg-green-surface text-green-foreground", rose: "bg-rose-surface text-rose-foreground", neutral: "bg-muted text-status-draft" }
/** A colored tile with an icon, a logo or two letters. What it stands for is always said beside it. */
export function Tile({ tone, size = 44, round, className, children }: { tone: SignInTone; size?: number; round?: boolean; className?: string; children: React.ReactNode }) {
  return <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center overflow-hidden leading-none font-semibold", TONE[tone], className)} style={{ width: size, height: size, borderRadius: round ? size / 2 : size * 0.34, fontSize: Math.round(size * 0.36) }}>{children}</span>
}
export function AppTile({ app, size = 44 }: { app: SignInApp; size?: number }) { return <Tile tone="blue" size={size} className="bg-primary text-primary-foreground">{app.mark?.(Math.round(size * 0.55)) ?? initialsOf(app.name)}</Tile> }
export function PlaceTile({ name, initials, logo, tone, size }: { name: string; initials: string; logo?: string; tone: SignInTone; size?: number }) {
  const [broken, setBroken] = React.useState(false)
  return <Tile tone={tone} size={size}>{logo && !broken ? <img src={logo} alt="" title={name} onError={() => setBroken(true)} className="size-full object-cover" /> : initials}</Tile>
}

/** The frame both pages share: a bar with your name on a computer, and a way back on a phone. */
export function SignInPage({ app, onBack, away, onAway, className, children, ...props }: Omit<React.ComponentProps<"section">, "children"> & { app: SignInApp; onBack?: () => unknown; away: string; onAway?: () => unknown; children: React.ReactNode }) {
  const leave = onAway && <Button variant="ghost" onClick={onAway}>{away}</Button>
  return (
    <section {...props} className={cn("@container/page flex min-h-svh w-full min-w-0 flex-col bg-background text-base/5.5 text-foreground", className)}>
      <div className="flex min-h-11 items-center justify-between px-3 pt-[max(12px,env(safe-area-inset-top))] @4xl/page:hidden">{onBack ? <Button variant="ghost" size="icon" className="size-11" aria-label="Back" onClick={onBack}><Icon icon={ChevronLeftIcon} size={24} /></Button> : <span className="flex items-center gap-2.5 pl-2 font-semibold"><AppTile app={app} size={32} />{app.name}</span>}{leave}</div>
      <header className="hidden h-19 items-center justify-between px-8 @4xl/page:flex"><span className="flex items-center gap-3 text-lg/5.5 font-semibold"><AppTile app={app} size={36} />{app.name}</span>{leave}</header>
      {children}
    </section>
  )
}

const COMING = [["Allergies", "What to stay away from", AllergyIcon, "amber", ""], ["Lab results", "New ones and old ones", LabResultIcon, "teal", "ml-14"], ["Vaccines", "What you’ve had", ImmunizationIcon, "green", "ml-5"], ["Medicines", "What you take now", CapsuleIcon, "blue", "ml-17"]] as const
/** A drawing of what comes along. It says nothing about anybody. */
export function Coming() {
  return <div aria-hidden="true" className="mt-auto flex flex-col gap-3 pt-8">{COMING.map(([name, about, icon, tone, at]) => <div key={name} className={cn("flex h-15 w-max items-center gap-3 rounded-full bg-card pr-4.5 pl-2.5", at)}><Tile tone={tone} size={40} round><Icon icon={icon} size={20} /></Tile><span className="text-sm"><b className="block font-semibold">{name}</b><span className="text-muted-foreground">{about}</span></span></div>)}</div>
}
