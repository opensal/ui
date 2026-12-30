"use client"

import * as React from "react"

import { MicrophoneIcon, MicrophoneOffIcon, PencilIcon, AgentIcon } from "../../shared/app-icons"
import { FileIcon, LinkIcon, SettingsIcon, ChevronLeftIcon } from "../../shared/icons"
import { RecordIcon, ScreenShareIcon, UserAddIcon, WifiIcon } from "../../shared/main-icons"
import { callTime, type CallFact, type CallMessage, type CallPerson, type HeardLine, type NotePart } from "../../shared/main/call"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { CallControls, Caption, Feed, LeaveButton, LiveDot, SelfView, THUMB, type CallBase } from "./call-parts"
import { BigNumber, BOTTOM, IconButton, Initials, PillButton, RING, RISE, TOP, TrendLine, useWide } from "./parts"

type CallNoteScreenProps = CallBase & {
  /** "34 years". */
  about: string
  connection?: string
  note: NotePart[]
  onNoteChange: (part: NotePart, text: string) => void
  heard: HeardLine[]
  /** Called only when a person has read the line and added it. */
  onAddHeard: (line: HeardLine, part: NotePart) => unknown
  /** From their own cuff or scale at home. */
  home?: CallFact
  facts: CallFact[]
  /** What they wrote before the visit. */
  question?: { title: string; text: string }
  onOpenChart: () => void
  messages: CallMessage[]
  onSend: (text: string) => unknown
  people: CallPerson<React.ReactNode>[]
  onInvite: () => void
  onCopyLink: () => void
  onSettings: () => void
  onShare: () => void
  onDraw: () => void
  /** Your app asks everyone in the visit first. */
  onRecord: () => void
}

/** A video visit with your note on one side and the chart on the other, so you never leave the call to write. */
function CallNoteScreen(props: CallNoteScreenProps) {
  const [ref, wide] = useWide(900), [part, setPart] = React.useState(props.note[0].id), now = props.note.find((p) => p.id === part) ?? props.note[0]
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...props} part={now} setPart={setPart} /> : <Phone {...props} part={now} setPart={setPart} />}</div>
}
type Inner = CallNoteScreenProps & { part: NotePart; setPart: (id: string) => void }

