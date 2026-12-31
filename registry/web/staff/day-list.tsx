"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { VideoIcon } from "../../shared/icons"
import { clock, visitWords, type DayVisitItem } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { FOCUS, PersonSpot, VisitChip } from "./parts"

type DayListProps = Omit<React.ComponentProps<"section">, "children" | "title"> & { visits: DayVisitItem[]; title?: string; onOpen?: (visit: DayVisitItem) => unknown; empty?: string }

/** The visits of a day in order, with where each one is now. */
function DayList({ visits, title = "Your day", onOpen, empty = "No visits today", className, ...props }: DayListProps) {
  const id = React.useId(), all = [...visits].sort((a, b) => a.time.localeCompare(b.time))
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/day flex w-full min-w-0 flex-col gap-2.5 text-base/5.5 text-foreground", className)}>
      <h2 id={id} className="text-lg/6 font-semibold">{title}</h2>
      <ol className="overflow-hidden rounded-card border border-border bg-card">
        {all.map((v) => {
          const off = v.state === "cancelled", body = <>
            <span className="w-11 shrink-0 text-[15px]/5 font-semibold text-muted-foreground tabular-nums @lg/day:w-18"><span className="@lg/day:hidden">{clock(v.time, true)}</span><span className="hidden @lg/day:inline">{clock(v.time)}</span></span>
            <PersonSpot {...v} className="@max-[19rem]/day:hidden" />
            <span className="min-w-0 flex-1"><b className={cn("block font-semibold wrap-anywhere", off && "text-muted-foreground line-through")}>{v.name}</b><span className="block text-sm text-pretty text-muted-foreground">{v.reason}{v.place && `, ${v.place}`}</span></span>
            <span className="flex shrink-0 flex-col items-end gap-0.5 @lg/day:flex-row @lg/day:items-center @lg/day:gap-3">{v.video && <span className="inline-flex min-h-6 items-center gap-1 text-[13px]/4.5 font-semibold text-violet-foreground"><Icon icon={VideoIcon} size={16} />Video</span>}{v.state && <VisitChip state={v.state} />}</span>
          </>
          const look = cn("flex min-h-17 w-full items-center gap-3 px-3.5 py-2.5 text-left @lg/day:px-4", v.state === "next" && "bg-accent", onOpen && cn("cursor-pointer", v.state !== "next" && "hover:bg-muted", FOCUS, "-outline-offset-2"))
          return <li key={v.id} className="border-t border-border first:border-t-0">{onOpen ? <ButtonPrimitive aria-label={visitWords(v)} onClick={() => onOpen(v)} className={look}>{body}</ButtonPrimitive> : <div className={look}>{body}</div>}</li>
        })}
        {!all.length && <li className="px-4 py-7 text-center text-muted-foreground">{empty}</li>}
      </ol>
    </section>
  )
}

export { DayList, type DayListProps }
