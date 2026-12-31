"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { cn } from "@/components/opensal/lib/utils"
import { HueIcon, Initials } from "@/components/opensal/main/parts"
import { MenuIcon, SearchIcon, SettingsIcon, SwitchIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { NavLink, Sidebar, SidebarAccount, SidebarFooter, SidebarLabel, SidebarNav, SidebarProvider, SidebarSearch } from "@/components/opensal/ui/navigation"
import { Logo } from "../parts/logo"
import { SidePanel } from "../parts/side-panel"
import { signOut } from "../sign-in/actions"
import type { Right } from "@/data/team"
import { IdleLock } from "../prove/idle-lock"
import { ProveHost } from "../prove/prove"
import { isAt, PHONE, PLACES } from "./places"
import { Search } from "./search"

export type Me = { name: string; initials: string; clinic: { name: string; place: string }; rights: Right[]; /** Minutes until the app locks. Null in the sample. */ lock: number | null }

/** Plain links inside move without loading the whole page again. */
function useFastLinks() {
  const router = useRouter()
  return (e: React.MouseEvent) => {
    const a = (e.target as Element).closest?.("a")
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.getAttribute("href")?.startsWith("#")) return
    e.preventDefault(); router.push(a.pathname + a.search)
  }
}

/** The menu and the room for the page. A sidebar on a computer, a rail of icons on a tablet, a bar at the bottom of a phone. */
export function AppFrame({ me, children }: { me: Me; children: React.ReactNode }) {
  const path = usePathname(), [more, setMore] = React.useState(false), [account, setAccount] = React.useState(false), [search, setSearch] = React.useState(false), go = useFastLinks()
  React.useEffect(() => { setMore(false); setAccount(false); setSearch(false) }, [path])
  React.useEffect(() => {
    const press = (e: KeyboardEvent) => { if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || (e.target as Element).closest?.("[role=dialog]")) return; e.preventDefault(); setSearch(true) }
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [])
  // The video room covers everything, so nothing behind it can be reached.
  const covered = path.startsWith("/telehealth/room/")
  const places = PLACES.filter((p) => !p.needs || p.needs.some((r) => me.rights.includes(r)))
  const main = places.filter((p) => p.href !== "/account"), groups = [...new Set(main.map((p) => p.group))], clinic = <SidebarAccount mark={<Logo />} name={me.clinic.name} detail={me.clinic.place} icon={SwitchIcon} onClick={() => setAccount(true)} />
  return (
    <div onClick={go} className="contents">
      <SidebarProvider foldBelow={1100}>
        <div className="flex min-h-svh items-stretch bg-background">
          <a href="#page" className="sr-only z-60 rounded-full bg-primary px-4.5 py-2.5 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Go to the page</a>
          <div inert={covered} className="sticky top-0 hidden h-svh sm:block">
            <Sidebar className="not-data-folded:w-66.5 data-folded:w-18 data-folded:px-3.75">
              {clinic}
              <SidebarSearch label="Search everything" keys="⌘K" aria-haspopup="dialog" onClick={() => setSearch(true)} className="mb-0" />
              <SidebarNav className="gap-px">{groups.map((g) => <React.Fragment key={g}><SidebarLabel className="pt-3 pb-1">{g}</SidebarLabel>{main.filter((p) => p.group === g).map((p) => <NavLink key={p.href} href={p.href} icon={p.icon} count={p.count} critical={p.critical} current={isAt(path, p.href)} className="min-h-9.5">{p.label}</NavLink>)}</React.Fragment>)}</SidebarNav>
              <SidebarFooter account={<SidebarAccount mark={<Initials size={36}>{me.initials}</Initials>} name={me.name} detail="Account and settings" icon={SettingsIcon} onClick={() => setAccount(true)} className={isAt(path, "/account") ? "bg-accent hover:bg-accent" : undefined} />} />
            </Sidebar>
          </div>
          <div id="page" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none max-sm:pb-20.5">{children}</div>
        </div>
      </SidebarProvider>
      <nav aria-label="Main" inert={covered} className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-card px-2 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] sm:hidden">
        {places.filter((p) => PHONE.includes(p.href)).sort((a, b) => PHONE.indexOf(a.href) - PHONE.indexOf(b.href)).map((p) => { const on = isAt(path, p.href); return <a key={p.href} href={p.href} aria-current={on ? "page" : undefined} className={cn(TAB, on && "font-semibold text-accent-foreground")}><span className={cn(SPOT, on && "bg-accent")}><Icon icon={p.icon} size={22} />{!!p.count && <i aria-hidden="true" className="absolute top-0.75 right-2.5 size-2 rounded-full bg-primary" />}</span>{p.short ?? p.label}{!!p.count && <span className="sr-only">, {p.count} waiting</span>}</a> })}
        <button type="button" aria-haspopup="dialog" aria-expanded={more} onClick={() => setMore(true)} className={cn(TAB, !PHONE.some((h) => isAt(path, h)) && "font-semibold text-accent-foreground")}><span className={cn(SPOT, !PHONE.some((h) => isAt(path, h)) && "bg-accent")}><Icon icon={MenuIcon} size={22} /></span>More</button>
      </nav>
      <SidePanel open={more} onClose={() => setMore(false)} title="More"><button type="button" onClick={() => { setMore(false); setSearch(true) }} className="flex h-11.5 w-full cursor-pointer items-center gap-3 rounded-full border border-border-strong bg-card px-4 text-left text-muted-foreground outline-ring focus-visible:outline-2"><Icon icon={SearchIcon} size={18} />Search everything</button><div className="-mx-2 flex flex-col">{places.filter((p) => !PHONE.includes(p.href)).map((p) => <a key={p.href} href={p.href} className="flex min-h-13 items-center gap-3.5 rounded-full px-3 text-base font-semibold text-foreground no-underline outline-ring hover:bg-muted focus-visible:outline-2"><HueIcon icon={p.icon} hue={p.hue} size={38} iconSize={19} /><span className="flex-1">{p.label}</span>{!!(p.critical ?? p.count) && <span className="rounded-full bg-muted px-2 text-[13px]/5 tabular-nums">{p.critical ? `${p.critical} critical` : p.count}</span>}</a>)}</div></SidePanel>
      {me.lock !== null && <><IdleLock after={me.lock} name={me.name} initials={me.initials} /><ProveHost /></>}
      {search && <Search onClose={() => setSearch(false)} />}
      <SidePanel open={account} onClose={() => setAccount(false)} title={me.name} detail={`${me.clinic.name}, ${me.clinic.place}`} footer={<form action={signOut} className="contents"><Button type="submit" variant="secondary">Sign out</Button></form>}><a href="/account" className="flex min-h-13 items-center gap-3 rounded-full border border-border px-4 font-semibold text-foreground no-underline hover:bg-background"><Icon icon={SettingsIcon} size={20} />Account and settings</a><p className="text-muted-foreground">To work at another clinic, sign out and choose it when you sign in again.</p></SidePanel>
    </div>
  )
}
const TAB = "flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-0.75 border-0 bg-transparent p-0 text-xs/4 font-medium text-muted-foreground no-underline outline-ring focus-visible:outline-2", SPOT = "relative flex h-7.5 w-13 items-center justify-center rounded-full"
