import * as React from "react"

import { SmartphoneIcon } from "../../shared/app-icons"
import { BrowserIcon } from "../../shared/main-icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

const TONES = { plain: "border border-border bg-background", blue: "bg-blue-surface", violet: "bg-violet-surface", green: "bg-green-surface", amber: "bg-amber-surface", teal: "bg-teal-surface", rose: "bg-rose-surface" }
type LibraryTileProps = {
  title: string
  href: string
  /** A picture of it. It is only decoration: the title says what it is. */
  children: React.ReactNode
  tone?: keyof typeof TONES
  /** Where it works. */
  web?: boolean
  phone?: boolean
  isNew?: boolean
  /** The name inside the card, under the picture, instead of below it. */
  framed?: boolean
  /** The size of its title in the outline of the page. */
  heading?: "h2" | "h3" | "h4"
  className?: string
}
/** Something in a library: a picture, its name, and where it works. */
function LibraryTile({ title, href, children, tone = "plain", web, phone, isNew, framed, heading: Title = "h3", className }: LibraryTileProps) {
  return (
    <div className={cn("group/tile relative min-w-0", framed && "overflow-hidden rounded-3xl border border-border bg-card", className)}>
      <div aria-hidden="true" className={cn("relative h-48 overflow-hidden", TONES[tone], framed ? "h-62 border-0" : "rounded-[22px]")}>{children}</div>
      <div className={cn("flex items-center justify-between gap-2 pt-3 text-[17px]/6", framed && "px-5 py-3.75")}>
        <Title className="flex min-w-0 items-center gap-2 font-semibold"><a href={href} className="outline-none after:absolute after:inset-0 after:rounded-3xl hover:underline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring">{title}</a>{isNew && <span className="rounded-full bg-accent px-2.5 py-0.75 text-[13px]/4.5 text-accent-foreground">New</span>}</Title>
        <span className="flex shrink-0 gap-1.5 text-muted-foreground">{web && <Icon icon={BrowserIcon} label="Web" />}{phone && <Icon icon={SmartphoneIcon} label="React Native" />}</span>
      </div>
    </div>
  )
}

export { LibraryTile, type LibraryTileProps }
