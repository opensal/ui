"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Status } from "@/components/opensal/clinical/status"
import { Tag } from "@/components/opensal/clinical/tag"
import { cn } from "@/components/opensal/lib/utils"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import type { IconShape } from "@/components/opensal/shared/icons"
import type { Chart } from "@/data/chart"
import { clockTime, type License, type Room, type RoomChange, type Shared } from "@/data/tele"
import type { Ticket } from "@/data/video"
import { change } from "../chart/actions"
import { ChartProvider, type Panel, type Tab } from "../chart/context"
import { ChartPanel } from "../chart/panels"
import { Pills, Warning } from "../parts/form"
import { AllergyIcon, CallEndIcon, CaptionsIcon, CheckIcon, ChevronLeftIcon, ClockIcon, FileIcon, InfoIcon, LanguageIcon, MicrophoneIcon, MicrophoneOffIcon, MoreIcon, PhoneIcon, RecordIcon, ScreenShareIcon, UserAddIcon, VideoIcon, VideoOffIcon, WifiIcon } from "../parts/icons"
import { Facts, Section } from "../parts/page"
import { PersonFace } from "../parts/people"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { changeRoom, endCall, startCall } from "./actions"
import { After } from "./after"
import { notes, useBlur, useCall, useDevices, usePolling, useTrack, type Line as LineState } from "./media"
import { setOnCall, useSeconds } from "./on-call"
import { Help, Invite, Late, Pick, Record, SendLink, Share, type RoomPanel } from "./panels"
import { Drawn, Live, NameTag, Scene } from "./picture"
import { SharedView } from "./shared"
import { Beside } from "./side"

