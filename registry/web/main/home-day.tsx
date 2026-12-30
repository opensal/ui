"use client"

import * as React from "react"

import { person } from "../../shared/art/people"
import { clock, daySpot, hourName, type DayPerson, type DayVisit, type HomeMessage, type HomeTask, type VisitState } from "../../shared/main/home"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { HomePage, HomePhone, Key, type HomeFrameProps } from "./home-frame"
import { Face, HueIcon, HUES, Initials, Picture, Press, RING, useLoop, useWide } from "./parts"

type HomeDayScreenProps = HomeFrameProps & {
  /** You: which row of the team is yours. */
  me: { id: string; initials: string }
  /** On a phone, such as { title: "Good morning", detail: "Monday 28 December, 9:41" }. */
  phone: { title: string; detail: string }
  /** You first. */
  team: DayPerson[]
  /** The hours of the day to show, such as { from: 9, to: 15 }. */
  day: { from: number; to: number; now: number }
  /** The one that is open. */
  visit: string
  onVisitChange: (visit: DayVisit) => void
  onOpenChart: (visit: DayVisit) => unknown
  onAction: (visit: DayVisit) => unknown
  needs: HomeTask[]
  onNeed: (task: HomeTask) => unknown
  /** On a phone, opens the list of what needs you. */
  onShowNeeds: () => void
  messages: HomeMessage[]
  unread: number
  inboxHref: string
  soFar: { done: number; total: number; lines: { value: number; label: string }[]; facts: { label: string; value: string }[] }
}
type Inner = HomeDayScreenProps & { now: DayVisit }

/** A dashboard for a clinician: who is in front of you, what to know before you go in, and what needs you. */
function HomeDayScreen(props: HomeDayScreenProps) {
  const [ref, wide] = useWide(), all = props.team.flatMap((p) => p.visits), now = all.find((v) => v.id === props.visit) ?? all[0]
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...props} now={now} /> : <Phone {...props} now={now} />}</div>
}
const SOMEONE = person({ skin: "skin2", hair: "hairBrown", clothes: "navyMist", shirt: "primary" })
const BLOCK: Record<VisitState, string> = { done: "bg-muted text-muted-foreground", now: "bg-green-soft text-foreground", booked: "bg-accent text-foreground" }
const TONE = { critical: "bg-status-critical-surface", warning: "bg-amber", good: "bg-green", note: "bg-primary", quiet: "bg-input" }
const NOD = [{ transform: "none", offset: 0 }, { transform: "none", offset: 0.6 }, { transform: "rotate(1.5deg)", offset: 0.75 }, { transform: "none", offset: 1 }]
function Figure({ visit, width }: { visit: DayVisit; width: number }) {
  const ref = useLoop<HTMLSpanElement>(NOD, 5000)
  return <span ref={ref} className="origin-bottom"><Picture picture={visit.drawing ?? SOMEONE} width={width} height={Math.round((width * 130) / 120)} /></span>
}

