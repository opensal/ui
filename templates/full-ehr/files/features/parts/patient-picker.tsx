"use client"

import * as React from "react"

import type { Found } from "@/data/types"
import { findPeople } from "../frame/actions"
import { SearchBox } from "./form"
import { PersonFace } from "./people"
import { SidePanel } from "./side-panel"

/** Chooses who something is about, before the panel for it opens. */
export function PatientPicker({ title, detail = "Who is it for?", onPick, onClose }: { title: string; detail?: string; onPick: (id: string, person: Found) => void; onClose: () => void }) {
  const [words, setWords] = React.useState(""), [people, setPeople] = React.useState<Found[] | null>(null), [failed, setFailed] = React.useState(false)
  React.useEffect(() => { let on = true; const t = setTimeout(() => findPeople(words).then((p) => { if (on) { setPeople(p); setFailed(false) } }, () => { if (on) setFailed(true) }), words ? 200 : 0); return () => { on = false; clearTimeout(t) } }, [words])
  return <SidePanel open onClose={onClose} title={title} detail={detail}><SearchBox label="Name, birthday or record number" value={words} onChange={setWords} className="max-w-none" /><div aria-live="polite" className="flex flex-col gap-2.5">{failed ? <p className="text-destructive">The search didn’t work. Try again.</p> : !people ? <p className="text-muted-foreground">Looking</p> : people.length ? people.map((p) => <button key={p.id} type="button" onClick={() => onPick(p.id, p)} className="flex w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"><PersonFace person={p} /><span className="min-w-0 flex-1"><b className="font-semibold">{p.name}</b><span className="block text-[13px]/4.5 text-muted-foreground tabular-nums">{p.born}, {p.age} years, {p.record}</span></span></button>) : <p className="text-muted-foreground">No patient matches.</p>}</div></SidePanel>
}
