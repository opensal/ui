import * as React from "react"
import { Pressable, StyleSheet, View } from "react-native"

import { HOME_ROOM, OFFICE } from "../../shared/art/scenes"
import { DOCTOR, PATIENT } from "../../shared/art/people"
import { CaptionsIcon, MicrophoneIcon, MicrophoneOffIcon, VideoOffIcon } from "../../shared/app-icons"
import { VideoIcon, type IconShape } from "../../shared/icons"
import { CallEndIcon } from "../../shared/main-icons"
import type { CallMedia, CallPerson } from "../../shared/main/call"
import { cn } from "../lib/utils"
import { Enter, Loop } from "../motion/motion"
import { Picture } from "../motion/picture"
import { Icon, type ThemeColor } from "../ui/icon"
import { Text } from "../ui/text"

type Person = CallPerson<React.ReactNode>
type CallBase = {
  /** The person in front of you. */
  person: Person
  /** You, as the others see you. */
  self: Person
  /** What must never be missed, such as "Allergic to sulfa drugs". */
  warning?: string
  /** How long the visit has lasted, in seconds. Your app counts. */
  seconds: number
  media: CallMedia
  onMediaChange: (media: CallMedia) => void
  /** What is being said, from your captions service. */
  caption?: string
  onLeave: () => unknown
}

/** One person's video. Without one it draws a person in a room, so a screen can be built before the video works. */
function Feed({ person, width, lift = 0, office, still, className, children }: { person: Person; /** How wide the drawn person is. */ width: number; /** Raises them above whatever covers the bottom. */ lift?: number; office?: boolean; still?: boolean; className?: string; children?: React.ReactNode }) {
  const [box, setBox] = React.useState({ width: 0, height: 0 })
  return (
    <View className={cn("overflow-hidden", className)} onLayout={(e) => setBox(e.nativeEvent.layout)}>
      <View accessible role="img" aria-label={`${person.name}, on video`} style={StyleSheet.absoluteFill}>{person.video ?? <>{box.width > 0 && <Picture picture={office ? OFFICE : HOME_ROOM} width={box.width} height={box.height} fill="middle" />}<Loop name="nod" ms={5000} paused={still} className="absolute inset-x-0 bottom-0 items-center" style={{ transformOrigin: "bottom" }}><Picture picture={person.drawing ?? PATIENT} width={width} />{lift > 0 && <View className="-mt-px bg-shirt-green" style={{ width: Math.round(width * 0.9), height: lift }} />}</Loop></>}</View>
      {children}
    </View>
  )
}
/** Your own picture, small. It says so when the camera is off. */
function SelfView({ self, on, width, height, radius, home, ring = "outline-on-solid" }: { self: Person; on: boolean; width: number; height: number; radius: number; /** At home, and close to the camera. */ home?: boolean; ring?: string }) {
  return (
    <View className={cn("outline-3", ring)} style={{ width, height, borderRadius: radius }}>
      <View className="flex-1 overflow-hidden bg-stage-back" style={{ borderRadius: radius }}>{on ? <Feed person={{ ...self, name: "You", drawing: self.drawing ?? DOCTOR }} width={width * (home ? 1 : 0.62)} office={!home} still className="flex-1" /> : <View accessible role="img" aria-label="Your camera is off" className="flex-1 items-center justify-center"><Icon icon={VideoOffIcon} size={26} color="onSolid" /></View>}</View></View>
  )
}

type Look = { on: readonly [string, ThemeColor]; off: readonly [string, ThemeColor] }
const LOOK: Record<"plain" | "stage", Look> = { plain: { on: ["bg-muted", "foreground"], off: ["bg-destructive-surface", "destructive"] }, stage: { on: ["bg-on-solid", "navyInk"], off: ["bg-navy-raised", "onSolid"] } }
const CONTROLS: { key: keyof CallMedia; label: string; on: IconShape; off: IconShape }[] = [{ key: "microphone", label: "Microphone", on: MicrophoneIcon, off: MicrophoneOffIcon }, { key: "camera", label: "Camera", on: VideoIcon, off: VideoOffIcon }, { key: "captions", label: "Captions", on: CaptionsIcon, off: CaptionsIcon }]
/** Sound, picture and captions. Each says whether it is on. */
function CallControls({ media, onMediaChange, look = "plain", size = 56 }: Pick<CallBase, "media" | "onMediaChange"> & { look?: keyof typeof LOOK; size?: number }) {
  return CONTROLS.map((c) => { const on = media[c.key], [box, color] = LOOK[look][on ? "on" : "off"]; return <Pressable key={c.key} role="switch" aria-label={c.label} aria-checked={on} onPress={() => onMediaChange({ ...media, [c.key]: !on })} className={cn("items-center justify-center rounded-full active:opacity-70", box)} style={{ width: size, height: size }}><Icon icon={on ? c.on : c.off} size={22} color={color} /></Pressable> })
}
function LeaveButton({ onLeave, short, size = 56 }: { onLeave: () => unknown; short?: boolean; size?: number }) {
  return <Pressable role="button" aria-label="Leave" onPress={onLeave} className={cn("flex-row items-center justify-center gap-2 rounded-full bg-status-critical-surface active:opacity-80", !short && "pr-5.5 pl-4.5")} style={{ height: size, width: short ? size : undefined }}><Icon icon={CallEndIcon} size={short ? 24 : 22} color="onSolid" />{!short && <Text className="font-semibold text-on-solid">Leave</Text>}</Pressable>
}
function Caption({ media, caption, className, textClassName }: Pick<CallBase, "media" | "caption"> & { className?: string; textClassName?: string }) {
  return media.captions && caption ? <Enter aria-live="polite" className={className}><Text className={cn("text-center text-on-solid", textClassName)}>{`“${caption}”`}</Text></Enter> : null
}
/** What must never be missed, over the picture. */
const Warn = ({ children }: { children: string }) => <View className="h-8.5 justify-center self-start rounded-full bg-stage px-3.5"><Text className="text-sm/5.5 font-semibold text-sand">{children}</Text></View>
const LiveDot = () => <Loop name="live" aria-hidden className="size-2.25 rounded-full bg-mint" />

export { CallControls, Caption, Feed, LeaveButton, LiveDot, SelfView, Warn, type CallBase, type Person }
