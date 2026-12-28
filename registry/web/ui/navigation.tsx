"use client"

import * as React from "react"

import { ChevronDownIcon, SearchIcon, SidebarLeftIcon, type IconShape } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"
import { Tooltip } from "./tooltip"

type SidebarState = { small: boolean; setSmall: (small: boolean) => void; id: string }
const State = React.createContext<SidebarState | null>(null)
/** Where a link sits: in a folded sidebar it is an icon, with its name in a tooltip. */
const Place = React.createContext<{ small: boolean; nested?: boolean }>({ small: false })

const ring = "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
const rowBase = cn("relative flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-control px-3 text-left text-sm font-medium whitespace-nowrap text-status-draft no-underline hover:bg-muted hover:text-foreground pointer-coarse:min-h-11", ring)
const rowCurrent = "bg-accent font-semibold text-accent-foreground hover:bg-accent hover:text-accent-foreground"
const rowSmall = "w-10 justify-center gap-0 px-0"

/** Names an icon when the sidebar is folded. */
function Named({ name, small, children }: { name: string | undefined; small: boolean; children: React.ReactElement }) {
  return small && name ? <Tooltip content={name} side="right">{children}</Tooltip> : children
}
/** Something is waiting, for when there is no room for the number. */
const Dot = ({ critical }: { critical?: boolean }) => <span aria-hidden="true" className={cn("absolute top-1.5 right-1.5 box-content size-2 rounded-full border-2 border-card bg-primary", critical && "bg-status-critical-surface")} />

type NavLinkProps = React.ComponentProps<"a"> & {
  icon?: IconShape
  /** How many need attention. Say what they are in `countLabel`. */
  count?: number
  countLabel?: string
  /** How many are critical. It shows the critical shape, and wins over `count`. */
  critical?: number
  /** A short fact on the right, such as a visit time. */
  detail?: string
  current?: boolean
}

