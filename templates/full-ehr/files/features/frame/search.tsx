"use client"

import * as React from "react"

import type { Found } from "@/data/types"
import { ChevronRightIcon, SearchIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { PersonFace } from "../parts/people"
import { SidePanel } from "../parts/side-panel"
import { findPeople } from "./actions"
import { PLACES } from "./places"

const ROW = "flex w-full items-center gap-3 rounded-[18px] px-2 text-foreground no-underline outline-ring hover:bg-background focus-visible:outline-2"
// Add your own actions here. Each one is a page to open.
const DO = [{ label: "Team", href: "/team" }, { label: "Invite someone", href: "/team/invite" }, { label: "Book a visit", href: "/calendar" }, { label: "Add a patient", href: "/patients?add" }]

/** Finds a person, a page or something to do. */
export function Search({ onClose }: { onClose: () => void }) {
  const [words, setWords] = React.useState(""), [people, setPeople] = React.useState<Found[] | null>(null), [failed, setFailed] = React.useState(false)
  React.useEffect(() => {
    let current = true
    const wait = setTimeout(() => findPeople(words).then((p) => { if (current) { setPeople(p); setFailed(false) } }, () => { if (current) setFailed(true) }), words ? 200 : 0)
    return () => { current = false; clearTimeout(wait) }
  }, [words])
  const has = words.trim().toLowerCase(), pages = [...DO.map((d) => ({ ...d, kind: "Action" })), ...PLACES.map((p) => ({ label: p.label, href: p.href, kind: "Page" }))].filter((p) => p.label.toLowerCase().includes(has)).slice(0, 6)
  return (
    <SidePanel open onClose={onClose} title="Search everything" detail="Press ⌘K or Ctrl K from anywhere" footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <label className="relative block"><span className="sr-only">A patient, a page or something to do</span><Icon icon={SearchIcon} size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground" /><Input autoFocus autoComplete="off" value={words} maxLength={100} onChange={(e) => setWords(e.target.value)} placeholder="A patient, a page or something to do" className="h-11.5 pl-11" /></label>
      <section aria-label="Patients"><h3 className="font-semibold">Patients</h3><div aria-live="polite">{failed ? <p className="py-3 text-destructive">The search didn’t work. Try again.</p> : !people ? <p className="py-3 text-muted-foreground">Looking</p> : people.length ? people.map((p) => <a key={p.id} href={`/patients/${p.id}`} onClick={onClose} className={`${ROW} min-h-14.5`}><PersonFace person={p} size={38} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{p.name}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground tabular-nums">{p.born}, {p.age} years, {p.record}</span></span><Icon icon={ChevronRightIcon} size={18} className="text-muted-foreground" /></a>) : <p className="py-3 text-muted-foreground">No patient matches.</p>}</div></section>
      <section aria-label="Pages and actions"><h3 className="font-semibold">Pages and actions</h3>{pages.length ? pages.map((p) => <a key={p.kind + p.label} href={p.href} onClick={onClose} className={`${ROW} min-h-12.5`}><span className="min-w-0 flex-1 truncate">{p.label}</span><span className="text-[13px]/4.5 text-muted-foreground">{p.kind}</span></a>) : <p className="py-3 text-muted-foreground">No page or action matches.</p>}</section>
    </SidePanel>
  )
}