type Me = { name: string; npi?: string; clinician: boolean }
/** A video visit on a page of its own: before the call, the call with the visit beside it, and after. */
export function VideoRoom({ room: first, chart, me, licenses }: { room: Room; chart: Chart; me: Me; licenses: License[] }) {
  const router = useRouter(), task = useTask(), [ticket, setTicket] = React.useState<Ticket | null>(null), { now: room, lost } = usePolling<Room>(`/api/telehealth/${first.id}`, first, 4000)
  const [mic, setMic] = React.useState(true), [cam, setCam] = React.useState(true), [ids, setIds] = React.useState({ camera: "", microphone: "", speaker: "" }), after = !!room.call.ended && !ticket, video = useTrack("video", cam && !after, ids.camera), audio = useTrack("audio", mic && !after, ids.microphone), call = useCall(ticket, video.track, audio.track), blur = useBlur(video.track)
  const [panel, setPanel] = React.useState<Panel | null>(null), [mine, setMine] = React.useState<RoomPanel | null>(null), [soundOnly, setSoundOnly] = React.useState(false), [captions, setCaptions] = React.useState(false)
  // The note is shared with the chart: what was saved there shows here, and the other way around.
  const server = JSON.stringify(chart.visit.note), [note, setNote] = React.useState(() => ({ ...chart.visit.note, ...(!chart.visit.signed && { byVideo: true }) })), saved = React.useRef(server)
  React.useEffect(() => { if (server !== saved.current) { saved.current = server; setNote(JSON.parse(server) as Chart["visit"]["note"]) } }, [server])
  const saveNote = async () => { const now = JSON.stringify(note); if (chart.visit.signed || now === saved.current) return; if (await task.run(() => change(chart.id, { do: "note", ...note }))) saved.current = now }
  const go = (tab: Tab) => { void saveNote(); router.push(`/patients/${chart.id}?tab=${tab}`) }
  const state = { chart, me, tab: "visit" as Tab, go, step: 1, toStep: (n: number) => { void saveNote(); router.push(`/patients/${chart.id}?tab=visit&step=${n + 1}`) }, test: null, showTest: () => go("results"), open: (p: Panel) => { setMine(null); setPanel(p) }, close: () => setPanel(null), note, setNote, saveNote }
  const act = (c: RoomChange, said?: string) => task.run(() => changeRoom(room.id, c), said), join = () => task.run(async () => { setTicket(await startCall(room.id)) })
  const since = React.useMemo(() => (ticket ? Date.now() - first.call.seconds * 1000 : null), [ticket]) // eslint-disable-line react-hooks/exhaustive-deps
  const seconds = useSeconds(since), here = room.service.test ? room.here : call.there, was = React.useRef(here)
  React.useEffect(() => { if (since !== null) setOnCall({ patient: chart.id, name: chart.name, face: chart.face, since }); return () => setOnCall(null) }, [since, chart.id, chart.name, chart.face])
  React.useEffect(() => { if (here && !was.current) try { notes(ids.speaker) } catch { /* No sound here. */ } was.current = here }, [here, ids.speaker])
  // Nobody closes this page by accident during a call.
  React.useEffect(() => { if (!ticket) return; const stay = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener("beforeunload", stay); return () => window.removeEventListener("beforeunload", stay) }, [ticket])
  const line: LineState | "waiting" = call.line === "on" && !here ? "waiting" : call.line, props = { room, chart, act, busy: task.busy }
  return (
    <ChartProvider value={state}>
      <main aria-label="Video room" className="@container/page fixed inset-0 z-30 flex flex-col bg-background text-[15px]/5.25 text-foreground sm:text-sm">
        <header className="flex shrink-0 items-center gap-2 border-b border-border bg-card pt-[max(8px,env(safe-area-inset-top))] pr-3 pb-2 pl-1.5 sm:gap-3 sm:pt-3 sm:pr-4.5 sm:pb-3 sm:pl-3">
          <a href="/telehealth" aria-label="Back to Telehealth" onClick={(e) => { if (ticket) { e.preventDefault(); e.stopPropagation(); setMine("end") } }} className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground outline-ring hover:bg-muted focus-visible:outline-2 max-sm:size-11"><Icon icon={ChevronLeftIcon} size={22} /></a>
          <a href={`/patients/${chart.id}`} aria-label={`Open the chart of ${chart.name}`} onClick={() => void saveNote()} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full text-foreground no-underline outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"><PersonFace person={chart} size={42} /><span className="min-w-0"><h1 className="truncate text-base/5.25 font-semibold">{chart.name}</h1><span className="block truncate text-[13px]/4.5 text-muted-foreground tabular-nums">{chart.age} years, born {chart.born}<span className="max-[68.74rem]:hidden">, record {chart.record}</span></span></span></a>
          {ticket && (line === "on" ? <span className={cn(CHIP, "bg-green-surface text-green-foreground")}><span aria-hidden="true" className="size-2 rounded-full bg-status-normal" /><span role="timer" className="tabular-nums">{clockTime(seconds)}</span></span> : line === "waiting" ? <Tag tone="neutral">Waiting</Tag> : line === "joining" ? <Status kind="pending">Joining</Status> : <Status kind="high">Dropped</Status>)}{soundOnly && ticket && <Status kind="pending">Sound only</Status>}{room.call.recording && <span className={cn(CHIP, "bg-destructive-surface text-destructive")}><span aria-hidden="true" className="size-2 rounded-full bg-destructive" />Recording</span>}
          {!!chart.allergies.length && <span className={cn(CHIP, "bg-destructive-surface text-destructive max-sm:hidden")}><Icon icon={AllergyIcon} size={15} /><span className="max-w-60 truncate">{chart.allergyLine}</span></span>}
          {ticket && <Button variant="secondary" className="max-[68.74rem]:hidden" onClick={() => setMine("connection")}><Icon icon={WifiIcon} size={18} />Connection</Button>}{!after && <a href={`/patients/${chart.id}`} onClick={() => void saveNote()} className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline max-[68.74rem]:hidden" })}>Open chart</a>}
        </header>
        {lost && <div className="px-4 pt-3"><Warning>This page lost the clinic’s server. The call itself may go on. Trying again.</Warning></div>}
        {after ? <After {...props} onJoin={join} soundOnly={soundOnly} /> : !ticket ? <Lobby {...props} blur={blur} mic={mic} cam={cam} setMic={setMic} setCam={setCam} track={video.track} blocked={video.failed || audio.failed} ids={ids} setIds={setIds} onJoin={join} onPanel={setMine} onChart={setPanel} />
          : <div className="flex min-h-0 flex-1 flex-col max-[68.74rem]:overflow-y-auto min-[68.75rem]:grid min-[68.75rem]:grid-cols-[minmax(0,1fr)_440px]">
            <div className="flex min-w-0 flex-col gap-2.5 px-3.5 pt-3 pb-2 min-[68.75rem]:min-h-0 min-[68.75rem]:gap-3.5 min-[68.75rem]:p-4">
              <Stage room={room} chart={chart} line={line} soundOnly={soundOnly} mic={mic} own={video.track} theirs={call.theirs} caption={captions ? room.said[room.said.length - 1]?.words ?? null : null} onVideo={() => setSoundOnly(false)} onShare={(s) => act({ do: "share", shared: s })} onPanel={setMine} onCall={() => setPanel({ name: "call" })} onAgain={() => { setTicket(null); void join() }} onMissed={async () => { if (await act({ do: "missed" }, "Marked as did not come")) { setTicket(null); router.push("/telehealth") } }} />
              <div role="toolbar" aria-label="Call controls" className="flex shrink-0 justify-center gap-0.5 sm:gap-1"><Control icon={mic ? MicrophoneIcon : MicrophoneOffIcon} label={mic ? "Mute" : "Unmute"} off={!mic} onClick={() => setMic(!mic)} /><Control icon={cam ? VideoIcon : VideoOffIcon} label={cam ? "Camera" : "Camera off"} off={!cam} onClick={() => setCam(!cam)} /><Control icon={ScreenShareIcon} label={room.call.shared ? "Sharing" : "Share"} on={!!room.call.shared} onClick={() => setMine("share")} />{room.service.hears && <Control icon={CaptionsIcon} label="Captions" on={captions} wide onClick={() => { if (!captions && !room.hearing) void act({ do: "hear", on: true }); setCaptions(!captions) }} />}<Control icon={UserAddIcon} label="Invite" wide onClick={() => setMine("invite")} />{room.service.records && <Control icon={RecordIcon} label={room.call.recording ? "Stop" : "Record"} on={room.call.recording} wide onClick={() => { if (room.call.recording) void act({ do: "record", on: false }, "Recording stopped and saved"); else setMine("record") }} />}<Control icon={MoreIcon} label="More" onClick={() => setMine("more")} /><Control icon={CallEndIcon} label="End" end onClick={() => setMine("end")} /></div>
            </div>
            <Beside {...props} licenses={licenses} onPanel={setMine} onChart={setPanel} />
          </div>}
        {panel && <ChartPanel key={JSON.stringify(panel)} panel={panel} />}
        <Panels which={mine} room={room} chart={chart} act={act} close={() => setMine(null)} onPanel={setMine} onChart={(p) => { setMine(null); setPanel(p) }} ids={ids} setIds={setIds} soundOnly={soundOnly} setSoundOnly={setSoundOnly} captions={captions} setCaptions={setCaptions} seconds={seconds} onEnd={async () => { await saveNote(); if (await task.run(() => endCall(room.id))) { setTicket(null); setMine(null) } }} />
      </main>
    </ChartProvider>
  )
}
const CHIP = "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.75 text-[13px]/4.5 font-semibold whitespace-nowrap"
export type RoomProps = { room: Room; chart: Chart; act: (c: RoomChange, said?: string) => Promise<boolean>; busy: boolean }

function Control({ icon, label, on, off, end, wide, onClick }: { icon: IconShape; label: string; on?: boolean; off?: boolean; end?: boolean; /** Left out on a phone. More has it too. */ wide?: boolean; onClick: () => void }) {
  return <button type="button" aria-pressed={on || off || undefined} onClick={onClick} className={cn("group/control flex w-15.5 cursor-pointer flex-col items-center gap-1.25 rounded-[18px] text-xs/4 font-semibold text-status-draft outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring sm:w-19.5", wide && "max-sm:hidden")}><span className={cn("flex size-13 items-center justify-center rounded-full border border-border bg-card text-foreground group-hover/control:bg-muted", on && "border-ring bg-accent text-accent-foreground", off && "border-foreground bg-foreground text-background group-hover/control:bg-foreground", end && "border-transparent bg-status-critical-surface text-status-critical group-hover/control:bg-status-critical-surface")}><Icon icon={icon} size={22} /></span>{label}</button>
}

// ------------------------------------------------------------ before the call
type LobbyProps = RoomProps & { blur: ReturnType<typeof useBlur>; mic: boolean; cam: boolean; setMic: (on: boolean) => void; setCam: (on: boolean) => void; track: MediaStreamTrack | null; blocked: boolean; ids: Ids; setIds: (ids: Ids) => void; onJoin: () => void; onPanel: (p: RoomPanel) => void; onChart: (p: Panel) => void }
type Ids = { camera: string; microphone: string; speaker: string }
const Check = ({ ok, title, detail, action }: { ok: boolean; title: string; detail: string; action?: React.ReactNode }) => <div className="flex min-h-13.5 items-center gap-3 border-t border-border py-1"><Icon icon={ok ? CheckIcon : InfoIcon} size={20} className={ok ? "text-status-normal" : "text-status-high"} /><span className="min-w-0 flex-1"><b className="block font-semibold">{title}</b><span className="block text-[13px]/4.5 text-muted-foreground">{detail}</span></span>{action}</div>
function Lobby({ blur, room, chart, busy, mic, cam, setMic, setCam, track, blocked, ids, setIds, onJoin, onPanel, onChart }: LobbyProps) {
  const all = useDevices(track), again = !!room.call.started, agreed = /signed/i.test(room.consent)
  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-5.5"><div className="mx-auto grid w-full max-w-310 grid-cols-1 items-start gap-4 min-[68.75rem]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <section aria-label="Your camera" className="rounded-[28px] border border-border bg-card p-3.5"><div className="relative h-95 overflow-hidden rounded-[20px] bg-blue-soft">{!cam ? <span className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 text-status-draft"><Icon icon={VideoOffIcon} size={36} /><b className="font-semibold">Your camera is off</b></span> : track ? <Live track={track} mirror label="Your camera" /> : <Drawn face="doctor" />}<NameTag>Only you can see this</NameTag></div>{blocked && <p className="px-1 pt-3 text-status-high">Your camera or microphone isn’t allowed, or wasn’t found.{room.service.test && " In this test a drawing stands in for you."}</p>}<div className="flex flex-wrap gap-2 px-1 pt-3.5 pb-1"><Segmented aria-label="Microphone" value={mic ? "on" : "off"} onValueChange={(v) => setMic(v === "on")} options={[{ value: "on", label: "Sound on" }, { value: "off", label: "Muted" }]} className="max-sm:w-full" /><Segmented aria-label="Camera" value={cam ? "on" : "off"} onValueChange={(v) => setCam(v === "on")} options={[{ value: "on", label: "Camera on" }, { value: "off", label: "Camera off" }]} className="max-sm:w-full" /><Button variant="secondary" className="ml-auto" onClick={() => notes(ids.speaker)}>Test sound</Button></div></section>
        <Section title="Your set-up" action={room.service.test ? <Status kind="pending">Test video</Status> : <Status kind="normal">{room.service.name}</Status>}><div className="grid grid-cols-1 gap-3.5 pb-2 sm:grid-cols-2"><Pick label="Camera" value={ids.camera} onChange={(camera) => setIds({ ...ids, camera })} from={all.cameras} /><Pick label="Microphone" value={ids.microphone} onChange={(microphone) => setIds({ ...ids, microphone })} from={all.microphones} /><Pick label="Speaker" value={ids.speaker} onChange={(speaker) => setIds({ ...ids, speaker })} from={all.speakers} /></div>{blur.can && <div className="pb-2"><Pills quiet label="Background" value={blur.on ? "Blurred" : "As it is"} onChange={(v) => blur.setOn(v === "Blurred")} options={["As it is", "Blurred"]} /></div>}</Section>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Section title={room.what} action={<b className="font-semibold tabular-nums">{room.at}</b>}>{room.here ? <><Check ok title="In the waiting room" detail={`${room.waited}. ${room.joined}`} /><Check ok title="Camera, sound and connection" detail="Tested on their side" /></> : <Check ok={false} title="Not here yet" detail={room.waited} action={<Button variant="secondary" onClick={() => onPanel("link")}>Send link</Button>} />}<Check ok={agreed} title="Agreement to video" detail={room.consent} /><Check ok title="Coverage" detail={`${chart.coverage.plan}. ${room.copay}`} action={<Button variant="secondary" onClick={() => onChart({ name: "coverage" })}>Check</Button>} /><Check ok={room.interpreter === "Not asked for" || !!room.call.guests.length} title="Interpreter" detail={room.call.guests.find((g) => g.kind === "interpreter")?.detail ?? room.interpreter} action={<Button variant="secondary" onClick={() => onPanel("invite")}>Add</Button>} /></Section>
        <Section title="They want to talk about" detail="From the check-in form">{room.wants.length ? <ol>{room.wants.map((w, i) => <li key={w} className="flex min-h-10.5 items-center gap-2.5 border-t border-border"><b className="font-semibold text-muted-foreground tabular-nums">{i + 1}</b>{w}</li>)}</ol> : <p className="pb-2 text-muted-foreground">They did not write anything yet.</p>}</Section>
        <Section title="Before you start"><Facts items={[{ label: "Last visit", value: chart.last }, { label: "Allergies", value: chart.allergyLine }, { label: "Preferred language", value: chart.language }, { label: "Phone, if the call drops", value: chart.phone }]} /><div className="flex flex-wrap gap-2 pt-3 pb-1.5"><a href={`/patients/${chart.id}`} className={LINK}>Open chart</a><a href={`/patients/${chart.id}?tab=notes`} className={LINK}>Last note</a></div></Section>
        <div className="flex flex-wrap items-center gap-2"><Button variant="secondary" onClick={() => onPanel("late")}>Running late</Button><Button variant="secondary" onClick={() => onChart({ name: "message" })}>Message</Button><Button personOnly disabled={busy} className="ml-auto" onClick={onJoin}><Icon icon={VideoIcon} size={18} />{again ? "Join again" : room.here ? "Let them in" : "Open the room and wait"}</Button></div>
      </div>
    </div></div>
  )
}
const LINK = buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })

