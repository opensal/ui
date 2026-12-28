"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { CheckIcon } from "@/components/opensal/shared/icons"
import { Card } from "@/components/opensal/ui/card"
import { Icon } from "@/components/opensal/ui/icon"
import { Logo } from "./logo"
import { textLink } from "./page"

/** A long form in steps: a list of them beside it on a computer, a line of progress above it on a phone. */
export function Wizard({ title, steps, at, onStep, help, children }: { title: string; steps: { title: string; detail: string }[]; at: number; /** Only goes back. The button at the end of a step goes on. */ onStep: (step: number) => void; help: string; children: React.ReactNode }) {
  const top = React.useRef<HTMLDivElement>(null), first = React.useRef(true)
  React.useEffect(() => { if (first.current) { first.current = false; return } window.scrollTo({ top: 0 }); top.current?.focus({ preventScroll: true }) }, [at])
  return (
    <div className="flex min-h-svh items-stretch bg-background text-[15px]/5.25 text-foreground max-sm:flex-col sm:text-sm">
      <aside className="sticky top-0 hidden h-svh w-59 shrink-0 flex-col border-r border-border bg-card px-3.5 py-5 sm:flex min-[68.75rem]:w-72.5">
        <span className="flex items-center gap-3 px-2 pt-1 pb-5.5 text-base font-semibold"><Logo size={36} />{title}</span>
        <ol aria-label="Steps">{steps.map((s, i) => <li key={s.title}><button type="button" aria-current={i === at ? "step" : undefined} disabled={i > at} onClick={() => onStep(i)} className={cn("flex min-h-14.5 w-full cursor-pointer items-center gap-3 rounded-full py-1.5 pr-3 pl-2.5 text-left outline-ring enabled:hover:bg-muted focus-visible:outline-2 disabled:cursor-default", i === at && "bg-accent enabled:hover:bg-accent")}><span aria-hidden="true" className={cn("flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground", i === at && "bg-primary text-primary-foreground", i < at && "bg-green-surface text-green-foreground")}>{i < at ? <Icon icon={CheckIcon} size={16} strokeWidth={2.4} /> : i + 1}</span><span className="min-w-0"><b className={cn("font-semibold", i === at && "text-accent-foreground")}>{s.title}</b><span className="block text-[13px]/4.5 text-muted-foreground">{i < at ? "Done" : s.detail}</span></span></button></li>)}</ol>
        <p className="mt-auto px-2 pt-3.5 pb-1 text-[13px]/4.5 text-muted-foreground">Everything here can be changed later in settings.<br /><a href={help} className={textLink}>Get help</a></p>
      </aside>
      <main className="@container/page min-w-0 flex-1 px-4 sm:px-6 sm:pt-8 min-[68.75rem]:px-8 min-[68.75rem]:pt-10">
        <div className="sticky top-0 z-3 -mx-4 mb-4.5 border-b border-border bg-card px-4 pt-[max(14px,env(safe-area-inset-top))] pb-3.5 sm:hidden"><p className="flex justify-between"><b className="font-semibold">Step {at + 1} of {steps.length}</b><span className="text-muted-foreground">{steps[at].title}</span></p><div aria-hidden="true" className="flex gap-1.5 pt-2">{steps.map((s, i) => <span key={s.title} className={cn("h-1.5 flex-1 rounded-full", i <= at ? "bg-primary" : "bg-border")} />)}</div></div>
        <div ref={top} tabIndex={-1} className="mx-auto flex max-w-170 flex-col gap-4.5 outline-none">{children}</div>
      </main>
    </div>
  )
}
export const StepHead = ({ title, detail }: { title: string; detail?: string }) => <div><h1 className="text-[26px]/8 font-semibold tracking-[-0.6px] sm:text-3xl/9 sm:tracking-[-0.7px]">{title}</h1>{detail && <p className="pt-1 text-muted-foreground sm:text-base/6">{detail}</p>}</div>
/** The buttons at the end of a step. They stay in view. */
export const StepFoot = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("sticky bottom-0 z-2 flex flex-wrap items-center justify-end gap-2.5 bg-background pt-3.5 pb-[max(22px,env(safe-area-inset-bottom))] max-sm:*:flex-1", className)}>{children}</div>
/** A white block of a form. */
export const Block = ({ title, detail, children }: { title: string; detail?: string; children: React.ReactNode }) => <Card aria-label={title} className="gap-0 rounded-[24px] px-5 pt-4.5 pb-5 text-[15px]/5.25 sm:text-sm"><h2 className="text-base/5.5 font-semibold">{title}</h2>{detail && <p className="text-[13px]/4.5 text-muted-foreground">{detail}</p>}<div className="flex flex-col gap-4 pt-3.5">{children}</div></Card>
