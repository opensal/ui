"use client"

import * as React from "react"

import { ChevronDownIcon, CloseIcon, MenuIcon, type IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"

const TONES = { plain: "text-muted-foreground", blue: "bg-blue-surface text-blue-foreground", violet: "bg-violet-surface text-violet-foreground", green: "bg-green-surface text-green-foreground", amber: "bg-amber-surface text-amber-foreground", teal: "bg-teal-surface text-teal-foreground", rose: "bg-rose-surface text-rose-foreground" }
type SiteMenuLink = { label: string; detail: string; href: string; icon: IconShape; tone?: keyof typeof TONES }
type SiteBarItem = { label: string; href: string; /** Opens a wide panel instead of going there. */ links?: SiteMenuLink[]; /** Beside the links, or under them on `wide`. */ extra?: React.ReactNode; /** The panel's width, in pixels. */ width?: number }
type SiteBarProps = {
  /** The logo and name. */
  brand: React.ReactNode
  home?: string
  items: SiteBarItem[]
  /** On the right at every size: at most two small buttons. */
  tools?: React.ReactNode
  /** On the right where there is room, and at the end of the menu on a phone. */
  actions?: React.ReactNode
  /** Above the links in the phone's menu, such as search. */
  phoneTop?: React.ReactNode
  className?: string
}
const ring = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
/** The bar at the top of a site. It starts wide and settles into a pill when somebody scrolls. */
function SiteBar({ brand, home = "/", items, tools, actions, phoneTop, className }: SiteBarProps) {
  const [low, setLow] = React.useState(false), [open, setOpen] = React.useState<number | null>(null), [seen, setSeen] = React.useState(0), [phone, setPhone] = React.useState(false), [box, setBox] = React.useState({ left: 0, width: 0, height: 0, from: 0 }), [way, setWay] = React.useState(0)
  const bar = React.useRef<HTMLElement>(null), names = React.useRef<(HTMLButtonElement | null)[]>([]), panels = React.useRef<(HTMLDivElement | null)[]>([]), leaving = React.useRef<ReturnType<typeof setTimeout>>(undefined), byPointer = React.useRef(false), id = React.useId()
  React.useEffect(() => { const look = () => setLow(window.scrollY > 40); look(); window.addEventListener("scroll", look, { passive: true }); return () => window.removeEventListener("scroll", look) }, [])
  const show = (i: number) => {
    clearTimeout(leaving.current); if (i === open) return
    const b = names.current[i]!.getBoundingClientRect(), h = bar.current!.getBoundingClientRect(), panel = panels.current[i]!, width = Math.min(items[i].width ?? 700, h.width), mid = b.left + b.width / 2 - h.left, left = Math.min(Math.max(0, mid - width / 2), h.width - width)
    panel.style.width = `${width}px`; setBox({ left, width, height: panel.offsetHeight + 2, from: mid - left }); setWay(open === null ? 0 : i > open ? 1 : -1); setSeen(i); setOpen(i)
  }
  const hide = (back?: boolean) => { if (open === null) return; if (back) names.current[open]?.focus(); setOpen(null) }
  React.useEffect(() => {
    if (open === null && !phone) return
    const out = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) { setOpen(null); setPhone(false) } }
    document.addEventListener("pointerdown", out); return () => document.removeEventListener("pointerdown", out)
  }, [open, phone])
  const done = (e: React.MouseEvent) => { if ((e.target as Element).closest("a")) { setOpen(null); setPhone(false) } }
  const row = (l: SiteMenuLink) => <a key={l.label} href={l.href} className={cn("group/row flex gap-3.5 rounded-card p-3 transition-colors hover:bg-accent focus-visible:bg-accent motion-reduce:transition-none", ring)}><span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full transition-transform duration-500 group-hover/row:scale-108 group-hover/row:-rotate-5 motion-reduce:transform-none", TONES[l.tone ?? "plain"])}><Icon icon={l.icon} size={22} /></span><span><span className="block text-[17px]/6 font-semibold">{l.label}</span><span className="block text-[15px]/5.5 text-pretty text-muted-foreground">{l.detail}</span></span></a>
  return (
    <header ref={bar} onKeyDown={(e) => { if (e.key === "Escape") { if (phone) setPhone(false); hide(true) } }} onPointerLeave={(e) => { if (e.pointerType === "mouse") leaving.current = setTimeout(() => setOpen(null), 260) }} onPointerEnter={() => clearTimeout(leaving.current)} onBlur={(e) => { if (e.relatedTarget && !bar.current?.contains(e.relatedTarget)) setOpen(null) }}
      className={cn("fixed top-4 left-1/2 z-40 w-[min(1184px,calc(100%-24px))] -translate-x-1/2 text-base/6 transition-[width,top] duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", low && "top-3 w-[min(980px,calc(100%-24px))]", className)}>
      <div className={cn("rounded-[30px] border border-transparent transition-colors duration-400 motion-reduce:transition-none", (low || phone || open !== null) && "border-border bg-card")}>
        <div className="flex h-14.5 items-center justify-between gap-3 pr-1.75 pl-4">
          <a href={home} className={cn("flex min-h-11 shrink-0 items-center gap-2.5 rounded-full text-[19px]/6 font-semibold tracking-[-0.3px]", ring)}>{brand}</a>
          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">{items.map((it, i) => it.links ? (
            <button key={it.label} ref={(e) => { names.current[i] = e }} type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} onPointerEnter={(e) => { if (e.pointerType === "mouse" && open !== i) { byPointer.current = true; show(i) } }} onClick={() => { if (open === i && !byPointer.current) hide(); else show(i); byPointer.current = false }} onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); show(i); setTimeout(() => panels.current[i]?.querySelector("a")?.focus(), 60) } }} className={cn("group/top flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.25 font-medium hover:bg-muted aria-expanded:bg-accent aria-expanded:text-accent-foreground", ring)}>{it.label}<Icon icon={ChevronDownIcon} size={15} className="transition-transform duration-400 group-aria-expanded/top:rotate-180 motion-reduce:transition-none" /></button>
          ) : <a key={it.label} href={it.href} className={cn("flex h-11 items-center rounded-full px-3.25 font-medium hover:bg-muted", ring)}>{it.label}</a>)}</nav>
          <div className="flex shrink-0 items-center gap-1">{tools}<div className="hidden items-center gap-1 lg:flex">{actions}</div><Button size="icon" variant="ghost" aria-label={phone ? "Close the menu" : "Menu"} aria-expanded={phone} aria-controls={`${id}-phone`} onClick={() => setPhone(!phone)} className="size-11 lg:hidden"><Icon icon={phone ? CloseIcon : MenuIcon} size={21} /></Button></div>
        </div>
        <div id={`${id}-phone`} inert={!phone} onClick={done} className={cn("grid transition-[grid-template-rows] duration-600 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none lg:hidden", phone ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}><div className={cn("overflow-hidden transition-[visibility] duration-600 motion-reduce:transition-none", !phone && "invisible")}><nav aria-label="Menu" className="max-h-[calc(100dvh-6rem)] overflow-y-auto px-3 pt-1 pb-3.5">
          {phoneTop}
          {items.map((it) => it.links ? <div key={it.label}><h2 className="px-3 pt-4 pb-1 text-[15px]/5 font-semibold text-muted-foreground">{it.label}</h2>{it.links.map((l) => <a key={l.label} href={l.href} className={cn("flex min-h-12 items-center gap-3.25 rounded-full px-3 text-lg/6 font-semibold hover:bg-muted", ring)}><Icon icon={l.icon} size={21} />{l.label}</a>)}</div> : <a key={it.label} href={it.href} className={cn("mt-1 flex min-h-12 items-center rounded-full px-3 text-lg/6 font-semibold hover:bg-muted", ring)}>{it.label}</a>)}
          {actions && <div className="mt-4 flex flex-wrap gap-2.5 px-1 [&>*]:flex-1">{actions}</div>}
        </nav></div></div>
      </div>
      <div inert={open === null} onClick={done} style={{ left: box.left, width: box.width, height: box.height, transformOrigin: `${box.from}px 0` }} className={cn("absolute top-17.5 hidden overflow-hidden rounded-[32px] border border-border-strong bg-card transition-[opacity,transform,visibility] duration-300 motion-reduce:transition-none lg:block", open === null ? "invisible scale-92 opacity-0" : "opacity-100", way !== 0 && open !== null && "transition-[opacity,transform,left,width,height] duration-500 ease-[cubic-bezier(.16,1,.3,1)]")}>
        {items.map((it, i) => it.links ? <div key={it.label} id={`${id}-${i}`} ref={(e) => { panels.current[i] = e }} aria-hidden={seen !== i} inert={seen !== i} className={cn("absolute top-0 left-0 p-3.5 transition-[opacity,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none", seen !== i && "invisible opacity-0", seen !== i && way !== 0 && (i < seen ? "-translate-x-15" : "translate-x-15"))}><div className="grid grid-cols-2 gap-x-2 gap-y-0.5">{it.links.map(row)}</div>{it.extra && <div className="pt-2.5">{it.extra}</div>}</div> : null)}
      </div>
    </header>
  )
}

export { SiteBar, type SiteBarItem, type SiteBarProps, type SiteMenuLink }
