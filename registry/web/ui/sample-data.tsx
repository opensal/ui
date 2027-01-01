"use client"

import * as React from "react"

import { SampleIcon } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Card, CardTitle } from "./card"
import { Icon } from "./icon"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./popover"

/** The edge of anything that holds sample data. */
const edge = "border-dashed border-input"

type SampleDataProps = {
  /** Why it is an example, and what happens with real patients. Only promise what your app does. */
  children?: React.ReactNode
  /** The heading of what opens. */
  title?: string
  className?: string
}

/** A mark for one part of a screen that holds sample data. Pressing it says why. */
function SampleData({ children = "Its people and numbers are made up.", title = "This part is an example", className }: SampleDataProps) {
  const pill = usePill()
  return (
    <Popover>
      <PopoverTrigger aria-label="Sample data. What is this?" className={cn("-my-2.25 inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-chip text-muted-foreground outline-offset-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring", pill && "rounded-full", className)}>
        <span className={cn("inline-flex h-6.5 items-center gap-1.5 rounded-chip border px-2.5 text-[13px]/4.5 font-semibold whitespace-nowrap", edge, pill && "rounded-full")}><Icon icon={SampleIcon} size={14} strokeWidth={2.4} />Sample data</span>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={2} className="w-70 max-w-[calc(100vw-2rem)]"><PopoverTitle>{title}</PopoverTitle><div className="text-pretty text-muted-foreground">{children}</div></PopoverContent>
    </Popover>
  )
}

type SampleCardProps = Omit<React.ComponentProps<typeof Card>, "title"> & { title: string; /** What the mark says when it is pressed. */ reason?: React.ReactNode }

/** A card whose content is sample data, with a dashed edge and the mark beside its title. */
function SampleCard({ title, reason, className, children, ...props }: SampleCardProps) {
  const id = React.useId()
  return <Card aria-labelledby={id} {...props} data-sample="" className={cn(edge, className)}><div className="flex min-h-6.5 flex-wrap items-center justify-between gap-x-3 gap-y-2"><CardTitle id={id} className="min-w-0">{title}</CardTitle><SampleData>{reason}</SampleData></div>{children}</Card>
}

/** One line on top of a page where everything is sample data. Then the cards under it need no marks. */
function SampleNote({ children = "The people and numbers on this page are made up.", className, ...props }: React.ComponentProps<"div">) {
  return <div role="note" {...props} data-sample="" className={cn("flex w-full min-w-0 items-center gap-2.5 rounded-inset border px-4 py-3 text-[15px]/5.5 text-muted-foreground", edge, className)}><Icon icon={SampleIcon} size={18} strokeWidth={2.2} /><p className="min-w-0 text-pretty"><b className="font-semibold text-foreground">Sample data.</b> {children}</p></div>
}

export { SampleCard, SampleData, SampleNote, type SampleCardProps, type SampleDataProps }
