"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { SignaturePad } from "@/components/opensal/clinical/signature"
import { Status } from "@/components/opensal/clinical/status"
import { cn } from "@/components/opensal/lib/utils"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import type { PatientRoom } from "@/data/tele"
import type { Ticket } from "@/data/video"
import { Note, Pills, TextArea, TextBox, Two, useAnswers } from "../parts/form"
import { CallEndIcon, InfoIcon, MicrophoneIcon, MicrophoneOffIcon, PhoneIcon, VideoIcon, VideoOffIcon } from "../parts/icons"
import { Logo } from "../parts/logo"
import { Facts } from "../parts/page"
import { useTask } from "../parts/use-task"
import { notes, useCall, usePolling, useTrack } from "../telehealth/media"
import { Drawn, Live, NameTag } from "../telehealth/picture"
import { SharedView } from "../telehealth/shared"
import { agree, askInterpreter, cameraWorks, enter, leave, myTicket, tell } from "./actions"

const BIG = "h-13 w-full text-base/5", TITLE = "text-[26px]/8 font-semibold tracking-[-0.5px]"
/** Everything a patient does for a video visit, on one page: who they are, yes to video, the camera, waiting, and the call. */
export function PatientVisit({ code, clinic, who, at, room }: { code: string; clinic: string; who: string; at: string; room: PatientRoom | null }) {
  return room ? <Inside code={code} first={room} /> : <Card clinic={clinic} step={1}><Enter code={code} who={who} at={at} /></Card>
}
const Card = ({ clinic, step, children }: { clinic: string; step?: number; children: React.ReactNode }) => <main className="@container/page flex min-h-svh flex-col items-center bg-background px-3.5 py-5 text-base/6 text-foreground sm:py-10"><div className="flex w-full max-w-107.5 flex-col gap-3.5 rounded-[32px] border border-border bg-card p-5 sm:p-6"><div className="flex items-center gap-2.5 pb-3.5"><Logo /><b className="flex-1 font-semibold">{clinic}</b>{step && <span className="text-sm text-muted-foreground tabular-nums">Step {step} of 4</span>}</div>{children}</div></main>

function Enter({ code, who, at }: { code: string; who: string; at: string }) {
  const router = useRouter(), task = useTask(), a = useAnswers({ name: "", born: "", phone: "", place: "" }), [wrong, setWrong] = React.useState(false), [asked, setAsked] = React.useState(false), missing = !a.v.name.trim() || !a.v.born || !a.v.place
  const go = async (e: React.FormEvent) => { e.preventDefault(); setAsked(true); setWrong(false); if (missing) return; let ok = false; if (await task.run(async () => { ok = await enter(code, a.v) })) { if (ok) router.refresh(); else setWrong(true) } }
  return <form method="post" onSubmit={go} className="contents"><div><h1 className={TITLE}>Your video visit</h1><p className="text-muted-foreground">With {who}, {/^\d/.test(at) ? `today at ${at}` : at}. You do not need to install anything.</p></div><Two><TextBox label="Your full name" {...a.text("name")} placeholder="First and last name" autoComplete="name" /><TextBox label="Birth date" type="date" {...a.text("born")} autoComplete="bday" /></Two><TextBox label="Phone, if the call drops" type="tel" {...a.text("phone")} autoComplete="tel" /><Pills label="Where are you now?" {...a.text("place")} options={["Home", "Work or school", "Somewhere else"]} />{asked && missing && <p role="alert" className="font-semibold text-destructive">Fill in your name, birth date and where you are.</p>}{wrong && <p role="alert" className="font-semibold text-destructive">That doesn’t match this visit. Check your name and birth date, or call the clinic.</p>}<Button type="submit" disabled={task.busy} className={BIG}>Next</Button><p className="text-[13px]/4.5 text-muted-foreground">If this is an emergency, hang up and call 911.</p></form>
}

