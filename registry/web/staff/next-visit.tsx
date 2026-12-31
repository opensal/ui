"use client"

import * as React from "react"

import type { Someone } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"

type NextVisitProps = Omit<React.ComponentProps<"section">, "children" | "hidden"> & Someone & {
  /** "Next, in 12 minutes" */
  when: string
  /** "Blood pressure, 20 minutes, Room 2" */
  reason: string
  onOpen?: () => unknown
  onStart?: () => unknown
  /** "Start visit", or "Join the call". */
  start?: string
}

/** Who comes next, with their chart one press away. The one thing on a page that is filled with your main color. */
function NextVisit({ name, picture, hue: _hue, when, reason, onOpen, onStart, start = "Start visit", className, ...props }: NextVisitProps) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/next w-full min-w-0 overflow-hidden rounded-panel bg-primary text-base/5.5 text-primary-foreground", className)}>
      <div className="flex">
        <div className="flex min-w-0 flex-1 flex-col items-start py-5 pl-5 @lg/next:py-6 @lg/next:pl-6"><p className="font-semibold">{when}</p><h2 id={id} className="pt-0.5 text-[26px]/8 font-bold tracking-[-0.7px] wrap-anywhere @lg/next:text-[32px]/9.5">{name}</h2><p className="pt-0.5 text-pretty">{reason}</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">{onOpen && <Button className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 focus-visible:outline-primary-foreground pointer-coarse:h-11" onClick={onOpen}>Open chart</Button>}{onStart && <Button className="border-primary-foreground hover:border-primary-foreground focus-visible:outline-primary-foreground pointer-coarse:h-11" agentConfirm={`Start the visit with ${name}`} onClick={onStart}>{start}</Button>}</div>
        </div>
        {picture && <div aria-hidden="true" className="flex w-25 shrink-0 items-end justify-center self-end pr-1 @max-[19rem]/next:hidden @lg/next:w-44 @lg/next:pr-5 [&>*]:h-auto [&>*]:w-full">{picture}</div>}
      </div>
    </section>
  )
}

export { NextVisit, type NextVisitProps }
