import * as React from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { CameraCheck, VideoVisit } from "@/components/opensal/patient/video-visit"
import { WaitingRoom } from "@/components/opensal/patient/waiting-room"
import { VolumeIcon } from "@/components/opensal/shared/app-icons"
import { HILLS_WIDE } from "@/components/opensal/shared/art/clinic"
import { HILLS } from "@/components/opensal/shared/art/scenery"
import { CalendarIcon, EditIcon, LockIcon, MessageIcon } from "@/components/opensal/shared/icons"
import { WifiIcon } from "@/components/opensal/shared/main-icons"
import type { CallMedia } from "@/components/opensal/shared/main/call"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import { useApp } from "@/lib/app"
import { go, toRoot } from "@/lib/go"
import { useOnline } from "@/lib/online"
import { useAsk } from "@/lib/use-ask"
import { Answer, Chips, drawingOf, drawn, List, Note, Page, Press, Row, Section, SwitchRow, Two, useSize } from "./parts"
import { Jot } from "./sheets"

/*
 * THE VIDEO VISIT. The pictures are drawings until you connect a video service: give `video` to CameraCheck and VideoVisit, join your room in `join`, and set `ready` when the clinician lets them in.
 * Nobody records here. If your service can, ask them first and show it on the screen.
 */
let media: CallMedia = { microphone: true, camera: true, captions: true }
const useMedia = () => { const [now, set] = React.useState(media); return [now, (to: CallMedia) => { media = to; set(to) }] as const }
const firstName = (doctor: string) => doctor.split(" ").slice(0, 2).join(" ")

export function Camera({ id }: { id: string }) {
  const { person } = useApp(), [on, setOn] = useMedia(), online = useOnline()
  return (
    <Page title="Check your video" from={`/visit/${id}`} footer={<Press onPress={() => go(`/visit/${id}/waiting`)}>Go to the waiting room</Press>}><Two side={<>
      <List><SwitchRow title="Camera" on={on.camera} onChange={(camera) => setOn({ ...on, camera })} /><SwitchRow title="Microphone" on={on.microphone} onChange={(microphone) => setOn({ ...on, microphone })} /><Row icon={VolumeIcon} hue="green" title="Play a test sound" onPress={() => toast.info("Playing a sound")} /><Row icon={WifiIcon} hue="teal" title={online ? "Your connection is good" : "No connection right now"} /></List>
      <Note icon={LockIcon} title="Find a quiet, private place">Nobody records the call.</Note></>}><CameraCheck self={{ id: "me", name: person.name, drawing: drawingOf(person) }} on={on.camera} /></Two></Page>
  )
}
export function Waiting({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), { jot } = useApp(), { top, bottom } = useSafeAreaInsets(), [writing, setWriting] = React.useState(false), v = ask.data
  if (!v) return <Page title="Waiting room" from={`/visit/${id}`}><Answer ask={ask}>{() => null}</Answer></Page>
  return <><WaitingRoom top={top} bottom={bottom} title={`${firstName(v.with.name)} is getting ready`} detail="You are next. Keep this open." picture={(w) => drawn(v.with, w)} ready onJoin={() => go(`/visit/${id}/call`)} onLeave={() => { toRoot("/visits"); go(`/visit/${id}`) }}><List><Row icon={EditIcon} title="Write down your questions" detail={jot || "So you do not forget"} onPress={() => setWriting(true)} /></List></WaitingRoom>{writing && <Jot open onClose={() => setWriting(false)} />}</>
}
export function Call({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), { person } = useApp(), { top, bottom } = useSafeAreaInsets(), [on, setOn] = useMedia(), [seconds, setSeconds] = React.useState(0), [writing, setWriting] = React.useState(false), v = ask.data
  React.useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t) }, [])
  if (!v) return <Page title="Video visit" from={`/visit/${id}`}><Answer ask={ask}>{() => null}</Answer></Page>
  return <><VideoVisit top={top} bottom={bottom} person={{ id: v.with.id, name: v.with.name, drawing: drawingOf(v.with) }} self={{ id: "me", name: person.name, drawing: drawingOf(person) }} seconds={seconds} media={on} onMediaChange={setOn} caption="How has your blood pressure been at home?" onNotes={() => setWriting(true)} onLeave={() => { toRoot("/visits"); go(`/visit/${id}/ended`) }} />{writing && <Jot open onClose={() => setWriting(false)} />}</>
}
export function Ended({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), { newRequest, setLetter } = useApp(), { tablet } = useSize(), [how, setHow] = React.useState<string | null>(null)
  return (
    <Page title="Visit finished" narrow="read" onBack={() => toRoot("/")} footer={<Press onPress={() => toRoot("/")}>Done</Press>}><Answer ask={ask}>{(v) => <>
      <DoneBanner picture={HILLS} wide={HILLS_WIDE} sceneClassName={tablet ? "rounded-panel" : "-mx-4"} title="That is everything">{`${firstName(v.with.name)} writes your summary today. We tell you when it is ready.`}</DoneBanner>
      <Section title="How was the sound and picture?"><Chips one label="Sound and picture" options={["Good", "Okay", "Bad"]} on={(x) => x === how} onPress={(x) => { setHow(x); toast.success("Thank you") }} /></Section>
      <List><Row icon={CalendarIcon} title="Book a follow-up" onPress={() => { newRequest({ why: "Follow-up", way: v.way }); go("/request") }} /><Row icon={MessageIcon} hue="violet" title="I forgot to ask something" onPress={() => { setLetter({ to: "doctor", text: "" }); go("/new-message") }} /></List>
    </>}</Answer></Page>
  )
}
