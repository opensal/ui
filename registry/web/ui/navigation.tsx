"use client"

import * as React from "react"

import { SidebarLeftIcon, type IconShape } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"
import { menuItem, pillItem } from "./menu-style"

type NavLinkProps = React.ComponentProps<"a"> & {
  icon?: IconShape
  /** How many need attention. Say what they are in `countLabel`. */
  count?: number
  countLabel?: string
  current?: boolean
}

const Collapsed = React.createContext(false)

function NavLink({ icon, count, countLabel = "waiting", current, className, children, ...props }: NavLinkProps) {
  const small = React.useContext(Collapsed), pill = usePill()
  return (
    <a {...props} aria-current={current ? "page" : undefined} className={cn(menuItem, "cursor-pointer no-underline aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground", pill && cn(pillItem, "min-h-11 gap-3 hover:bg-muted hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:hover:bg-accent aria-[current=page]:hover:text-accent-foreground", small && "mx-auto min-h-10 w-10 justify-center gap-0 px-0"), className)}>
      {icon && <Icon icon={icon} size={20} />}
      <span className={cn("flex-1", small && "sr-only")}>{children}</span>
      {!!count && !small && <span className={cn("text-[13px] tabular-nums", pill && "min-w-5 rounded-full bg-muted px-1.5 py-px text-center text-[13px]/4.5 font-semibold text-status-draft in-aria-[current=page]:bg-primary in-aria-[current=page]:text-primary-foreground")}>{count}<span className="sr-only"> {countLabel}</span></span>}
    </a>
  )
}

/** The bar across the top: a logo, a few links, and actions on the right. */
function NavBar({ logo, actions, className, children, "aria-label": label = "Main" }: { logo?: React.ReactNode; actions?: React.ReactNode; className?: string; children?: React.ReactNode; "aria-label"?: string }) {
  return (
    <div className={cn("flex h-14 items-center gap-1 rounded-xl border border-border bg-popover pr-2 pl-3.5 text-sm", usePill() && "rounded-full pl-5", className)}>
      {logo}
      <nav aria-label={label} className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto pl-2 [scrollbar-width:none] *:w-auto *:shrink-0">{children}</nav>
      {actions}
    </div>
  )
}

/** An icon button with a dot when something is new. */
function NavAction({ icon, label, unread, ...props }: Omit<React.ComponentProps<typeof Button>, "children"> & { icon: IconShape; label: string; unread?: number }) {
  return (
    <Button variant="ghost" size="icon" {...props} aria-label={unread ? `${label}, ${unread} new` : label} className="relative">
      <Icon icon={icon} size={20} />
      {!!unread && <span aria-hidden="true" className="absolute top-1.75 right-2 box-content size-2 rounded-full border-2 border-card bg-primary" />}
    </Button>
  )
}

function Sidebar({ title, className, children, defaultCollapsed = false, "aria-label": label = "Main" }: { title: string; className?: string; children?: React.ReactNode; defaultCollapsed?: boolean; "aria-label"?: string }) {
  const [small, setSmall] = React.useState(defaultCollapsed)
  return (
    <Collapsed.Provider value={small}>
      <aside className={cn("flex h-full flex-col gap-0.5 border-r border-border bg-card px-2.5 py-3 text-sm", small ? "w-15" : "w-58", className)}>
        <div className={cn("flex items-center pb-2", small ? "justify-center" : "justify-between pl-2.5")}>
          {!small && <b className="truncate font-semibold">{title}</b>}
          <Button variant="ghost" size="icon" aria-expanded={!small} aria-label={small ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setSmall(!small)}><Icon icon={SidebarLeftIcon} size={20} /></Button>
        </div>
        <nav aria-label={label} className="flex flex-col gap-0.5">{children}</nav>
      </aside>
    </Collapsed.Provider>
  )
}

function SidebarLabel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("px-2.5 pt-2.5 pb-1 text-[13px]/4.5 text-muted-foreground", React.useContext(Collapsed) && "sr-only", className)}>{children}</div>
}

export { NavAction, NavBar, NavLink, Sidebar, SidebarLabel }
