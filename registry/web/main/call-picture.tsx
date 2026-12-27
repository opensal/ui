"use client"

import * as React from "react"

import { PencilIcon } from "../../shared/app-icons"
import { ChevronDownIcon, ChevronLeftIcon, CloseIcon, MessageIcon, MoreIcon, NoteIcon, type IconShape } from "../../shared/icons"
import { ScreenShareIcon } from "../../shared/main-icons"
import { RELATIVE } from "../../shared/art/people"
import { callTime, type CallFact, type CallPerson } from "../../shared/main/call"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { CallControls, Caption, Feed, LeaveButton, LiveDot, SelfView, THUMB, type CallBase } from "./call-parts"
import { Warn } from "./call-note"
import { BOTTOM, Face, IconButton, PillButton, POP, Press, RING, RISE, TOP, TrendLine, useWide } from "./parts"

type CallPictureScreenProps = CallBase & {
  /** Someone at the door, such as { name: "Sam", role: "Maya’s sister. She was invited." }. */
  waiting?: CallPerson<React.ReactNode>
  /** Only a person lets someone into a visit. */
  onLetIn: (person: CallPerson<React.ReactNode>) => unknown
  onTurnAway: (person: CallPerson<React.ReactNode>) => unknown
  /** Others who joined. */
  guests?: CallPerson<React.ReactNode>[]
  factsTitle: string
  facts: CallFact[]
  onShare: () => void
  onDraw: () => void
  onNote: () => void
  onChat: () => void
  /** On a phone, for the tools that don't fit. */
  onMore: () => void
}

/** A video visit where the person fills the screen. Everything else floats over the picture and folds away. */
function CallPictureScreen(props: CallPictureScreenProps) {
  const [ref, wide] = useWide(900)
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...props} /> : <Phone {...props} />}</div>
}
const ON = "bg-stage text-primary-foreground"

function Waiting({ waiting, onLetIn, onTurnAway, phone }: Pick<CallPictureScreenProps, "waiting" | "onLetIn" | "onTurnAway"> & { phone?: boolean }) {
  return waiting ? <section aria-live="polite" aria-label={`${waiting.name} is waiting`} className={cn("flex flex-wrap items-center gap-3 rounded-[24px] py-3 pr-3 pl-3.5", ON, POP)}><Face picture={waiting.drawing ?? RELATIVE} photo={waiting.video} size={48} className="bg-navy-mist" /><div className="min-w-0 flex-1 basis-28"><b className="font-semibold">{waiting.name} is waiting</b><p className="text-[13px]/4.5 text-navy-mist">{waiting.role}</p></div><PillButton personOnly onClick={() => onLetIn(waiting)} className="bg-primary-foreground text-navy-ink hover:bg-primary-foreground hover:text-navy-ink">Let in</PillButton><IconButton icon={CloseIcon} label="Do not let in" personOnly onClick={() => onTurnAway(waiting)} className={cn("text-primary-foreground hover:bg-navy-raised hover:text-primary-foreground", phone && "size-11")} /></section> : null
}
const Tool = ({ icon, label, onClick }: { icon: IconShape; label: string; onClick: () => void }) => <Press aria-label={label} title={label} onClick={onClick} className={cn("flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-navy-raised text-primary-foreground", RING)}><Icon icon={icon} size={24} /></Press>

