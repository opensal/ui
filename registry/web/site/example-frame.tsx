"use client"

import * as React from "react"

import { SmartphoneIcon } from "../../shared/app-icons"
import type { IconShape } from "../../shared/icons"
import { BrowserIcon, SlateIcon } from "../../shared/main-icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

type FrameWidth = "computer" | "tablet" | "phone"
const WIDTHS: { id: FrameWidth; name: string; icon: IconShape; width: number }[] = [{ id: "computer", name: "Computer width", icon: BrowserIcon, width: 0 }, { id: "tablet", name: "Tablet width", icon: SlateIcon, width: 820 }, { id: "phone", name: "Phone width", icon: SmartphoneIcon, width: 390 }]

type ExampleFrameProps = {
  title?: string
  /** Makes the title a main heading with this id, so a list of what is on the page can point at it. */
  titleId?: string
  /** The working example. */
  children: React.ReactNode
  /** Gives the address of a page with only the example on it. With it, a tablet or phone width is a real window of that size. */
  page?: (width: FrameWidth) => string
  /** Leaves out the three widths, for something that is always small. */
  fixed?: boolean
  /** Hides the title and the bar it is in, when the page has already named the example. */
  bare?: boolean
  /** More buttons beside the widths, such as light and dark. */
  tools?: React.ReactNode
  /** Under the example: usually its code. */
  footer?: React.ReactNode
  /** The color behind the example. */
  tone?: "plain" | "blue" | "violet" | "green" | "amber" | "teal" | "rose"
  className?: string
  /** On the box around the example. */
  stageClassName?: string
}
const TONES = { plain: "bg-background", blue: "bg-blue-surface", violet: "bg-violet-surface", green: "bg-green-surface", amber: "bg-amber-surface", teal: "bg-teal-surface", rose: "bg-rose-surface" }
/** A working example inside a page, at the width of a computer, a tablet or a phone. */
function ExampleFrame({ title = "Live example", titleId, children, page, fixed, bare, tools, footer, tone = "plain", className, stageClassName }: ExampleFrameProps) {
  const [width, setWidth] = React.useState<FrameWidth>("computer"), now = WIDTHS.find((w) => w.id === width)!, Title = titleId ? "h2" : "h3"
  return (
    <section aria-label={title} className={cn("min-w-0 overflow-hidden rounded-[26px] border border-border bg-card text-sm", className)}>
      {!bare && <div className="flex min-h-15 items-center justify-between gap-3 py-2 pr-3 pl-5">
        <Title id={titleId} className="scroll-mt-24 text-[17px]/6 font-semibold">{title}</Title>
        <div className="flex items-center gap-1.5">
          {!fixed && <div role="group" aria-label="Width" className="flex rounded-full bg-muted p-0.75 max-md:hidden">{WIDTHS.map((w) => <button key={w.id} type="button" aria-label={w.name} aria-pressed={w.id === width} onClick={() => setWidth(w.id)} className="relative flex h-8 w-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-segment aria-pressed:text-foreground pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:inset-x-0"><Icon icon={w.icon} /></button>)}</div>}
          {tools}
        </div>
      </div>}
      <div className={cn("mx-2 overflow-x-auto rounded-card", TONES[tone], bare && "mt-2", !footer && "mb-2")}>
        {now.width === 0 ? <div className={cn("flex min-h-56 items-center justify-center p-5 md:p-8", stageClassName)}>{children}</div>
          : page ? <div className="p-4"><iframe title={`${title}, ${now.name.toLowerCase()}`} src={page(width)} style={{ width: now.width }} className="mx-auto block h-170 rounded-card border border-border bg-background" /></div>
          : <div className="p-4"><div style={{ width: now.width }} className="mx-auto min-h-56 border-x border-border-strong bg-card p-4">{children}</div></div>}
      </div>
      {footer}
    </section>
  )
}

export { ExampleFrame, type ExampleFrameProps, type FrameWidth }
