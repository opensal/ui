import * as React from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { HILLS_WIDE } from "@/components/opensal/shared/art/clinic"
import { HILLS } from "@/components/opensal/shared/art/scenery"
import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { CameraCheck, VideoVisit } from "@/components/opensal/patient/video-visit"
import { WaitingRoom } from "@/components/opensal/patient/waiting-room"
import { VolumeIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, CapsuleIcon, EditIcon, LockIcon, MessageIcon } from "@/components/opensal/shared/icons"
import { WifiIcon } from "@/components/opensal/shared/main-icons"
import type { CallMedia } from "@/components/opensal/shared/main/call"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import { emptyDraft, useApp } from "@/lib/app"
import { formatTime } from "@/lib/days"
import { go, toRoot } from "@/lib/go"
import { useOnline } from "@/lib/online"
import { useAsk } from "@/lib/use-ask"
import { Answer, Chips, drawn, drawingOf, List, Note, Page, Press, Row, Section, SwitchRow, Two, useSize } from "./parts"
import { Jot } from "./sheets"

/*
 * THE VIDEO VISIT. The pictures are drawings until you connect a video service: give `video` to CameraCheck and VideoVisit, join your room in `join`, and set `ready` when the clinician lets them in.
 * Nobody records here. If your service can, ask them first and show it on the screen.
 */
let media: CallMedia = { microphone: true, camera: true, captions: true }
const useMedia = () => { const [now, set] = React.useState(media); return [now, (to: CallMedia) => { media = to; set(to) }] as const }
const firstName = (doctor: string) => doctor.split(" ").slice(0, 2).join(" ")

export function Camera({ id }: { id: string }) {
  const { profile } = useApp(), [on, setOn] = useMedia(), [heard, setHeard] = React.useState(false), online = useOnline(), me = profile.people.find((p) => p.me) ?? profile.people[0]
  return (
    <Page title="Check your video" from={`/visit/${id}`} footer={<Press onPress={() => go(`/visit/${id}/waiting`)}>Go to the waiting room</Press>}><Two side={<>
      <List><SwitchRow title="Camera" detail={on.camera ? "On. You can see yourself" : "Off"} on={on.camera} onChange={(camera) => setOn({ ...on, camera })} /><SwitchRow title="Microphone" detail={on.microphone ? "On. We can hear you" : "Off"} on={on.microphone} onChange={(microphone) => setOn({ ...on, microphone })} /><Row icon={VolumeIcon} hue="green" title="Play a test sound" detail={heard ? "Played. Did you hear it?" : "Check that you can hear"} onPress={() => { setHeard(true); toast.info("Playing a sound") }} /><Row icon={WifiIcon} hue="teal" title={online ? "Your connection is good" : "No connection right now"} /></List>
      <Note icon={LockIcon} title="Find a quiet, private place">Nobody records the call.</Note></>}><CameraCheck self={{ id: "me", name: me.name, drawing: drawingOf(me) }} on={on.camera} /></Two></Page>
  )
}
export function Waiting({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), { jot } = useApp(), { top, bottom } = useSafeAreaInsets(), [writing, setWriting] = React.useState(false), v = ask.data
  if (!v) return <Page title="Waiting room" from={`/visit/${id}`}><Answer ask={ask}>{() => null}</Answer></Page>
  return <><WaitingRoom top={top} bottom={bottom} title={`${firstName(v.doctor.name)} is getting ready`} detail={`Your visit is at ${formatTime(v.time)}. You are next. Keep this open.`} picture={(w) => drawn(v.doctor, w)} ready onJoin={() => go(`/visit/${id}/call`)} onLeave={() => { toRoot("/visits"); go(`/visit/${id}`) }}><List><Row icon={EditIcon} title="Write down your questions" detail={jot || "So you do not forget"} onPress={() => setWriting(true)} /><Row icon={MessageIcon} hue="violet" title="Tell the clinic something" onPress={() => go("/ask")} /></List></WaitingRoom>{writing && <Jot open onClose={() => setWriting(false)} />}</>
}
export function Call({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), { profile } = useApp(), { top, bottom } = useSafeAreaInsets(), [on, setOn] = useMedia(), [seconds, setSeconds] = React.useState(0), [writing, setWriting] = React.useState(false), v = ask.data, me = profile.people.find((p) => p.me) ?? profile.people[0]
  React.useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t) }, [])
  if (!v) return <Page title="Video visit" from={`/visit/${id}`}><Answer ask={ask}>{() => null}</Answer></Page>
  return <><VideoVisit top={top} bottom={bottom} person={{ id: v.doctor.id, name: v.doctor.name, drawing: drawingOf(v.doctor) }} self={{ id: "me", name: me.name, drawing: drawingOf(me) }} seconds={seconds} media={on} onMediaChange={setOn} caption="Hello Rowan. Can you show me the rash?" onNotes={() => setWriting(true)} onLeave={() => { toRoot("/visits"); go(`/visit/${id}/ended`) }} />{writing && <Jot open onClose={() => setWriting(false)} />}</>
}
export function Ended({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), { setDraft } = useApp(), { tablet } = useSize(), [how, setHow] = React.useState<string | null>(null)
  return (
    <Page title="Visit finished" narrow="read" onBack={() => toRoot("/")} footer={<Press onPress={() => toRoot("/")}>Done</Press>}><Answer ask={ask}>{(v) => <>
      <DoneBanner picture={HILLS} wide={HILLS_WIDE} sceneClassName={tablet ? "rounded-panel" : "-mx-4"} title="That is everything">{`${firstName(v.doctor.name)} writes your summary today. We tell you when it is ready.`}</DoneBanner>
      <List><Row icon={CapsuleIcon} title="New cream sent to your pharmacy" detail="Example Pharmacy, ready after 4:00 PM" /><Row icon={CalendarIcon} hue="violet" title="Book a follow-up" detail={`${firstName(v.doctor.name)} suggests 4 weeks`} onPress={() => { setDraft({ ...emptyDraft(v.doctor.id), kind: "follow", way: v.way }); go("/book/time") }} /></List>
      <Section title="How was the sound and picture?"><View><Chips one label="Sound and picture" options={["Good", "Okay", "Bad"]} on={(x) => x === how} onPress={(x) => { setHow(x); toast.success("Thank you") }} /></View></Section>
    </>}</Answer></Page>
  )
}