function NavLink({ icon, count, countLabel = "waiting", critical, detail, current, className, children, ...props }: NavLinkProps) {
  const { small, nested } = React.useContext(Place), pill = usePill()
  return (
    <Named small={small} name={typeof children === "string" ? children : undefined}>
      <a {...props} aria-current={current ? "page" : undefined} className={cn(rowBase, pill && "rounded-full", nested && "min-h-9", current && rowCurrent, small && rowSmall, className)}>
        {icon && <Icon icon={icon} size={20} />}
        <span className={cn("min-w-0 flex-1 truncate", small && "sr-only")}>{children}</span>
        {detail && !small && <span className={cn("text-[13px] font-normal text-muted-foreground tabular-nums", current && "text-accent-foreground")}>{detail}</span>}
        {critical ? <span className="flex items-center gap-1.25 text-[13px]/4.5 font-semibold text-destructive tabular-nums">{!small && <><svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" className="fill-status-critical-surface"><path d="M8 1.500L14.500 8L8 14.500L1.500 8Z" /></svg>{critical}</>}<span className="sr-only"> {small && critical} critical</span></span>
          : !!count && (small ? <span className="sr-only"> {count} {countLabel}</span> : <span className="min-w-5 rounded-full bg-muted px-1.5 py-px text-center text-[13px]/4.5 font-semibold text-status-draft tabular-nums">{count}<span className="sr-only"> {countLabel}</span></span>)}
        {small && (!!critical || !!count) && <Dot critical={!!critical} />}
      </a>
    </Named>
  )
}

/** A row that opens a list under it, such as the patients of today. Folded, it opens the sidebar again. */
function NavGroup({ icon, label, defaultOpen = true, current, children }: { icon: IconShape; label: string; defaultOpen?: boolean; /** The current page is in this list. It marks the icon when the sidebar is folded. */ current?: boolean; children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(defaultOpen), id = React.useId(), { small } = React.useContext(Place), state = React.useContext(State), pill = usePill()
  return (
    <div className="flex flex-col">
      <Named small={small} name={label}>
        <button type="button" aria-expanded={open && !small} aria-controls={open && !small ? id : undefined} onClick={() => { if (small) { state?.setSmall(false); setOpen(true) } else setOpen(!open) }} className={cn(rowBase, pill && "rounded-full", small && rowSmall, small && current && rowCurrent)}>
          <Icon icon={icon} size={20} />
          <span className={cn("min-w-0 flex-1 truncate", small && "sr-only")}>{label}</span>
          {!small && <Icon icon={ChevronDownIcon} size={16} className={cn("transition-transform motion-reduce:transition-none", open && "rotate-180")} />}
        </button>
      </Named>
      {open && !small && <div id={id} role="group" aria-label={label} className="mt-0.5 mb-1 ml-5.25 flex flex-col gap-0.5 border-l border-border pl-2.25"><Place.Provider value={{ small: false, nested: true }}>{children}</Place.Provider></div>}
    </div>
  )
}

/** The bar across the top: a logo, a few links, and actions on the right. */
function NavBar({ logo, actions, className, children, "aria-label": label = "Main" }: { logo?: React.ReactNode; actions?: React.ReactNode; className?: string; children?: React.ReactNode; "aria-label"?: string }) {
  return (
    <div className={cn("flex h-14 items-center gap-1 rounded-xl border border-border bg-popover pr-2 pl-3.5 text-sm", usePill() && "rounded-full pl-5", className)}>
      {logo}
      <nav aria-label={label} className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto pl-2 [scrollbar-width:none] *:w-auto *:shrink-0 *:px-3.5">{children}</nav>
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

interface SidebarProviderProps {
  children?: React.ReactNode
  defaultCollapsed?: boolean
  /** Set this with `onCollapsedChange` to remember the choice for each person. */
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** Fold by itself when the window is narrower than this, in pixels, and open again when it isn't. */
  foldBelow?: number
}

/** Goes around the sidebar and the page, so a button anywhere can fold it. The [ key does too, unless someone is typing. */
function SidebarProvider({ children, defaultCollapsed = false, collapsed, onCollapsedChange, foldBelow }: SidebarProviderProps) {
  const [own, setOwn] = React.useState(defaultCollapsed), small = collapsed ?? own, id = React.useId(), latest = React.useRef<(s: boolean) => void>(() => {})
  const setSmall = (next: boolean) => { setOwn(next); onCollapsedChange?.(next) }
  React.useEffect(() => { latest.current = setSmall })
  React.useEffect(() => {
    if (!foldBelow) return
    const narrow = window.matchMedia(`(max-width: ${foldBelow - 1}px)`), follow = () => latest.current(narrow.matches)
    if (narrow.matches) follow()
    narrow.addEventListener("change", follow)
    return () => narrow.removeEventListener("change", follow)
  }, [foldBelow])
  React.useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement | null
      if (e.key !== "[" || e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || at?.isContentEditable || at?.closest?.("input, textarea, select, [role=dialog], [role=menu], [role=listbox]")) return
      latest.current(!small)
    }
    document.addEventListener("keydown", press)
    return () => document.removeEventListener("keydown", press)
  }, [small])
  return <State.Provider value={{ small, setSmall, id }}>{children}</State.Provider>
}

/** The button that folds the sidebar. Put it at the start of the page's top row. */
function SidebarToggle(props: Omit<React.ComponentProps<typeof Button>, "children">) {
  const state = React.useContext(State)
  if (!state) throw new Error("Put SidebarToggle inside a SidebarProvider.")
  return <Button variant="ghost" size="icon" {...props} aria-expanded={!state.small} aria-controls={state.id} aria-label={state.small ? "Open the sidebar" : "Fold the sidebar"} onClick={() => state.setSmall(!state.small)}><Icon icon={SidebarLeftIcon} size={20} /></Button>
}

/** The navigation of a large screen. On a phone, use a tab bar. */
function Sidebar({ className, children, "aria-label": label = "Sidebar" }: { className?: string; children?: React.ReactNode; "aria-label"?: string }) {
  const state = React.useContext(State), small = !!state?.small
  return (
    <Place.Provider value={{ small }}>
      <aside id={state?.id} aria-label={label} data-folded={small || undefined} className={cn("flex h-full shrink-0 flex-col gap-0.5 border-r border-border bg-card p-3 text-sm transition-[width] motion-reduce:transition-none", small ? "w-[65px]" : "w-64 overflow-y-auto", className)}>{children}</aside>
    </Place.Provider>
  )
}

/** The links. Name it when a page has more than one. */
function SidebarNav({ className, "aria-label": label = "Main", ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label={label} className={cn("flex flex-col gap-0.5", className)} {...props} />
}

function SidebarLabel({ className, children }: { className?: string; children: React.ReactNode }) {
  const { small } = React.useContext(Place)
  return small ? <div className="mx-2 my-2.25 h-px bg-border"><span className="sr-only">{children}</span></div> : <div className={cn("px-3 pt-4 pb-1.5 text-[13px]/4.5 whitespace-nowrap text-muted-foreground", className)}>{children}</div>
}

/** Looks like a field and opens your search, such as a command palette. */
function SidebarSearch({ label = "Find a patient", keys, className, ...props }: Omit<React.ComponentProps<"button">, "children"> & { label?: string; /** The keys that open it too, such as "⌘K". */ keys?: string }) {
  const { small } = React.useContext(Place), pill = usePill()
  return (
    <Named small={small} name={label}>
      <button type="button" aria-label={label} {...props} className={cn("relative mt-1.5 mb-2.5 flex h-10 w-full cursor-pointer items-center gap-3 rounded-control border border-border-strong bg-card pr-2 pl-2.75 text-left text-sm whitespace-nowrap text-muted-foreground hover:border-input", ring, pill && "rounded-full", small && rowSmall, className)}>
        <Icon icon={SearchIcon} size={18} />
        {!small && <><span className="min-w-0 flex-1 truncate">{label}</span>{keys && <span aria-hidden="true" className={cn("rounded-check bg-muted px-1.75 text-xs/5", pill && "rounded-full")}>{keys}</span>}</>}
      </button>
    </Named>
  )
}

interface SidebarAccountProps extends Omit<React.ComponentProps<"button">, "children" | "name"> {
  /** A logo, a photo or an Avatar, 36 pixels wide. */
  mark: React.ReactNode
  name: string
  /** A second line, such as the address or the person's job. */
  detail?: string
  icon?: IconShape
}
/** A clinic at the top, or the signed-in person at the bottom. Use it as the button of a menu. */
function SidebarAccount({ mark, name, detail, icon, className, ...props }: SidebarAccountProps) {
  const { small } = React.useContext(Place), pill = usePill()
  return (
    <button type="button" aria-label={detail ? `${name}, ${detail}` : name} {...props} className={cn("flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-control bg-transparent py-1 pr-3 pl-1.5 text-left text-sm whitespace-nowrap text-foreground hover:bg-muted", ring, pill && "rounded-full", small && "min-h-10 w-10 justify-center gap-0 p-0", className)}>
      <span className="flex shrink-0" aria-hidden="true">{mark}</span>
      {!small && <><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{name}</b>{detail && <span className="block truncate text-[13px]/4.5 text-muted-foreground">{detail}</span>}</span>{icon && <Icon icon={icon} size={18} className="text-muted-foreground" />}</>}
    </button>
  )
}

/** Stays at the bottom: settings, then the person. */
function SidebarFooter({ className, children, account }: { className?: string; children?: React.ReactNode; account?: React.ReactNode }) {
  return <div className={cn("mt-auto flex flex-col gap-2", className)}>{children}{account && <div className="-mx-3 border-t border-border px-3 pt-2">{account}</div>}</div>
}

export { NavAction, NavBar, NavGroup, NavLink, Sidebar, SidebarAccount, SidebarFooter, SidebarLabel, SidebarNav, SidebarProvider, SidebarSearch, SidebarToggle }
