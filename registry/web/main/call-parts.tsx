"use client"

import * as React from "react"

import { HOME_ROOM, OFFICE } from "../../shared/art/scenes"
import { PATIENT } from "../../shared/art/people"
import { CaptionsIcon, MicrophoneIcon, MicrophoneOffIcon, VideoOffIcon } from "../../shared/app-icons"
import { VideoIcon, type IconShape } from "../../shared/icons"
import { CallEndIcon } from "../../shared/main-icons"
import type { CallMedia, CallPerson } from "../../shared/main/call"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Picture, Press, RING, RISE, useLoop } from "./parts"

type Person = CallPerson<React.ReactNode>
type CallBase = {
  /** The person in front of you. */
  person: Person
  /** You, as the others see you. */
  self: Person
  /** What must never be missed, such as "Allergic to sulfa drugs". It stays in view on every size. */
  warning?: string
  /** How long the visit has lasted, in seconds. Your app counts. */
  seconds: number
  media: CallMedia
  onMediaChange: (media: CallMedia) => void
  /** What is being said, from your captions service. */
  caption?: string
  onBack: () => void
  onLeave: () => unknown
}

const NOD = [{ transform: "none", offset: 0 }, { transform: "none", offset: 0.6 }, { transform: "rotate(1.5deg)", offset: 0.75 }, { transform: "none", offset: 1 }]
/** One person's video. Without one it draws a person in a room, so a screen can be built before the video works. */
function Feed({ person, width, lift = 0, office, still, className, children }: { person: Person; /** How wide the drawn person is. */ width: number; /** Raises them above whatever covers the bottom. */ lift?: number; office?: boolean; still?: boolean; className?: string; children?: React.ReactNode }) {
  const ref = useLoop<HTMLDivElement>(NOD, 5000, !still)
  return (
    <div role="img" aria-label={`${person.name}, on video`} className={cn("overflow-hidden [&_video]:absolute [&_video]:inset-0 [&_video]:size-full [&_video]:object-cover", className)}>
      {person.video ?? <><Picture picture={office ? OFFICE : HOME_ROOM} fill /><div ref={ref} className="absolute inset-x-0 bottom-0 flex origin-bottom flex-col items-center"><Picture picture={person.drawing ?? PATIENT} width={width} height={Math.round((width * 130) / 120)} />{lift > 0 && <div className="-mt-px bg-shirt-green" style={{ width: Math.round(width * 0.9), height: lift }} />}</div></>}
      {children}
    </div>
  )
}
/** Your own picture, small. It says so when the camera is off. */
function SelfView({ self, on, width, height, home, ring = "outline-on-solid", className }: { self: Person; on: boolean; width: number | string; height: number; /** At home, and close to the camera. */ home?: boolean; ring?: string; className?: string }) {
  return <div className={cn("relative overflow-hidden rounded-[20px] bg-stage-back outline-3", ring, className)} style={{ width, height }}>{on ? <Feed person={{ ...self, name: "You" }} width={typeof width === "number" ? width * (home ? 1 : 0.62) : 143.84} office={!home} still className="relative size-full" /> : <span role="img" aria-label="Your camera is off" className="absolute inset-0 flex items-center justify-center text-on-solid"><Icon icon={VideoOffIcon} size={26} /></span>}</div>
}

/** 56 pixels, or a little less on the narrowest phones so nothing touches. */
const THUMB = "min(56px, 15cqw)"
const LOOK = { plain: { on: "bg-muted text-foreground hover:bg-border", off: "bg-destructive-surface text-destructive" }, stage: { on: "bg-on-solid text-navy-ink", off: "bg-navy-raised text-on-solid" } }
const CONTROLS: { key: keyof CallMedia; label: string; on: IconShape; off: IconShape }[] = [{ key: "microphone", label: "Microphone", on: MicrophoneIcon, off: MicrophoneOffIcon }, { key: "camera", label: "Camera", on: VideoIcon, off: VideoOffIcon }, { key: "captions", label: "Captions", on: CaptionsIcon, off: CaptionsIcon }]
/** Sound, picture and captions. Each says whether it is on. */
function CallControls({ media, onMediaChange, look = "plain", size = 52 }: Pick<CallBase, "media" | "onMediaChange"> & { look?: keyof typeof LOOK; size?: number | string }) {
  return CONTROLS.map((c) => { const on = media[c.key]; return <Press key={c.key} aria-label={c.label} aria-pressed={on} title={`${c.label} ${on ? "on" : "off"}`} onClick={() => onMediaChange({ ...media, [c.key]: !on })} style={{ width: size, height: size }} className={cn("flex shrink-0 cursor-pointer items-center justify-center rounded-full", RING, LOOK[look][on ? "on" : "off"])}><Icon icon={on ? c.on : c.off} size={22} /></Press> })
}
function LeaveButton({ onLeave, size = 52, short }: { onLeave: () => unknown; size?: number | string; short?: boolean }) {
  return <Press aria-label={short ? "Leave" : undefined} agentConfirm="Ends your side of the visit" onClick={onLeave} style={{ height: size, width: short ? size : undefined }} className={cn("flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-status-critical-surface font-semibold text-on-solid", !short && "pr-5.5 pl-4.5", RING)}><Icon icon={CallEndIcon} size={short ? 24 : 22} />{!short && "Leave"}</Press>
}
function Caption({ media, caption, className }: Pick<CallBase, "media" | "caption"> & { className?: string }) {
  return media.captions && caption ? <p aria-live="polite" className={cn(RISE, className)}>{`“${caption}”`}</p> : null
}
/** A dot that shows the visit is running. */
function LiveDot({ className }: { className?: string }) {
  const ref = useLoop<HTMLSpanElement>([{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], 1600)
  return <span ref={ref} aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full bg-green", className)} />
}

export { CallControls, Caption, Feed, LeaveButton, LiveDot, SelfView, THUMB, type CallBase, type Person }
