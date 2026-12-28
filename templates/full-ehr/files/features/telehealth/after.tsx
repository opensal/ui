"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { cn } from "@/components/opensal/lib/utils"
import { HueIcon, type Hue } from "@/components/opensal/main/parts"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import type { IconShape } from "@/components/opensal/shared/icons"
import { billingOf, clockTime } from "@/data/tele"
import { count, useChange } from "../chart/bits"
import { useChart } from "../chart/context"
import { Pills } from "../parts/form"
import { CalendarIcon, CreditCardIcon, FileIcon, NoteIcon, TestTubeIcon, VideoIcon } from "../parts/icons"
import { Facts, Section } from "../parts/page"
import { PersonFace } from "../parts/people"
import type { RoomProps } from "./room"

const link = (main?: boolean) => buttonVariants({ variant: main ? "default" : "secondary", className: "rounded-full px-4.5 no-underline" })
/** What is left to do when everybody has hung up. */
export function After({ room, chart: c, act, busy, onJoin, soundOnly }: RoomProps & { onJoin: () => void; soundOnly: boolean }) {
  const { open, me } = useChart(), { change } = useChange(), v = c.visit, k = room.call, bill = billingOf(k.safe.where?.place, soundOnly), [level, setLevel] = React.useState(v.level ?? ""), [sent, setSent] = React.useState(false), [how, setHow] = React.useState(k.quality ?? ""), done = [v.signed, !v.orders.length, v.level, sent].filter(Boolean).length
  const task = (icon: IconShape, hue: Hue, title: string, detail: string, ok: boolean, action: React.ReactNode) => <div className="flex min-h-16.5 items-center gap-3 border-t border-border"><HueIcon icon={icon} hue={hue} size={38} iconSize={18} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{title}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{detail}</span></span>{ok ? <Status kind="normal">Done</Status> : action}</div>
  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-5.5"><div className="mx-auto grid w-full max-w-310 grid-cols-1 items-start gap-4 min-[68.75rem]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <section aria-label="The call has ended" className="flex flex-wrap items-center gap-4 rounded-[28px] bg-green-surface p-5.5"><PersonFace person={c} size={64} /><span className="min-w-50 flex-1"><b className="text-[22px]/7 font-semibold">The call has ended</b><br />{clockTime(k.seconds)}, {k.started} to {k.ended}. Saved in the chart.</span><Button variant="secondary" className="bg-card" personOnly disabled={busy} onClick={onJoin}><Icon icon={VideoIcon} size={18} />Join again</Button></section>
        <Section title="Finish the visit" action={<span className="text-muted-foreground tabular-nums">{done} of 4 done</span>}>
          {task(NoteIcon, "violet", "Note", k.safe.where ? "Read it once more before you sign" : "Nobody asked where they were", !!v.signed, <Button personOnly disabled={!me.clinician || !k.safe.where} onClick={() => open({ name: "sign-note" })}>Check and sign</Button>)}
          {task(TestTubeIcon, "rose", "Orders", v.orders.length ? `${count(v.orders.length, "order")} waiting for you` : v.sent ? `${v.sent.count} signed` : "None", !v.orders.length, <Button variant="secondary" onClick={() => open({ name: "sign-orders" })}>Review</Button>)}
          {task(CreditCardIcon, "green", "Visit level and billing", "See below", !!v.level, <Button variant="secondary" personOnly disabled={!level || !me.clinician || busy} onClick={() => change({ do: "level", level }, "Billing confirmed")}>Confirm</Button>)}
          {task(FileIcon, "teal", "Summary for the patient", "What you agreed, in plain words", sent, <Button variant="secondary" onClick={() => { setSent(true); open({ name: "summary" }) }}>See and send</Button>)}
          {task(CalendarIcon, "blue", "Next visit", v.comeBack ? `Come back: ${v.comeBack.toLowerCase()}` : "Not agreed yet", false, <Button variant="secondary" onClick={() => open({ name: "book" })}>Book</Button>)}
        </Section>
        <Section title="Billing"><Pills quiet label="Visit level" value={level} onChange={setLevel} options={["99212", "99213", "99214", "99215"]} /><Facts className="pt-2" items={[{ label: "How you met", value: soundOnly ? "Sound only" : "Video and sound" }, { label: "Where they were", value: k.safe.where?.place ?? "Not asked" }, { label: "Place of service", value: k.safe.where ? bill.place : "Ask first" }, { label: "Modifier", value: bill.modifier }, { label: "Copay", value: room.copay }]} /><p className="pt-2.5 text-[13px]/4.5 text-muted-foreground">Filled in from the call. Some plans want a different modifier, so check the plan.</p><div className="flex flex-wrap gap-2 pt-2.5 pb-1.5"><a href={`/billing/new?patient=${c.id}`} className={link()}>Make an invoice</a><Button variant="secondary" onClick={() => open({ name: "coverage" })}>Plan details</Button></div></Section>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {room.next && <Section title="Next video visit"><div className="flex items-center gap-3 pt-1 pb-3"><PersonFace person={room.next} size={48} /><span><b className="font-semibold">{room.next.name}, {room.next.at}</b><span className="block text-[13px]/4.5 text-muted-foreground">{room.next.now}</span></span></div><a href={`/telehealth/room/${room.next.id}`} className={cn(link(true), "mb-1.5 self-start")}>Get ready</a></Section>}
        <Section title="About the call"><Facts items={[{ label: "Location", value: k.safe.where ? `${k.safe.where.place}, ${k.safe.where.state}` : "Not asked" }, { label: "Agreed to video", value: k.safe.agreed ? `Yes, on the call at ${k.safe.agreed}` : room.consent }, { label: "People", value: ["You", c.name, ...k.guests.map((g) => g.name)].join(", ") }, { label: "Recording", value: k.recorded ? "Saved" : "Not recorded" }, ...(k.help ? [{ label: "Help was called", value: k.help }] : [])]} /></Section>
        <Section title="How was the picture and sound?"><Pills quiet label="Call quality" value={["Good", "Some trouble", "Bad"].find((x) => how.startsWith(x)) ?? ""} onChange={(x) => { setHow(x); void act({ do: "quality", words: x }) }} options={["Good", "Some trouble", "Bad"]} />{how && !how.startsWith("Good") && <div className="pt-3"><Pills quiet label="What went wrong" value={["Froze", "No sound", "Echo", "Dropped"].find((x) => how.endsWith(x)) ?? ""} onChange={(x) => { const all = `${how.split(":")[0]}: ${x}`; setHow(all); void act({ do: "quality", words: all }) }} options={["Froze", "No sound", "Echo", "Dropped"]} /></div>}<span className="block h-2" /></Section>
        <div className="flex flex-wrap justify-between gap-2"><a href="/telehealth" className={link()}>Back to Telehealth</a><a href={`/patients/${c.id}?tab=visit&step=4`} className={link(true)}>Open the full visit</a></div>
      </div>
    </div></div>
  )
}