// ------------------------------------------------------------ the picture
type StageProps = { room: Room; chart: Chart; line: LineState | "waiting"; soundOnly: boolean; mic: boolean; own: MediaStreamTrack | null; theirs: MediaStreamTrack | null; caption: string | null; onVideo: () => void; onShare: (s: Shared | null) => void; onPanel: (p: RoomPanel) => void; onCall: () => void; onAgain: () => void; onMissed: () => void }
function Stage({ room, chart, line, soundOnly, mic, own, theirs, caption, onVideo, onShare, onPanel, onCall, onAgain, onMissed }: StageProps) {
  const shared = room.call.shared, helper = room.call.guests.find((g) => g.kind === "interpreter"), picture = theirs && !soundOnly ? <Live track={theirs} label={chart.name} /> : room.service.test ? <><Scene /><Drawn face={chart.face} /></> : <span className="absolute inset-0 flex items-center justify-center"><PersonFace person={chart} size={120} /></span>
  return (
    <div role="group" aria-label="Video" className={cn("relative shrink-0 overflow-hidden rounded-[28px] bg-blue-soft sm:h-107.5 min-[68.75rem]:h-auto min-[68.75rem]:min-h-0 min-[68.75rem]:flex-1", shared ? "h-96" : "h-66")}>
      {shared ? <SharedView shared={shared} onChange={onShare} onStop={() => onShare(null)} /> : line === "joining" ? <Over icon={ClockIcon} title="Joining" detail="This takes a few seconds." /> : line === "dropped" || line === "off" ? <Over icon={WifiIcon} title="The connection dropped" detail="We are trying to bring it back. You can also go on by phone."><Button onClick={onAgain}>Try again</Button><Button variant="secondary" onClick={onCall}><Icon icon={PhoneIcon} size={18} />Call {chart.phone}</Button><Button variant="secondary" onClick={() => onPanel("link")}>Send link again</Button></Over> : line === "waiting" ? <Over icon={ClockIcon} title={`Waiting for ${chart.name}`} detail="The room is open. You will hear two notes when they join."><Button variant="secondary" onClick={() => onPanel("link")}>Send link again</Button><Button variant="secondary" onClick={onCall}><Icon icon={PhoneIcon} size={18} />Call</Button><Button variant="secondary" agentConfirm={`Mark that ${chart.name} did not come`} onClick={onMissed}>Did not come</Button></Over> : soundOnly ? <Over icon={PhoneIcon} title="Sound only" detail="The picture is off to keep the sound clear. Bill it as a sound-only visit."><Button variant="secondary" onClick={onVideo}>Turn video back on</Button></Over> : <>{picture}<NameTag>{chart.name}{room.call.safe.where && `, ${room.call.safe.where.place.toLowerCase()}`}</NameTag></>}
      <div className="absolute top-3.5 right-3.5 z-2 flex flex-col gap-2.5"><Small name={`You${mic ? "" : ", muted"}`}>{own ? <Live track={own} mirror label="You" /> : room.service.test ? <Drawn face="doctor" /> : <span className="absolute inset-0 flex items-center justify-center text-muted-foreground"><Icon icon={VideoOffIcon} size={26} /></span>}</Small>{shared && line === "on" && <Small name={chart.name}>{picture}</Small>}{helper && line === "on" && <Small name="Interpreter"><span className="absolute inset-0 flex items-center justify-center bg-teal-surface text-teal-foreground"><Icon icon={LanguageIcon} size={30} /></span></Small>}</div>
      {caption && line === "on" && !shared && <p aria-live="polite" className="absolute bottom-13.5 left-1/2 z-2 w-max max-w-[78%] -translate-x-1/2 rounded-[16px] bg-foreground px-4.5 py-2.5 text-center text-base/6 font-medium text-background sm:text-lg/6">{caption}</p>}
    </div>
  )
}
const Small = ({ name, children }: { name: string; children: React.ReactNode }) => <div className="relative h-19 w-25 overflow-hidden rounded-[20px] border-3 border-card bg-violet-surface sm:h-28 sm:w-37">{children}<b className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-12px)] truncate rounded-full bg-foreground px-2.25 text-xs/4.5 font-semibold text-background">{name}</b></div>
const Over = ({ icon, title, detail, children }: { icon: IconShape; title: string; detail: string; children?: React.ReactNode }) => <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-y-auto bg-foreground p-5 text-center text-background"><Icon icon={icon} size={34} className="max-sm:hidden" /><b className="text-xl/6.5 font-semibold">{title}</b><span className="max-w-105 max-sm:pr-0">{detail}</span>{children && <div className="flex flex-wrap justify-center gap-2 pt-2">{children}</div>}</div>