function Inside({ code, first }: { code: string; first: PatientRoom }) {
  const router = useRouter(), task = useTask(), { now: room, lost } = usePolling<PatientRoom>(`/api/visit/${code}`, first, 3000, first.stage !== "ended")
  const step = async (run: () => Promise<unknown>) => { if (await task.run(run)) router.refresh() }
  if (lost) return <Card clinic={room.clinic}><h1 className={TITLE}>This page lost the clinic</h1><p>Check your internet. If the link stopped working, call the clinic and ask for a new one.</p><Button className={BIG} onClick={() => location.reload()}>Try again</Button></Card>
  if (room.stage === "ended") return <Card clinic={room.clinic}><h1 className={TITLE}>Your visit has ended</h1><p>Thank you. A summary comes by message. Call the clinic if anything worries you.</p><p className="text-[13px]/4.5 text-muted-foreground">In an emergency, call 911. You can close this page.</p></Card>
  if (room.stage === "call") return <OnCall code={code} room={room} />
  if (room.stage === "agree") return <Card clinic={room.clinic} step={2}><h1 className={TITLE}>Please agree to a video visit</h1><p>Your clinician will see and hear you by video. It is private.</p><p>Some problems need a visit in person. Your clinician will tell you.</p><p>You can stop at any time.</p><p>We will not record you unless you say yes on the call.</p><SignaturePad signer={room.name} action="I agree" onSign={() => step(() => agree(code, room.name))} /></Card>
  if (room.stage === "camera") return <Card clinic={room.clinic} step={3}><CameraCheck face={room.face} test={room.test} busy={task.busy} onDone={() => step(() => cameraWorks(code))} /></Card>
  return <Card clinic={room.clinic} step={4}><Wait code={code} room={room} /></Card>
}
function CameraCheck({ face, test, busy, onDone }: { face: PatientRoom["face"]; test: boolean; busy: boolean; onDone: () => void }) {
  const video = useTrack("video", true, ""), audio = useTrack("audio", true, ""), how = (t: { track: MediaStreamTrack | null; failed: boolean }) => (t.track ? <Status kind="normal">Working</Status> : t.failed ? <Status kind="high">Not allowed</Status> : <Status kind="pending">Asking</Status>), ok = !!audio.track || test
  return <><h1 className={TITLE}>Check your camera</h1><div className="relative h-62 overflow-hidden rounded-[24px] bg-blue-soft">{video.track ? <Live track={video.track} mirror label="Your camera" /> : test ? <Drawn face={face} /> : <span className="absolute inset-0 flex items-center justify-center text-muted-foreground"><Icon icon={VideoOffIcon} size={36} /></span>}</div><Facts items={[{ label: "Camera", value: how(video) }, { label: "Microphone", value: how(audio) }]} />{(video.failed || audio.failed) && <Note hue="amber" icon={InfoIcon}>Your browser asked for the camera and microphone. Say yes, or allow them in the address bar, and open this page again.</Note>}<p className="text-muted-foreground">Sit facing a window or lamp, somewhere quiet.</p><Button className={BIG} disabled={busy || !ok} onClick={onDone}>Looks good</Button></>
}
function Wait({ code, room }: { code: string; room: PatientRoom }) {
  const task = useTask(), [words, setWords] = React.useState(""), [asked, setAsked] = React.useState(false)
  return <><div><h1 className={TITLE}>You are in the waiting room</h1><p className="text-muted-foreground">{room.with} will let you in. Keep this page open.</p></div><section aria-live="polite" className="rounded-[24px] bg-accent p-4.5"><b className="font-semibold">{room.late ?? room.words}</b></section><TextArea label="Anything to add before we start?" value={words} onChange={setWords} maxLength={2000} placeholder="What you want to talk about" /><Button variant="secondary" className="self-start" disabled={!words.trim() || task.busy} onClick={async () => { if (await task.run(() => tell(code, words), "Sent to your clinician")) setWords("") }}>Send</Button><div className="flex flex-wrap gap-2"><a href="tel:5550100" className="inline-flex h-11 items-center gap-2 rounded-full bg-muted pr-4.5 pl-3.5 text-sm font-semibold text-foreground no-underline outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"><Icon icon={PhoneIcon} size={18} />Call the clinic</a>{asked ? <Status kind="normal">The clinic knows you need an interpreter</Status> : <Button variant="secondary" className="h-11" disabled={task.busy} onClick={async () => { if (await task.run(() => askInterpreter(code))) setAsked(true) }}>I need an interpreter</Button>}</div><p className="text-[13px]/4.5 text-muted-foreground">If this is an emergency, hang up and call 911.</p></>
}
function OnCall({ code, room }: { code: string; room: PatientRoom }) {
  const task = useTask(), router = useRouter(), [ticket, setTicket] = React.useState<Ticket | null>(null), [mic, setMic] = React.useState(true), [cam, setCam] = React.useState(true), [words, setWords] = React.useState(""), video = useTrack("video", cam, ""), audio = useTrack("audio", mic, ""), call = useCall(ticket, video.track, audio.track), last = room.chat[room.chat.length - 1]
  React.useEffect(() => { let on = true; try { notes() } catch { /* No sound here. */ } void myTicket(code).then((t) => { if (on) setTicket(t) }, () => {}); return () => { on = false } }, [code])
  const button = "flex size-13 cursor-pointer items-center justify-center rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
  return (
    <main aria-label="Your video visit" className="flex h-dvh flex-col gap-3 bg-background p-3 text-base/6 text-foreground sm:p-4">
      <div className="flex items-center gap-2.5 px-1"><Logo /><h1 className="min-w-0 flex-1 truncate text-base/6 font-semibold">{room.with}</h1>{room.recording && <Status kind="critical">Recording</Status>}{call.line === "dropped" ? <Status kind="high">Trying to reconnect</Status> : <Status kind="normal">On the call</Status>}</div>
      <div role="group" aria-label="Video" className="relative min-h-0 flex-1 overflow-hidden rounded-[28px] bg-blue-soft">{room.shared ? <SharedView shared={room.shared} /> : call.theirs ? <Live track={call.theirs} label={room.with} /> : room.test ? <Drawn face="doctor" /> : <p className="absolute inset-0 flex items-center justify-center p-6 text-center">Your clinician’s picture shows here.</p>}{!room.shared && <NameTag>{room.with}</NameTag>}<div className="absolute top-3 right-3 h-24 w-20 overflow-hidden rounded-[18px] border-3 border-card bg-violet-surface sm:h-28 sm:w-37">{video.track ? <Live track={video.track} mirror label="You" /> : room.test && cam ? <Drawn face={room.face} /> : <span className="absolute inset-0 flex items-center justify-center text-muted-foreground"><Icon icon={VideoOffIcon} size={24} /></span>}</div>{room.caption && !room.shared && <p aria-live="polite" className="absolute bottom-14 left-1/2 w-max max-w-[84%] -translate-x-1/2 rounded-[16px] bg-foreground px-4 py-2 text-center text-background">{room.caption}</p>}</div>
      {last && <p aria-live="polite" className={cn("truncate rounded-full bg-muted px-4 py-2 text-sm", last.ours && "text-muted-foreground")}><b className="font-semibold">{last.from}:</b> {last.words}</p>}
      <form method="post" className="flex items-end gap-2" onSubmit={async (e) => { e.preventDefault(); if (words.trim() && (await task.run(() => tell(code, words)))) setWords("") }}><TextBox label="Write to your clinician" value={words} onChange={setWords} maxLength={2000} className="flex-1" /><Button type="submit" variant="secondary" disabled={!words.trim() || task.busy}>Send</Button></form>
      <div role="toolbar" aria-label="Call controls" className="flex shrink-0 justify-center gap-3 pb-[env(safe-area-inset-bottom)]"><button type="button" aria-label={mic ? "Mute" : "Unmute"} onClick={() => setMic(!mic)} className={cn(button, mic ? "border border-border bg-card" : "bg-foreground text-background")}><Icon icon={mic ? MicrophoneIcon : MicrophoneOffIcon} size={22} /></button><button type="button" aria-label={cam ? "Turn camera off" : "Turn camera on"} onClick={() => setCam(!cam)} className={cn(button, cam ? "border border-border bg-card" : "bg-foreground text-background")}><Icon icon={cam ? VideoIcon : VideoOffIcon} size={22} /></button><button type="button" aria-label="Leave the visit" onClick={async () => { if (await task.run(() => leave(code), "You left. Open the link again to come back.")) { setTicket(null); router.refresh() } }} className={cn(button, "bg-status-critical-surface text-status-critical")}><Icon icon={CallEndIcon} size={22} /></button></div>
    </main>
  )
}