function Large({ person, self, warning, seconds, media, onMediaChange, caption, onBack, onLeave, guests = [], factsTitle, facts, onShare, onDraw, onNote, onChat, ...door }: CallPictureScreenProps) {
  const [open, setOpen] = React.useState(true), line = <span aria-hidden="true" className="h-8 w-px bg-navy-raised" />
  return (
    <main className="relative h-svh min-h-170 overflow-hidden bg-stage text-sm text-foreground"><Feed person={person} width={470} lift={190} className="absolute inset-0" />
      <header className={cn("absolute top-6 left-6 flex h-13 items-center gap-3 rounded-full pr-5 pl-2", ON)}><IconButton icon={ChevronLeftIcon} label="Back to video visits" onClick={onBack} className="text-primary-foreground hover:bg-navy-raised hover:text-primary-foreground" /><h1 className="text-lg/6 font-semibold">{person.fullName ?? person.name}</h1><span className="flex items-center gap-2 text-navy-mist tabular-nums"><LiveDot className="size-2.25 bg-mint" />{callTime(seconds)}</span>{warning && <span className="font-semibold text-sand">{warning}</span>}</header>
      <div className="absolute top-6 right-6 flex w-96 flex-col items-end gap-3 @max-[1000px]/main:top-22"><div className="self-stretch"><Waiting {...door} /></div><SelfView self={self} on={media.camera} width={250} height={168} ring="outline-stage" className="rounded-[24px]" />{guests.map((g) => <Feed key={g.id} person={{ drawing: RELATIVE, ...g }} width={150} office className={cn("relative h-42 w-62.5 rounded-[24px] outline-3 outline-stage", POP)} />)}</div>
      <aside aria-label="From the chart" className={cn("absolute top-24 left-6 w-67.5 rounded-[24px] px-4.5 pt-4 transition-[padding] duration-500 motion-reduce:transition-none", ON, open ? "pb-1.5" : "pb-3.5")}><Press aria-expanded={open} onClick={() => setOpen(!open)} className={cn("flex min-h-7 w-full cursor-pointer items-center justify-between rounded-full text-left text-base/5 font-semibold", RING)}>{factsTitle}<Icon icon={ChevronDownIcon} className={cn("transition-transform duration-500 motion-reduce:transition-none", open && "rotate-180")} /></Press>
        {open && <div className={cn("mt-2.5", RISE)}>{facts.map((f) => <div key={f.id} className="border-t border-navy-raised py-3"><span className="text-[13px]/4.5 text-navy-mist">{f.label}</span><div className="flex items-center justify-between"><span className="text-2xl/7.5 font-bold tabular-nums">{`${f.value} `}<span className="text-[13px]/4.5 font-medium">{f.unit}</span></span>{f.trend && <TrendLine values={f.trend} width={72} height={34} className="text-mint" />}</div></div>)}</div>}</aside>
      <div className="pointer-events-none absolute inset-x-6 bottom-6.5 flex flex-col items-center gap-4 *:pointer-events-auto"><Caption media={media} caption={caption} className={cn("max-w-205 rounded-[34px] px-7.5 py-4 text-center text-2xl/8.25 font-medium", ON)} />
        <div className={cn("flex items-center gap-2.5 rounded-full p-2.5", ON)}><CallControls media={media} onMediaChange={onMediaChange} look="stage" size={56} />{line}<Tool icon={ScreenShareIcon} label="Share your screen" onClick={onShare} /><Tool icon={PencilIcon} label="Draw together" onClick={onDraw} /><Tool icon={NoteIcon} label="Your note" onClick={onNote} /><Tool icon={MessageIcon} label="Chat" onClick={onChat} />{line}<LeaveButton onLeave={onLeave} size={56} /></div></div>
    </main>
  )
}

function Phone({ person, self, warning, seconds, media, onMediaChange, caption, onBack, onLeave, guests = [], onMore, ...door }: CallPictureScreenProps) {
  return (
    <main className={cn("relative h-svh min-h-140 overflow-hidden bg-stage text-base/5.5 text-foreground", TOP)}><Feed person={person} width={300} lift={290} className="absolute inset-0" />
      <div className="absolute top-[calc(var(--top)+7px)] left-4 flex flex-col items-start gap-2"><header className={cn("flex h-11 items-center gap-2 rounded-full pr-4 pl-1.5", ON)}><IconButton icon={ChevronLeftIcon} label="Back" onClick={onBack} className="size-9 text-primary-foreground hover:bg-navy-raised hover:text-primary-foreground pointer-coarse:after:-inset-1" /><h1 className="text-base/5.5 font-semibold">{person.name}</h1><span className="text-navy-mist tabular-nums">{callTime(seconds)}</span></header>{warning && <Warn>{warning}</Warn>}</div>
      <div className="absolute top-[calc(var(--top)+7px)] right-4 flex flex-col items-end gap-3"><SelfView self={self} on={media.camera} width={92} height={124} ring="outline-stage" className="rounded-[22px]" />{guests.map((g) => <Feed key={g.id} person={{ drawing: RELATIVE, ...g }} width={84} office className={cn("relative h-31 w-23 rounded-[22px] outline-3 outline-stage", POP)} />)}</div>
      <div className={cn("absolute inset-x-4 bottom-[max(16px,calc(var(--bottom)+2px))] flex flex-col gap-3", BOTTOM)}><Waiting {...door} phone /><Caption media={media} caption={caption} className={cn("rounded-[26px] px-4.5 py-3 text-center text-lg/6.25 font-medium", ON)} /><div className={cn("flex items-center justify-between rounded-full p-2.5 @min-[560px]/main:self-center @min-[560px]/main:gap-2.5", ON)}><CallControls media={media} onMediaChange={onMediaChange} look="stage" size={THUMB} /><Press aria-label="More" title="More" onClick={onMore} style={{ width: THUMB, height: THUMB }} className={cn("flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-navy-raised text-primary-foreground", RING)}><Icon icon={MoreIcon} size={24} /></Press><LeaveButton onLeave={onLeave} size={THUMB} short /></div></div>
    </main>
  )
}

export { CallPictureScreen, type CallPictureScreenProps }
