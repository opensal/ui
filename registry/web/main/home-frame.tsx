"use client"

import * as React from "react"

import type { IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { SidebarProvider, SidebarToggle } from "../ui/navigation"
import { BOTTOM, RING } from "./parts"

type HomeFrameProps = {
  /** A Sidebar. Leave it out when your app already has one around the screen. */
  sidebar?: React.ReactNode
  /** Above the title, such as "Monday 28 December". */
  date?: string
  title: string
  detail?: string
  actions?: React.ReactNode
  /** The app's main places, at the bottom of a phone. Use PhoneTabs. */
  tabs?: React.ReactNode
  className?: string
}
/** The page around a dashboard on a large screen. */
function HomePage({ sidebar, date, title, detail, actions, tight, className, children }: Omit<HomeFrameProps, "tabs"> & { tight?: boolean; children: React.ReactNode }) {
  const main = (
    <main className={cn("@container flex min-h-svh min-w-0 flex-1 flex-col bg-background px-5 pb-7 text-sm text-foreground @min-[900px]/main:px-8", sidebar || date ? "pt-3.5" : "pt-6", tight ? "gap-4" : "gap-4.5", className)}>
      {(sidebar || date) && <div data-slot="page-way" className="-mb-2.5 -ml-2.5 flex min-h-10 items-center">{sidebar && <SidebarToggle />}<span className={cn("text-muted-foreground", sidebar ? "pl-1" : "pl-2.5")}>{date}</span></div>}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3"><div><h1 className="text-3xl/9 font-semibold tracking-[-0.7px]">{title}</h1>{detail && <p className="text-base/6 text-muted-foreground">{detail}</p>}</div>{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}</header>
      {children}
    </main>
  )
  return sidebar ? <SidebarProvider foldBelow={1280}><div className="flex min-h-svh items-stretch">{sidebar}{main}</div></SidebarProvider> : main
}
function HomePhone({ tabs, className, children }: { tabs?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return <div className="flex min-h-svh flex-col bg-background text-base/5.5 text-foreground [--top:var(--inset-top,env(safe-area-inset-top,0px))]"><main className={cn("flex flex-1 flex-col gap-3 px-4 pt-[calc(var(--top)+9px)] pb-2", className)}>{children}</main>{tabs}</div>
}
/** The app's main places, floating at the bottom of a phone. */
function PhoneTabs({ items, "aria-label": label = "Main" }: { items: { label: string; icon: IconShape; href: string; current?: boolean }[]; "aria-label"?: string }) {
  return <div className={cn("sticky bottom-0 z-10 bg-background px-3.5 pt-2 pb-[max(12px,calc(var(--bottom)+4px))]", BOTTOM)}><nav aria-label={label} className="flex gap-0.5 rounded-full border border-border bg-card p-1.5 shadow-floating">{items.map((t) => <a key={t.label} href={t.href} aria-current={t.current ? "page" : undefined} className={cn("flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[13px]/4.5 font-medium text-muted-foreground no-underline", RING, t.current && "bg-accent font-semibold text-accent-foreground")}><Icon icon={t.icon} size={24} />{t.label}</a>)}</nav></div>
}
/** A small square that says what a color means. */
const Key = ({ className, children }: { className: string; children: string }) => <span className="flex items-center gap-1.5 whitespace-nowrap"><span aria-hidden="true" className={cn("size-3 rounded-[4px]", className)} />{children}</span>

export { HomePage, HomePhone, Key, PhoneTabs, type HomeFrameProps }