// ------------------------------------------------------------ panels of the room
type PanelsProps = { which: RoomPanel | null; room: Room; chart: Chart; act: RoomProps["act"]; close: () => void; onPanel: (p: RoomPanel) => void; onChart: (p: Panel) => void; ids: Ids; setIds: (i: Ids) => void; soundOnly: boolean; setSoundOnly: (on: boolean) => void; captions: boolean; setCaptions: (on: boolean) => void; seconds: number; onEnd: () => void }
function Panels({ which, room, chart, act, close, onPanel, onChart, ids, setIds, soundOnly, setSoundOnly, captions, setCaptions, seconds, onEnd }: PanelsProps) {
  const all = useDevices(which), [said, setSaid] = React.useState<string[]>([]), row = (icon: IconShape, label: string, onClick: () => void) => <Button key={label} variant="secondary" className="h-12 w-full justify-start" onClick={onClick}><Icon icon={icon} size={20} />{label}</Button>
  if (which === "link") return <SendLink room={room} person={chart} onClose={close} />
  if (which === "late") return <Late id={room.id} person={chart} onClose={close} />
  if (which === "invite") return <Invite id={room.id} person={chart} onClose={close} />
  if (which === "share") return <Share room={room} chart={chart} onClose={close} />
  if (which === "record") return <Record room={room} person={chart} onClose={close} />
  if (which === "help") return <Help room={room} chart={chart} onClose={close} onCall={() => onChart({ name: "call" })} />
  if (which === "connection") return <SidePanel open onClose={close} title="Connection" footer={<Button onClick={close}>Done</Button>}><Facts items={[{ label: "Video service", value: room.service.name }, { label: "Their phone", value: chart.phone }]} /><b className="font-semibold">If it gets worse</b><div className="flex flex-col gap-2">{soundOnly ? row(VideoIcon, "Turn the picture back on", () => { setSoundOnly(false); close() }) : row(VideoOffIcon, "Turn the picture off, keep the sound", () => { setSoundOnly(true); close() })}{row(PhoneIcon, "Go on by phone", () => { setSoundOnly(true); onChart({ name: "call" }) })}</div><Pick label="Camera" value={ids.camera} onChange={(camera) => setIds({ ...ids, camera })} from={all.cameras} /><Pick label="Microphone" value={ids.microphone} onChange={(microphone) => setIds({ ...ids, microphone })} from={all.microphones} /></SidePanel>
  if (which === "more") return <SidePanel open onClose={close} title="More" footer={<Button variant="secondary" onClick={close}>Close</Button>}><div className="flex flex-col gap-2">{room.service.hears && row(CaptionsIcon, captions ? "Captions off" : "Captions on", () => { if (!captions && !room.hearing) void act({ do: "hear", on: true }); setCaptions(!captions); close() })}{row(UserAddIcon, "Invite someone", () => onPanel("invite"))}{room.service.records && row(RecordIcon, room.call.recording ? "Stop recording" : "Record", () => { if (room.call.recording) { void act({ do: "record", on: false }, "Recording stopped and saved"); close() } else onPanel("record") })}{row(WifiIcon, "Connection and devices", () => onPanel("connection"))}{row(FileIcon, "Send a form to fill in now", () => onChart({ name: "form" }))}<Button variant="destructive" className="h-12 w-full justify-start" onClick={() => onPanel("help")}><Icon icon={InfoIcon} size={20} />Send help to them</Button></div></SidePanel>
  if (which === "end") return <SidePanel open onClose={close} title="End the call?" detail={`${chart.name}, ${clockTime(seconds)}`} footer={<><Button variant="secondary" onClick={close}>Keep talking</Button><Button personOnly onClick={onEnd}><Icon icon={CallEndIcon} size={18} />End for everyone</Button></>}><p>Before you go:</p><div>{["They know what happens next", "They know when to get urgent help", "Next visit agreed"].map((w) => <label key={w} className="flex min-h-13 cursor-pointer items-center gap-3 border-t border-border font-semibold"><input type="checkbox" checked={said.includes(w)} onChange={(e) => setSaid(e.target.checked ? [...said, w] : said.filter((x) => x !== w))} className="size-5 accent-primary" />{w}</label>)}</div></SidePanel>
  return null
}
