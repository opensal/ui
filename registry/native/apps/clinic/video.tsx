import * as React from "react"
import { Pressable, useWindowDimensions, View } from "react-native"

import { CLINICIAN, PERSON } from "../../../shared/art/people"
import { CaptionsIcon, MicrophoneIcon, MicrophoneOffIcon, VideoOffIcon } from "../../../shared/app-icons"
import type { IconShape } from "../../../shared/icons"
import { ChevronLeftIcon, VideoIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter, Glide, Loop } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { RoundButton } from "../parts"

type ClinicVideoScreenProps = Insets & {
  clinician: string
  wait: string
  /** Before the visit, or in it. */
  live: boolean
  seconds: number
  onReady: () => void
  onEnd: () => void
  onLeave: () => void
  microphone: boolean
  onMicrophoneChange: (on: boolean) => void
  camera: boolean
  onCameraChange: (on: boolean) => void
  captions: boolean
  onCaptionsChange: (on: boolean) => void
  /** What the clinician is saying now. */
  caption?: string
  /** The two videos. Without them, drawings stand in. */
  clinicianVideo?: React.ReactNode
  yourVideo?: React.ReactNode
}

/** A waiting room where you can check your picture and sound, that turns into the visit when the clinician is there. */
function ClinicVideoScreen({ clinician, wait, live, seconds, onReady, onEnd, onLeave, microphone, onMicrophoneChange, camera, onCameraChange, captions, onCaptionsChange, caption, clinicianVideo, yourVideo, top = 0, bottom = 0 }: ClinicVideoScreenProps) {
  const { width, height } = useWindowDimensions(), short = height < 760, down = top + (short ? 175 : 259), preview = Math.max(110, height - (short ? 490 : 574)), wide = width - 40
  const drawn = (who: "clinician" | "you", scale: number) => <View className="absolute inset-x-0 bottom-0 items-center"><Glide ms={800} style={{ transformOrigin: "bottom", transform: [{ scale }] }}>{who === "clinician" ? <Loop name="nod" style={{ transformOrigin: "bottom" }}><Picture picture={CLINICIAN} width={230} origins={{ eyes: [60, 58] }} /></Loop> : <Picture picture={PERSON} width={200} origins={{ eyes: [60, 58] }} />}</Glide></View>
  return (
    <View className="flex-1 overflow-hidden bg-navy">
      <Glide ms={800} aria-label={`Video of ${clinician}`} className="absolute overflow-hidden bg-navy-raised" style={live ? { left: 0, top: 0, width, height: height - 182, borderRadius: 0, opacity: 1 } : { left: width / 2 - 40, top: top + 159, width: 80, height: 80, borderRadius: 40, opacity: short ? 0 : 1 }}>{clinicianVideo ?? drawn("clinician", live ? 1.75 : 0.36)}</Glide>
      <Glide ms={800} aria-label="Your video" className="absolute overflow-hidden rounded-[28px] bg-navy-light outline-3 outline-navy" style={live ? { left: width - 128, top: top + 65, width: 112, height: 150 } : { left: 20, top: down, width: wide, height: preview }}>{camera ? (yourVideo ?? drawn("you", live ? 0.5 : (1.05 * Math.min(270, preview)) / 270)) : <View className="absolute inset-0 items-center justify-center"><Icon icon={VideoOffIcon} size={30} color="primaryForeground" label="Your camera is off" /></View>}</Glide>
      <View className="absolute inset-x-4 flex-row items-center justify-between" style={{ top: top + 7 }}><RoundButton icon={ChevronLeftIcon} size={24} label="Leave" onPress={onLeave} className="bg-navy" color="primaryForeground" />{live && <Enter how="pop" className="h-11 flex-row items-center gap-2 rounded-full bg-navy px-4"><Loop name="live"><View className="size-2.5 rounded-full bg-mint" /></Loop><Text role="timer" className="font-semibold text-primary-foreground tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</Text></Enter>}</View>
      {!live && <Enter className="absolute inset-x-5" style={{ top: top + 65 }}><Text role="heading" className="text-center text-3xl/8.75 font-bold tracking-[-0.8px] text-primary-foreground">{clinician} is on the way</Text><Text className="mt-1.5 text-center text-navy-mist">{wait}</Text></Enter>}
      {!live && <Enter className="absolute inset-x-5 h-15 flex-row items-center gap-3.5 rounded-full bg-navy-raised px-4.5" style={{ top: down + 20 + preview }}><Text role="status" className="min-w-0 flex-1 font-semibold text-primary-foreground">{microphone ? "We can hear you" : "Your microphone is off"}</Text>{microphone && <View aria-hidden className="h-7.5 flex-row items-center gap-1">{Array.from({ length: 12 }, (_, i) => <Loop key={i} name="bars" delay={-((i * 310) % 1200)} className="h-7 w-1 rounded-full bg-mint" />)}</View>}</Enter>}
      {live && captions && caption && <Enter className="absolute inset-x-5 rounded-[24px] bg-navy px-4.5 py-3" style={{ bottom: 208 }}><Text aria-live="polite" className="text-center text-lg/6.25 font-semibold text-primary-foreground">{`“${caption}”`}</Text></Enter>}
      <View className="absolute inset-x-0 gap-4 px-5" style={{ bottom: Math.max(16, bottom) }}>
        <View className="flex-row justify-center gap-4"><Control label="Microphone" on={microphone} onChange={onMicrophoneChange} icons={[MicrophoneIcon, MicrophoneOffIcon]} /><Control label="Camera" on={camera} onChange={onCameraChange} icons={[VideoIcon, VideoOffIcon]} /><Control label="Captions" on={captions} onChange={onCaptionsChange} icons={[CaptionsIcon, CaptionsIcon]} /></View>
        <Pressable role="button" onPress={live ? onEnd : onReady} className={cn("h-12.5 items-center justify-center rounded-full active:opacity-80", live ? "bg-status-critical-surface" : "bg-primary")}><Text className="text-base/5 font-semibold text-primary-foreground">{live ? "End the visit" : "I am ready"}</Text></Pressable>
      </View>
    </View>
  )
}

function Control({ label, on, onChange, icons }: { label: string; on: boolean; onChange: (on: boolean) => void; icons: readonly [on: IconShape, off: IconShape] }) {
  return <Pressable role="switch" aria-checked={on} aria-label={label} onPress={() => onChange(!on)} className={cn("size-15.5 items-center justify-center rounded-full active:opacity-80", on ? "bg-primary-foreground" : "bg-navy-light")}><Icon icon={icons[on ? 0 : 1]} size={26} color={on ? "navyInk" : "primaryForeground"} /></Pressable>
}

export { ClinicVideoScreen, type ClinicVideoScreenProps }
