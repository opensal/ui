"use client"

import * as React from "react"

import { PERSON } from "../../shared/art/people"
import type { Picture as Drawing } from "../../shared/art/picture"
import { PlusIcon } from "../../shared/icons"
import { firstName, freeRooms, LONG_VISIT, type FloorArrival, type FloorPerson, type FloorRoom } from "../../shared/main/home"
import type { Hue } from "../../shared/main/hue"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { HomePage, HomePhone, type HomeFrameProps } from "./home-frame"
import { BigNumber, Face, HUES, Initials, Press, RING, useWide } from "./parts"

type HomeFloorScreenProps = HomeFrameProps & {
  rooms: FloorRoom[]
  waiting: FloorPerson[]
  /** Moves a waiting person into a free room. Save it, then pass the new rooms and waiting list. */
  onBring: (person: FloorPerson, room: FloorRoom) => unknown
  /** A place with no patient names on it, such as the lab. */
  lab?: { name: string; detail: string; shortDetail?: string; note: string; drawings: Drawing[] }
  arriving: FloorArrival[]
  staff: { id: string; name: string; where: string; initials: string; hue: Hue }[]
  /** On a phone, the round button at the top. */
  onCheckIn: () => void
}
type Inner = HomeFloorScreenProps & { picked?: FloorPerson; pick: (id: string) => void; longest: number }

/** A dashboard for the front desk: the rooms, who is in them, and who is waiting. Press a person, then a free room. */
function HomeFloorScreen(props: HomeFloorScreenProps) {
  const [ref, wide] = useWide(), [id, pick] = React.useState<string>(), picked = props.waiting.find((p) => p.id === id) ?? props.waiting[0], longest = Math.max(0, ...props.waiting.map((p) => p.minutes)), rest = { ...props, picked, pick, longest }
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...rest} /> : <Phone {...rest} />}</div>
}

function Room({ room, picked, small, onBring }: { room: FloorRoom; picked?: FloorPerson; small?: boolean; onBring: Inner["onBring"] }) {
  const p = room.person, long = !!p && p.minutes > LONG_VISIT, ink = p ? (long ? "text-amber-foreground" : "text-accent-foreground") : picked ? "text-accent-foreground" : "text-muted-foreground"
  return (
    <Press aria-label={p ? `${room.name}, ${p.name} with ${p.for}, ${p.minutes} minutes` : picked ? `${room.name}, free. Bring ${firstName(picked.name)} here` : `${room.name}, free`} agentConfirm={!p && picked ? `Moves ${picked.name} to ${room.name}` : undefined} aria-disabled={!!p || !picked || undefined}
      onClick={() => { if (!p && picked) return onBring(picked, room) }}
      className={cn("relative flex w-full flex-col border-2 text-left transition-colors duration-500 motion-reduce:transition-none", RING, small ? "h-36.5 rounded-[26px] px-3.75 py-3.25 @max-[350px]/main:px-2.75" : "h-56.5 rounded-[28px] px-4.5 py-4", p ? cn("cursor-default border-transparent", long ? "bg-amber-surface" : "bg-accent") : cn("border-dashed bg-card", picked ? "cursor-pointer border-accent-foreground hover:bg-accent" : "cursor-default border-input"))}>
      <span className="flex items-center justify-between"><b className="text-base/5.5 font-semibold whitespace-nowrap">{room.name}</b>{p && <span className={cn("font-semibold whitespace-nowrap tabular-nums", ink)}>{p.minutes} min</span>}</span>
      {p ? <span className="mt-auto flex flex-col gap-2">{!small && <Face picture={p.drawing ?? PERSON} size={64} />}<span><b className="font-semibold">{p.name}</b><br /><span className="text-[13px]/4.5 text-status-draft">{p.for}</span></span></span> : <span className={cn("m-auto flex flex-col items-center gap-2", ink)}><Icon icon={PlusIcon} size={28} /><b className="font-semibold">{picked ? `Bring ${firstName(picked.name)} here` : "Free"}</b></span>}
    </Press>
  )
}

