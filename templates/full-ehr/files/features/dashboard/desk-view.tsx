"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { Status } from "@/components/opensal/clinical/status"
import { HUES } from "@/components/opensal/main/parts"
import { CheckIcon, ChevronRightIcon, ClockIcon, PlusIcon } from "@/components/opensal/shared/icons"
import { UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { CreditCardIcon } from "@/components/opensal/shared/main-icons"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { EmptyState } from "@/components/opensal/ui/empty-state"
import { Icon } from "@/components/opensal/ui/icon"
import type { Arrival, Day, Leaving, Room } from "@/data/types"
import { Facts, Line, Section, Tile, Tiles } from "../parts/page"
import { PersonFace, PersonLine } from "../parts/people"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { bringIn, checkOut } from "./actions"
import { CheckIn } from "./check-in"

/** The front desk: who came in, which rooms are free, and who is leaving. */
export function DeskView({ day }: { day: Day }) {
  const { desk } = day, waiting = desk.arrivals, longest = Math.max(0, ...waiting.map((a) => a.minutes)), firstTo = waiting.find((a) => !a.checkedIn)?.visit
  const [arrival, setArrival] = React.useState<Arrival | null>(null), [room, setRoom] = React.useState<Room | null>(null), [leaving, setLeaving] = React.useState<Leaving | null>(null), task = useTask()
  return (
    <>
      <Tiles>
        <Tile icon={ClockIcon} hue="amber" label="Waiting" value={String(waiting.length)} unit={waiting.length === 1 ? "person" : "people"} href="/calendar" />
        <Tile icon={UserCircleIcon} hue="rose" label="Longest wait" value={String(longest)} unit="min" />
        <Tile icon={CheckIcon} hue="green" label="Checked in" value={String(desk.checkedIn)} unit={`of ${desk.expected}`} href="/calendar" />
        <Tile icon={CreditCardIcon} hue="blue" label="Copays today" value={desk.copays} href="/billing" />
      </Tiles>
      <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-4.5 @4xl/page:grid-cols-2">
        <Section title="Arrivals" detail="Identity, coverage, forms and copay in one go" action={<a href="/patients?add" className={buttonVariants({ variant: "secondary", className: "rounded-full pr-4.5 pl-3.5 no-underline" })}><Icon icon={PlusIcon} size={18} />Walk-in</a>}>{waiting.length ? <ul>{waiting.map((a) => <li key={a.visit}><Line className="min-h-16.25" start={<PersonFace person={a.person} />} title={a.person.name} detail={a.detail}><span className="hidden font-semibold tabular-nums sm:block">{a.minutes} min</span>{a.checkedIn ? <Status kind="normal">Checked in</Status> : <Button variant={a.visit === firstTo ? "default" : "secondary"} aria-label={`Check in ${a.person.name}`} onClick={() => setArrival(a)}>Check in</Button>}</Line></li>)}</ul> : <EmptyState title="Nobody is waiting" />}</Section>
        <Section title="Rooms" detail="Press a free room to bring someone in"><div className="grid grid-cols-2 gap-3">{desk.rooms.map((r) => <RoomTile key={r.id} room={r} onFree={() => setRoom(r)} />)}</div></Section>
      </div>
      <Section title="Leaving">{desk.leaving.length ? <ul>{desk.leaving.map((l) => <li key={l.visit}><Line icon={CheckIcon} hue="green" title={l.person.name} detail={l.detail}><Button aria-label={`Check out ${l.person.name}`} onClick={() => setLeaving(l)}>Check out</Button></Line></li>)}</ul> : <p className="border-t border-border py-4 text-muted-foreground">Everybody who finished has left.</p>}</Section>

      {arrival && <CheckIn key={arrival.visit} arrival={arrival} rooms={desk.rooms.filter((r) => !r.now)} onClose={() => setArrival(null)} />}
      <SidePanel open={!!room} onClose={() => setRoom(null)} title="Bring someone in" detail={room?.name}>{waiting.length ? waiting.map((a) => <button key={a.visit} type="button" disabled={task.busy} data-agent-confirm={`Move ${a.person.name} to ${room?.name}`} onClick={async () => { if (room && (await task.run(() => bringIn(a.visit, room.id), `${a.person.name} is in ${room.name.toLowerCase()}`))) setRoom(null) }} className="flex w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"><PersonFace person={a.person} /><span className="flex-1"><b className="font-semibold">{a.person.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">Waiting {a.minutes} min{!a.checkedIn && ", not checked in yet"}</span></span><Icon icon={ChevronRightIcon} size={18} /></button>) : <p className="text-muted-foreground">Nobody is waiting.</p>}</SidePanel>
      <SidePanel open={!!leaving} onClose={() => setLeaving(null)} title="Check out" footer={<><Button variant="secondary" onClick={() => setLeaving(null)}>Cancel</Button><Button agentConfirm="Check this person out" disabled={task.busy} onClick={async () => { if (leaving && (await task.run(() => checkOut(leaving.visit), `${leaving.person.name} is checked out`))) setLeaving(null) }}>Finish</Button></>}>{leaving && <><PersonLine person={leaving.person} /><Facts items={leaving.facts} /></>}</SidePanel>
    </>
  )
}

function RoomTile({ room, onFree }: { room: Room; onFree: () => void }) {
  const look = "flex min-h-28 w-full flex-col rounded-[22px] px-4 py-3.5 text-left text-foreground no-underline outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
  if (!room.now) return <button type="button" onClick={onFree} className={cn(look, "cursor-pointer border-2 border-dashed border-input bg-card hover:bg-background")}><b className="font-semibold">{room.name}</b><span className="mt-auto"><b className="font-semibold">Free</b><br /><span className="text-[13px]/4.5 text-muted-foreground">Bring someone in</span></span></button>
  const { person, detail, minutes, long } = room.now, hue = long ? "amber" : "blue"
  return <a href={`/patients/${person.id}`} className={cn(look, HUES[hue].surface)}><span className="flex w-full justify-between gap-2"><b className="font-semibold">{room.name}</b><span className={cn("text-[13px]/5 font-semibold tabular-nums", HUES[hue].text)}>{minutes} min</span></span><span className="mt-auto flex w-full items-center gap-2"><PersonFace person={person} size={34} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{person.name}</b><span className="block truncate text-[13px]/4.5">{detail}</span></span></span></a>
}
