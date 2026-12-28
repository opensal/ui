import type * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import type { IconShape } from "@/components/opensal/shared/icons"
import { HUES, HueIcon, type Hue } from "@/components/opensal/main/parts"
import { Card } from "@/components/opensal/ui/card"
import { Icon } from "@/components/opensal/ui/icon"

/** The room around every page. */
export const Page = ({ className, ...props }: React.ComponentProps<"main">) => <main {...props} className={cn("@container/page flex min-w-0 flex-1 flex-col gap-3.5 px-4 pt-[max(20px,env(safe-area-inset-top))] pb-5 text-[15px]/5.25 text-foreground sm:gap-4.5 sm:px-6 sm:pt-6 sm:pb-7 sm:text-sm lg:px-8 lg:pt-6.5 lg:pb-8", className)} />

export function PageHead({ title, mark, detail, actions, before }: { title: string; /** How it is now, beside the title. */ mark?: React.ReactNode; detail?: React.ReactNode; actions?: React.ReactNode; before?: React.ReactNode }) {
  return <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3"><div className="flex min-w-0 flex-[1_1_11.5rem] items-start gap-2">{before}<div className="min-w-0"><div className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><h1 className="text-[26px]/8 font-semibold tracking-[-0.6px] sm:text-3xl/9 sm:tracking-[-0.7px]">{title}</h1>{mark}</div>{detail && <p className="pt-0.75 pb-1.5 text-muted-foreground sm:text-base/6">{detail}</p>}</div></div>{actions && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{actions}</div>}</header>
}

/** A white card with a title, and something on the right. */
export function Section({ title, detail, action, className, children }: { title: string; detail?: string; action?: React.ReactNode; className?: string; children?: React.ReactNode }) {
  return <Card aria-label={title} className={cn("gap-0 rounded-[24px] px-5 pt-4.5 pb-3.5 text-[15px]/5.25 sm:text-sm", className)}><div className="flex min-h-11 flex-wrap items-center justify-between gap-2.5 pb-2.5"><div className="min-w-37.5 flex-1"><h2 className="text-lg/6 font-semibold">{title}</h2>{detail && <p className="text-[13px]/4.5 text-muted-foreground">{detail}</p>}</div>{action}</div>{children}</Card>
}

/** One line of a list: a round picture or icon, two lines of words, and an action. */
export function Line({ start, icon, hue = "blue", title, detail, children, className }: { start?: React.ReactNode; icon?: IconShape; hue?: Hue; title: string; detail: string; children?: React.ReactNode; className?: string }) {
  return <div className={cn("flex min-h-15.25 items-center gap-3 border-t border-border py-1", className)}>{icon ? <HueIcon icon={icon} hue={hue} size={38} iconSize={18} /> : start}<span className="min-w-0 flex-1"><b className="block truncate font-semibold">{title}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{detail}</span></span>{children}</div>
}
export const Facts = ({ items, className }: { items: { label: string; value: React.ReactNode }[]; className?: string }) => <dl className={className}>{items.map((f) => <div key={f.label} className="flex min-h-11.5 items-center justify-between gap-4 border-t border-border py-1.75"><dt className="text-muted-foreground">{f.label}</dt><dd className="text-right font-semibold">{f.value}</dd></div>)}</dl>

/** A tinted tile with one number. It is a link when there is something to open. */
export function Tile({ icon, hue, label, value, unit, href }: { icon: IconShape; hue: Hue; label: string; value: string; unit?: string; href?: string }) {
  const look = cn("block rounded-[22px] px-4.5 py-3.5 text-foreground no-underline outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring", HUES[hue].surface)
  const body = <><span className={cn("flex items-center gap-2 font-semibold", HUES[hue].text)}><Icon icon={icon} size={19} /><span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{label}</span></span><span className="mt-1 block"><span className="text-[34px]/9.5 font-bold tracking-[-1px] tabular-nums">{value}</span>{unit && <span className="text-[13px]/4.5"> {unit}</span>}</span></>
  return href ? <a href={href} className={look}>{body}</a> : <div className={look}>{body}</div>
}
export const Tiles = ({ children }: { children: React.ReactNode }) => <div className="grid grid-cols-2 gap-2.5 @4xl/page:grid-cols-4 @4xl/page:gap-3.5">{children}</div>
export const textLink = "rounded-full font-semibold text-accent-foreground no-underline outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:-my-2.5 pointer-coarse:py-2.5"