function Large({ team, day, now, onVisitChange, onOpenChart, onAction, needs, onNeed, messages, unread, inboxHref, soFar, me: _me, phone: _phone, onShowNeeds: _show, tabs: _tabs, visit: _visit, ...frame }: Inner) {
  const hours = day.to - day.from, at = (day.now - day.from) / hours
  return (
    <HomePage tight {...frame}>
      <div className="flex flex-col gap-4 @4xl:flex-row">
        <section aria-live="polite" aria-label="The visit you chose" className="flex h-56.5 overflow-hidden rounded-[28px] bg-primary text-primary-foreground @4xl:min-w-0 @4xl:flex-[1.55]"><div className="flex min-w-0 flex-1 flex-col pt-6 pb-5.5 pl-7"><span className="font-semibold">{now.lead}</span><h2 className="mt-0.5 text-[34px]/10 font-bold tracking-[-1px]">{now.name}</h2><p className="text-base/6">{now.reason}, {now.minutes} minutes</p><div className="mt-auto flex gap-2"><Button onClick={() => onOpenChart(now)} className="bg-primary-foreground text-primary-deep hover:bg-primary-foreground">Open chart</Button><Button onClick={() => onAction(now)} className="bg-primary-deep text-primary-foreground hover:bg-primary-deep">{now.action}</Button></div></div><div className="flex items-end pr-7"><Figure visit={now} width={186} /></div></section>
        <Card aria-label="Before you go in" className="gap-0 px-5 pt-4.5 pb-2 @4xl:flex-1"><h2 className="mb-2 text-lg/6 font-semibold">Before you go in</h2>{now.before.map((f) => <div key={f.id} className="flex min-h-13.25 items-center gap-3 border-t border-border"><span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", TONE[f.tone])} /><span className="min-w-0 flex-1">{f.text}</span></div>)}</Card>
      </div>
      <Card aria-label="Everyone’s day" className="gap-0 px-5 pt-4.5 pb-1.5"><div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"><h2 className="text-lg/6 font-semibold">Everyone’s day</h2><div className="flex items-center gap-4 text-[13px]/4.5 text-muted-foreground"><Key className="bg-muted">Done</Key><Key className="bg-green-soft">In the room</Key><Key className="bg-accent">Booked</Key></div></div>
        <div tabIndex={0} role="region" aria-label="The day, hour by hour" className={cn("-mx-1 mt-3 overflow-x-auto overflow-y-hidden rounded-[18px] px-1", RING)}><div className="relative min-w-[940px]">
          <div className="relative ml-37.5 h-6">{Array.from({ length: hours }, (_, i) => <span key={i} className="absolute text-[13px]/4.5 text-muted-foreground tabular-nums" style={{ left: `${Math.round((i / hours) * 10000) / 100}%` }}>{hourName(day.from + i)}</span>)}</div>
          {team.map((p) => <div key={p.id} className="flex h-20.25 items-center border-t border-border"><div className="flex w-37.5 shrink-0 items-center gap-2.5"><Initials hue={p.hue} size={36}>{p.initials}</Initials><span><b className="font-semibold">{p.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{p.role}</span></span></div><div className="relative h-20 min-w-0 flex-1">{p.visits.map((v) => { const on = v.id === now.id; return <Press key={v.id} aria-label={`${v.name}, ${clock(v.start)}, ${v.reason}`} aria-pressed={on} onClick={() => onVisitChange(v)} style={daySpot(v.start, v.minutes, day.from, hours)} className={cn("absolute top-2.5 z-1 h-15 cursor-pointer overflow-hidden rounded-[18px] px-2.75 text-left @max-[1040px]:px-1.5 transition-colors duration-200 motion-reduce:transition-none", RING, on ? "bg-primary text-primary-foreground" : BLOCK[v.state])}><b className="block truncate font-semibold">{v.short ?? v.name}</b><span className="text-[13px]/4.5 whitespace-nowrap tabular-nums">{clock(v.start)}</span></Press> })}</div></div>)}
          {at >= 0 && at <= 1 && <div aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-accent-foreground" style={{ left: `calc(150px + (100% - 150px) * ${at.toFixed(4)})` }}><span className="absolute -top-0.75 -left-6 h-5.5 w-12.5 rounded-full bg-primary text-center text-[13px]/5.5 font-semibold text-primary-foreground tabular-nums">{clock(day.now)}</span></div>}
        </div></div></Card>
      <div className="grid flex-1 gap-4 @3xl:grid-cols-2 @min-[1040px]:flex">
        <Card aria-label="Needs you" className="gap-0 px-5 pt-4.5 pb-1 @min-[1040px]:flex-[1.3]"><div className="mb-2 flex items-center justify-between"><h2 className="text-lg/6 font-semibold">Needs you</h2><span className="text-muted-foreground">{needs.length}</span></div>{needs.map((n) => <div key={n.id} className="flex min-h-16.75 items-center gap-3 border-t border-border"><HueIcon icon={n.icon} hue={n.hue} size={40} iconSize={19} /><span className="min-w-0 flex-1"><b className="font-semibold">{n.title}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{n.detail}</span></span>{n.status && <Status kind={n.status.kind}>{n.status.label}</Status>}<Button variant="secondary" aria-label={`${n.action}: ${n.title}`} onClick={() => onNeed(n)} className="h-9.5">{n.action}</Button></div>)}</Card>
        <Card aria-label="Messages" className="min-w-0 gap-0 px-5 pt-4.5 pb-1 @min-[1040px]:flex-1"><div className="mb-2 flex items-center justify-between"><h2 className="text-lg/6 font-semibold">Messages</h2><a href={inboxHref} className={cn("rounded-full font-semibold text-accent-foreground no-underline hover:underline pointer-coarse:-my-2 pointer-coarse:py-2", RING)}>Inbox, {unread}</a></div>{messages.map((m) => <div key={m.id} className="flex min-h-16.75 items-center gap-3 border-t border-border">{m.drawing && <Face picture={m.drawing} size={40} className={HUES[m.hue].soft} />}<span className="min-w-0 flex-1"><b className="font-semibold">{m.name}</b><br /><span className="block truncate text-muted-foreground">{m.text}</span></span><span className="text-[13px]/4.5 text-muted-foreground">{m.when}</span></div>)}</Card>
        <Card aria-label="Today so far" className="gap-0 px-5 pt-4.5 pb-3.5 @3xl:col-span-2 @min-[1040px]:w-82.5 @min-[1040px]:shrink-0"><h2 className="text-lg/6 font-semibold">Today so far</h2><div className="mt-3 flex items-center gap-4"><svg width={132} height={132} viewBox="0 0 132 132" role="img" aria-label={`${soFar.done} of ${soFar.total} visits done`}><circle cx={66} cy={66} r={54} fill="none" strokeWidth={16} className="stroke-muted" /><circle cx={66} cy={66} r={54} fill="none" strokeWidth={16} strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.floor((soFar.done / (soFar.total || 1)) * 100)} 100`} transform="rotate(-90 66 66)" className={soFar.done ? "stroke-primary" : "stroke-transparent"} /><text x={66} y={68} textAnchor="middle" className="fill-foreground text-[32px] font-bold">{soFar.done}</text><text x={66} y={88} textAnchor="middle" className="fill-muted-foreground text-[13px]">of {soFar.total}</text></svg><div className="flex flex-col gap-2.5">{soFar.lines.map((l) => <span key={l.label}><b className="text-xl/5 font-semibold tabular-nums">{l.value}</b> <span className="text-muted-foreground">{l.label}</span></span>)}</div></div>{soFar.facts.map((f, i) => <div key={f.label} className={cn("flex min-h-13.25 items-center gap-3 border-t border-border", i === 0 && "mt-4")}><span className="min-w-0 flex-1 text-muted-foreground">{f.label}</span><b className="font-semibold">{f.value}</b></div>)}</Card>
      </div>
    </HomePage>
  )
}

function Phone({ me, phone, team, now, onVisitChange, onOpenChart, needs, onShowNeeds, unread, tabs, inboxHref }: Inner) {
  const [all, setAll] = React.useState(false), mine = (team.find((p) => p.id === me.id) ?? team[0]).visits, shown = all ? mine : mine.slice(0, 4)
  return (
    <HomePhone tabs={tabs}>
      <div className="flex items-center justify-between"><div><h1 className="text-[26px]/8 font-semibold tracking-[-0.6px]">{phone.title}</h1><p className="text-muted-foreground">{phone.detail}</p></div><Initials size={44}>{me.initials}</Initials></div>
      <section aria-live="polite" aria-label="The visit you chose" className="flex overflow-hidden rounded-[28px] bg-primary text-primary-foreground"><div className="flex min-w-0 flex-1 flex-col py-4.5 pl-4.5"><span className="text-[15px]/5.5 font-semibold">{now.lead}</span><h2 className="text-[27px]/8 font-bold tracking-[-0.7px]">{now.name}</h2><p className="text-[15px]/5.5">{now.alert ?? now.reason}</p><div className="mt-3.5 flex gap-2"><Button onClick={() => onOpenChart(now)} className="h-11 bg-primary-foreground text-primary-deep hover:bg-primary-foreground">Open chart</Button></div></div><div className="flex items-end pr-2.5"><Figure visit={now} width={124} /></div></section>
      <div className="flex gap-2.5"><Press onClick={onShowNeeds} className={cn("min-w-0 flex-1 cursor-pointer rounded-[24px] bg-rose-surface px-4 py-3 text-left", RING)}><b className="text-[28px]/9.5 font-bold tracking-[-1px] tabular-nums">{needs.length}</b><p className="text-[15px]/5.5 font-semibold text-rose-foreground">Need you</p></Press><a href={inboxHref} className={cn("min-w-0 flex-1 rounded-[24px] bg-green-surface px-4 py-3 text-foreground no-underline", RING)}><b className="text-[28px]/9.5 font-bold tracking-[-1px] tabular-nums">{unread}</b><p className="text-[15px]/5.5 font-semibold text-green-foreground">Messages</p></a></div>
      <section aria-label="Your visits" className="-mx-1 mt-0.5">{shown.map((v) => { const on = v.id === now.id; return <Press key={v.id} aria-pressed={on} onClick={() => onVisitChange(v)} className={cn("flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-[32px] px-3.5 text-left", RING, on && "bg-accent")}><span className="min-w-11 shrink-0 font-semibold text-muted-foreground tabular-nums">{clock(v.start)}</span><Face picture={v.drawing ?? SOMEONE} size={42} /><span className="min-w-0 flex-1"><b className="font-semibold">{v.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{v.reason}</span></span>{v.state === "done" && <Status kind="normal">Done</Status>}</Press> })}</section>
      {!all && mine.length > 4 && <Button variant="secondary" onClick={() => setAll(true)} className="h-11">{mine.length - 4} more {mine.length === 5 ? "visit" : "visits"}</Button>}
    </HomePhone>
  )
}
export { HomeDayScreen, type HomeDayScreenProps }
export type { DayPerson, DayVisit, HomeMessage, HomeTask } from "../../shared/main/home"
