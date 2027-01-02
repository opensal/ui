"use client"

import * as React from "react"

import { HILLS } from "../../shared/art/scenery"
import { walkAt } from "../../shared/patient"
import { cn } from "../lib/utils"
import { Picture } from "../main/parts"

type GoalWalkProps = Omit<React.ComponentProps<"div">, "children" | "hidden"> & { /** "Blood pressure under 130 over 80" */ goal: string; done: number; of: number; /** "done this week" */ unit?: string; /** Who is walking: their face. */ face: React.ReactNode }

/** A goal as a walk up a hill. They go a little further with each thing they do. */
function GoalWalk({ goal, done, of, unit = "done", face, className, ...props }: GoalWalkProps) {
  const at = walkAt(of ? done / of : 0)
  return (
    <div role="progressbar" aria-label={goal} aria-valuemin={0} aria-valuemax={of} aria-valuenow={done} aria-valuetext={`${done} of ${of} ${unit}`} {...props} className={cn("relative isolate aspect-3/2 w-full max-w-140 min-w-0 overflow-hidden rounded-panel p-4 text-base/5.5", className)}>
      <Picture picture={HILLS} fill className="-z-10" /><p className="text-xl/7 font-semibold text-pretty">{goal}</p><p className="text-sm/5">{`${done} of ${of} ${unit}`}</p>
      <svg aria-hidden="true" width="26" height="40" viewBox="0 0 26 40" className="absolute -translate-y-full" style={{ left: "79%", top: "58%" }}><path d="M4 2V40" stroke="var(--foreground)" strokeWidth="3" /><path d="M5 3H25L19 10L25 17H5Z" fill="var(--primary)" /></svg>
      <span aria-hidden="true" className="absolute flex size-13 -translate-x-1/2 -translate-y-full items-end justify-center overflow-hidden rounded-full border-3 border-on-solid bg-amber-soft transition-[left,top] duration-900 motion-reduce:transition-none [&>*]:h-auto [&>*]:w-full" style={{ left: `${at.x}%`, top: `${at.y}%` }}>{face}</span>
    </div>
  )
}

export { GoalWalk, type GoalWalkProps }