function Large({ rooms, waiting, onBring, lab, arriving, staff, picked, pick, longest, tabs: _tabs, onCheckIn: _in, ...frame }: Inner) {
  return (
    <HomePage {...frame}>
      <div className="flex flex-1 flex-col gap-4 @min-[1060px]:flex-row">
        <section aria-label="The clinic floor" className="flex min-w-0 flex-1 flex-col gap-4 rounded-[32px] border border-border bg-card p-5"><div className="flex flex-wrap items-center justify-between gap-x-4"><h2 className="text-[22px]/7 font-semibold tracking-[-0.4px]">The floor now</h2><span aria-live="polite" className="text-muted-foreground">{picked ? `${picked.name} is picked. ${freeRooms(rooms)}` : "Everyone has a room."}</span></div>
          <div className="grid grid-cols-2 gap-3.5 @4xl:grid-cols-3">{rooms.map((r) => <Room key={r.id} room={r} picked={picked} onBring={onBring} />)}{lab && <div className="flex h-56.5 flex-col rounded-[28px] bg-violet-surface px-4.5 py-4"><b className="text-base/5.5 font-semibold text-violet-foreground">{lab.name}</b><span className="mt-auto flex flex-col gap-2"><span className="flex">{lab.drawings.slice(0, 3).map((d, i) => <span key={i} className={cn("flex rounded-full", i > 0 && "-ml-3 outline-3 outline-violet-surface")}><Face picture={d} size={48} className="bg-violet-soft" /></span>)}</span><span><b className="font-semibold">{lab.detail}</b><br /><span className="text-[13px]/4.5 text-violet-foreground">{lab.note}</span></span></span></div>}</div>
          <div className="rounded-[28px] bg-background px-5 py-4"><div className="flex flex-wrap items-center justify-between gap-x-4"><b className="text-base/5 font-semibold">Waiting room</b><span className="text-muted-foreground">Tap a person, then a free room</span></div>
            <div role="group" aria-label="Waiting" className="mt-3.5 grid grid-cols-2 gap-3 @4xl:flex">{waiting.map((p) => { const on = p.id === picked?.id; return <Press key={p.id} aria-pressed={on} onClick={() => pick(p.id)} className={cn("flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[24px] px-3.5 py-3 text-left transition-colors duration-500 motion-reduce:transition-none", RING, on ? "bg-primary text-primary-foreground" : "bg-card")}><Face picture={p.drawing ?? PERSON} size={48} /><span className="min-w-0 flex-1"><b className="line-clamp-2 block font-semibold">{p.name}</b><span className="text-[13px]/4.5">{p.minutes} min</span></span></Press> })}{!waiting.length && <p className="py-3.5 text-muted-foreground">Nobody is waiting.</p>}</div></div>
        </section>
        <aside className="grid gap-4 @2xl:grid-cols-2 @min-[1060px]:flex @min-[1060px]:w-87 @min-[1060px]:shrink-0 @min-[1060px]:flex-col">
          <div className="flex items-stretch gap-3 @2xl:col-span-2"><Stat hue="amber" value={waiting.length} label="Waiting" /><Stat hue="rose" value={longest} unit="min" label="Longest wait" /></div>
          <Card aria-label="Arriving next" className="gap-0 px-5 pt-4.5 pb-1.5"><h2 className="mb-2 text-lg/6 font-semibold">Arriving next</h2>{arriving.map((a) => <div key={a.id} className="flex min-h-15.25 items-center gap-3 border-t border-border"><span className="min-w-12 shrink-0 font-semibold tabular-nums">{a.when}</span><span className="min-w-0 flex-1"><b className="font-semibold">{a.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{a.reason}</span></span><Status kind={a.forms === "in" ? "normal" : "pending"}>{a.forms === "in" ? "Forms in" : "No form"}</Status></div>)}</Card>
          <Card aria-label="Who is here" className="flex-1 gap-0 px-5 pt-4.5 pb-1.5"><h2 className="mb-2 text-lg/6 font-semibold">Who is here</h2>{staff.map((s) => <div key={s.id} className="flex min-h-14.75 items-center gap-3 border-t border-border"><Initials hue={s.hue} size={38}>{s.initials}</Initials><span className="min-w-0 flex-1"><b className="font-semibold">{s.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{s.where}</span></span></div>)}</Card>
        </aside>
      </div>
    </HomePage>
  )
}
const Stat = ({ hue, value, unit, label }: { hue: Hue; value: number; unit?: string; label: string }) => <div className={cn("min-w-0 flex-1 rounded-[24px] px-4.5 py-4", HUES[hue].surface)}><BigNumber unit={unit}>{value}</BigNumber><p className={cn("font-semibold", HUES[hue].text)}>{label}</p></div>

function Phone({ rooms, waiting, onBring, lab, picked, pick, longest, tabs, onCheckIn }: Inner) {
  return (
    <HomePhone tabs={tabs}>
      <div className="flex items-center justify-between"><div><h1 className="text-[26px]/8 font-semibold tracking-[-0.6px]">The floor now</h1><p aria-live="polite" className="text-muted-foreground">{waiting.length ? `${waiting.length} waiting, longest ${longest} min` : "Nobody is waiting"}</p></div><Button size="icon" aria-label="Check someone in" onClick={onCheckIn} className="size-12"><Icon icon={PlusIcon} size={22} /></Button></div>
      {waiting.length > 0 && <div role="group" aria-label="Waiting" className="-mx-4 -my-1 flex gap-2.5 overflow-x-auto px-4 py-1 [scrollbar-width:none]">{waiting.map((p) => { const on = p.id === picked?.id; return <Press key={p.id} aria-pressed={on} onClick={() => pick(p.id)} className={cn("flex w-23 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-[24px] px-1.5 pt-3 pb-2.5 transition-colors duration-500 motion-reduce:transition-none", RING, on ? "bg-primary text-primary-foreground" : "bg-card")}><Face picture={p.drawing ?? PERSON} size={48} /><b className="w-20 truncate text-center text-[13px]/4.5 font-semibold">{p.name}</b><span className="text-[13px]/4.5">{p.minutes} min</span></Press> })}</div>}
      <div className="grid grid-cols-2 gap-2.5 @min-[560px]/main:grid-cols-3">{rooms.map((r) => <Room key={r.id} room={r} picked={picked} small onBring={onBring} />)}{lab && <div className="flex h-36.5 flex-col rounded-[26px] bg-violet-surface px-3.75 py-3.25"><b className="font-semibold text-violet-foreground">{lab.name}</b><span className="mt-auto"><b className="font-semibold">{lab.shortDetail ?? lab.detail}</b><br /><span className="text-[13px]/4.5 text-violet-foreground">{lab.note}</span></span></div>}</div>
    </HomePhone>
  )
}

export { HomeFloorScreen, type HomeFloorScreenProps }
export type { FloorArrival, FloorPerson, FloorRoom } from "../../shared/main/home"