function Large(props: Inner) {
  const { person, self, warning, about, connection, seconds, media, onMediaChange, caption, onBack, onLeave, note, onNoteChange, part, setPart, onOpenChart, messages, onSend, people, onInvite, onCopyLink, onSettings, onShare, onDraw, onRecord, home, facts, question } = props
  const id = React.useId(), [panel, setPanel] = React.useState<"chart" | "chat" | "people">("chart")
  return (
    <div className="flex h-svh min-h-[820px] flex-col @max-[1190px]/main:h-auto bg-background text-sm text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-3.5 pb-3">
        <div className="flex items-center gap-3"><IconButton icon={ChevronLeftIcon} label="Back to video visits" onClick={onBack} /><div><h1 className="text-xl/6.5 font-semibold tracking-[-0.3px]">{person.fullName ?? person.name}</h1><p className="text-[13px]/4.5 text-muted-foreground">{about}{warning && <>. <span className="font-semibold text-destructive">{warning}</span></>}</p></div></div>
        <div className="flex items-center gap-4"><span className="flex items-center gap-2 font-semibold tabular-nums"><LiveDot />{callTime(seconds)}</span>{connection && <span className="hidden items-center gap-1.5 text-muted-foreground @5xl/main:flex"><Icon icon={WifiIcon} />{connection}</span>}<Button variant="secondary" onClick={onInvite}><Icon icon={UserAddIcon} size={20} />Invite</Button><Button variant="secondary" onClick={onCopyLink}><Icon icon={LinkIcon} size={20} />Copy link</Button><IconButton icon={SettingsIcon} label="Sound and camera settings" onClick={onSettings} /></div>
      </header>
      <main className="@container grid min-h-0 flex-1 grid-cols-[minmax(320px,392px)_minmax(0,1fr)] gap-4 px-5 pb-5 @max-[1190px]/main:grid-rows-[700px_auto] @min-[1190px]/main:grid-cols-[392px_minmax(0,1fr)_316px]">
        <Card aria-label="Your note" className="gap-0 overflow-y-auto px-5 pt-4.5 pb-4">
          <div className="flex items-center justify-between"><h2 className="text-lg/6 font-semibold">Your note</h2><Status kind="draft" /></div>
          <div role="group" aria-label="Part of the note" className="mt-2.5 mb-3 -ml-2 flex items-center gap-1">{note.map((p) => <PillButton key={p.id} on={p.id === part.id} onClick={() => setPart(p.id)} className="h-9 px-3">{p.label}</PillButton>)}</div>
          <label htmlFor={id} className="sr-only">{part.label}</label>
          <textarea id={id} value={part.text} onChange={(e) => onNoteChange(part, e.target.value)} className={cn("min-h-30 flex-1 resize-none rounded-[20px] border border-input bg-card px-4 py-3 text-[15px]/5.75 pointer-coarse:text-base", RING)} />
          <Heard {...props} className="mt-3.5" />
        </Card>
        <section aria-label="Video" className="@container/video flex min-w-0 flex-col gap-3">
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-[28px] bg-stage"><Feed person={person} width={380} lift={70} className="absolute inset-0" /><span className="absolute top-4 left-4 flex h-8.5 items-center gap-2 rounded-full bg-stage px-3.5 font-semibold text-on-solid"><Icon icon={person.muted ? MicrophoneOffIcon : MicrophoneIcon} size={16} />{person.name}</span><div className="absolute top-4 right-4"><SelfView self={self} on={media.camera} width={150} height={108} /></div><div className="absolute inset-x-6 bottom-5 flex justify-center"><Caption media={media} caption={caption} className="max-w-151 rounded-[26px] bg-stage px-5.5 py-3 text-center text-lg/6.5 font-medium text-on-solid" /></div></div>
          <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><CallControls media={media} onMediaChange={onMediaChange} /></div><div className="flex items-center gap-2"><PillButton onClick={onShare} className="h-13 @max-[590px]/video:w-13 @max-[590px]/video:px-0"><Icon icon={ScreenShareIcon} size={20} /><span className="@max-[590px]/video:sr-only">Share</span></PillButton><PillButton onClick={onDraw} className="h-13 @max-[590px]/video:w-13 @max-[590px]/video:px-0"><Icon icon={PencilIcon} size={20} /><span className="@max-[590px]/video:sr-only">Draw</span></PillButton><PillButton onClick={onRecord} agentConfirm="Asks everyone in the visit whether it may be recorded" className="h-13 @max-[590px]/video:w-13 @max-[590px]/video:px-0"><Icon icon={RecordIcon} size={20} /><span className="@max-[590px]/video:sr-only">Record</span></PillButton></div><LeaveButton onLeave={onLeave} /></div>
        </section>
        <Card aria-label="Side panel" className="col-span-2 min-h-70 gap-0 overflow-y-auto px-4.5 pt-3.5 pb-4.5 @min-[1190px]/main:col-span-1">
          <Segmented aria-label="Side panel" value={panel} onValueChange={setPanel} options={[{ value: "chart", label: "Chart" }, { value: "chat", label: "Chat" }, { value: "people", label: "People" }]} className="mb-3.5" />
          {panel === "chart" ? <div className={RISE}>
            {home && <><h3 className="mt-1 mb-2 font-bold">From home this week</h3><div className="rounded-[24px] bg-violet-surface px-4 py-3.5"><span className="text-[13px]/4.5 font-semibold text-violet-foreground">{home.label}</span><div className="flex items-end justify-between"><BigNumber>{home.value}</BigNumber>{home.trend && <TrendLine values={home.trend} labels={home.trendLabels} unit={home.unit} width={96} height={44} className="text-violet" />}</div></div></>}
            <div className="mt-3.5">{facts.map((f) => <Fact key={f.id} fact={f} />)}</div>
            {question && <><h3 className="mt-4 mb-2 font-bold">{question.title}</h3><div className="rounded-[24px] bg-accent px-4 py-3.5 text-[15px]/5.5">{`“${question.text}”`}</div></>}
            <Button variant="secondary" onClick={onOpenChart} className="mt-3 w-full">Open the full chart</Button>
          </div> : panel === "chat" ? <Chat messages={messages} to={person.name} onSend={onSend} /> : <div className={RISE}>{people.map((p) => <div key={p.id} className="flex min-h-15.25 items-center gap-3 border-t border-border"><Initials hue={p.hue}>{p.initials ?? p.name.slice(0, 1)}</Initials><span className="min-w-0 flex-1"><b className="font-semibold">{p.fullName ?? p.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{p.role}</span></span><Icon icon={p.muted ? MicrophoneOffIcon : MicrophoneIcon} label={p.muted ? "Muted" : "Can be heard"} className="text-muted-foreground" /></div>)}</div>}
        </Card>
      </main>
    </div>
  )
}
const Fact = ({ fact: f }: { fact: CallFact }) => <div className="flex min-h-12.75 items-center justify-between gap-3 border-t border-border"><span className="text-muted-foreground">{f.label}</span><span className="flex items-center gap-2"><b className="font-semibold">{f.value}</b>{f.status && <Status kind={f.status.kind}>{f.status.label}</Status>}</span></div>

/** Lines written by AI. They stay out of the note until a person adds them. */
function Heard({ heard, onAddHeard, part, phone, className }: Pick<Inner, "heard" | "onAddHeard" | "part"> & { phone?: boolean; className?: string }) {
  if (!heard.length) return null
  return (
    <section aria-label="Heard in the call" className={cn("rounded-[24px] bg-violet-surface px-4 pt-3.5 pb-1.5", className)}>
      <div className="flex items-center gap-2 font-semibold text-violet-foreground"><Icon icon={AgentIcon} />Heard in the call</div><p className="mt-0.5 mb-2 text-[13px]/4.5">Written by AI. Add only what is right.</p>
      {heard.map((h) => <div key={h.id} className={cn("flex items-center gap-2 border-t border-violet-soft", phone ? "min-h-13.25" : "min-h-12.25")}><span className="min-w-0 flex-1">{h.text}</span>{h.added ? <Status kind="normal" className={RISE}>Added</Status> : <PillButton personOnly aria-label={`Add to your note: ${h.text}`} onClick={() => onAddHeard(h, part)} className={cn("px-3 text-violet-foreground hover:bg-violet-soft hover:text-violet-foreground", phone ? "h-11" : "h-9")}>Add</PillButton>}</div>)}
    </section>
  )
}
function Chat({ messages, to, onSend }: { messages: CallMessage[]; to: string; onSend: (text: string) => unknown }) {
  const [text, setText] = React.useState("")
  return (
    <div className={cn("flex flex-1 flex-col gap-2.5", RISE)}>
      <div role="log" aria-label="Messages" className="flex flex-col gap-2.5">{messages.map((m) => m.file ? <div key={m.id} className={cn("flex items-center gap-2.5 rounded-[20px] bg-muted px-3.5 py-2.5", m.mine ? "self-end" : "self-start")}><Icon icon={FileIcon} /><b className="font-semibold">{m.file}</b></div> : <p key={m.id} className={cn("max-w-60 rounded-[20px] px-3.5 py-2.5", m.mine ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted")}>{m.text}</p>)}</div>
      <form method="post" className="mt-auto" data-agent-confirm={`Sends a message to ${to}`} onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText("") } }}><input aria-label={`Message ${to}`} placeholder={`Message ${to}`} value={text} onChange={(e) => setText(e.target.value)} className={cn("h-11 w-full rounded-full border border-input bg-card px-4 text-sm pointer-coarse:text-base placeholder:text-muted-foreground", RING)} /></form>
    </div>
  )
}

function Phone(props: Inner) {
  const { person, self, warning, seconds, media, onMediaChange, onLeave, home, facts, part, onNoteChange } = props, [show, setShow] = React.useState<"heard" | "chart" | "note">("heard")
  return (
    <div className="flex h-svh min-h-160 flex-col bg-background text-base/5.5 text-foreground">
      <div className={cn("relative h-[44%] max-h-93 min-h-60 shrink-0 overflow-hidden", TOP)}><Feed person={person} width={262} className="absolute inset-0" />
        <div className="absolute inset-x-4 top-[calc(var(--top)+5px)] flex items-start justify-between"><div className="flex flex-col items-start gap-2"><h1 className="flex h-10 items-center gap-2 rounded-full bg-stage px-3.5 text-base/5.5 font-semibold text-on-solid tabular-nums"><LiveDot className="size-2.25 bg-mint" />{person.name} {callTime(seconds)}</h1>{warning && <Warn>{warning}</Warn>}</div><SelfView self={self} on={media.camera} width={74} height={96} className="rounded-[18px]" /></div></div>
      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-3.5 pb-3">
        <Segmented aria-label="Show" value={show} onValueChange={setShow} options={[{ value: "heard", label: "Heard" }, { value: "chart", label: "Chart" }, { value: "note", label: "Note" }]} className="shrink-0 *:h-11" />
        {show === "heard" ? <Heard {...props} phone className={cn("shrink-0 pb-1", RISE)} /> : show === "chart" ? <section aria-label="Chart" className={cn("shrink-0 rounded-[24px] border border-border bg-card px-4 py-1.5", RISE)}>{home && <Fact fact={{ ...home, trend: undefined }} />}{facts.map((f) => <Fact key={f.id} fact={f} />)}</section>
          : <textarea aria-label={part.label} value={part.text} onChange={(e) => onNoteChange(part, e.target.value)} className={cn("min-h-40 flex-1 resize-none rounded-[24px] border border-border bg-card p-4 text-[17px]/6.25", RING, RISE)} />}
      </main>
      <div className={cn("flex shrink-0 items-center justify-between px-5 pt-3 @min-[560px]/main:justify-center @min-[560px]/main:gap-5 pb-[max(16px,calc(var(--bottom)+2px))]", BOTTOM)}><CallControls media={media} onMediaChange={onMediaChange} size={THUMB} /><LeaveButton onLeave={onLeave} size={THUMB} /></div>
    </div>
  )
}
/** What must never be missed, over the picture. */
const Warn = ({ children }: { children: string }) => <span className="flex h-8.5 items-center rounded-full bg-stage px-3.5 text-sm/5.5 font-semibold text-sand">{children}</span>

export { CallNoteScreen, Warn, type CallNoteScreenProps }
export type { CallFact, CallMedia, CallMessage, CallPerson, HeardLine, NotePart } from "../../shared/main/call"
