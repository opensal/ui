import { Pressable, View } from "react-native"

import { CaptionsIcon, MicrophoneIcon, MicrophoneOffIcon, VideoOffIcon } from "../../shared/app-icons"
import { NoteIcon, VideoIcon, type IconShape } from "../../shared/icons"
import { CallEndIcon } from "../../shared/main-icons"
import { callTime, type CallMedia } from "../../shared/main/call"
import { cn } from "../lib/utils"
import { Caption, Feed, SelfView, type Person } from "../main/call-parts"
import { useRoom } from "../staff/parts"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"

type VideoVisitProps = Insets & { /** The clinician. */ person: Person; self: Person; seconds: number; media: CallMedia; onMediaChange: (media: CallMedia) => void; /** What is being said, from your captions service. */ caption?: string; /** Their own questions, to look at while they talk. */ onNotes?: () => unknown; onLeave: () => unknown }

function Control({ icon, label, on, leave, onPress, pressed }: { icon: IconShape; label: string; on?: boolean; leave?: boolean; pressed?: boolean; onPress: () => unknown }) {
  return <Pressable role="button" aria-label={label} aria-pressed={pressed} accessibilityState={pressed === undefined ? undefined : { selected: pressed }} onPress={() => void onPress()} className="min-w-0 max-w-18.5 flex-1 items-center gap-1 active:opacity-75"><View className={cn("size-13.5 items-center justify-center rounded-full bg-navy-raised", on && "bg-on-solid", leave && "bg-status-critical-surface")}><Icon icon={icon} size={22} color={on ? "navyInk" : "onSolid"} /></View><Text className="text-center text-[13px]/4.5 text-on-solid">{label}</Text></Pressable>
}

/** A video visit, for the patient: the clinician large, and five buttons that say what they are. */
function VideoVisit({ person, self, seconds, media, onMediaChange, caption, onNotes, onLeave, top = 0, bottom = 0 }: VideoVisitProps) {
  const [room, measure] = useRoom(), wide = room >= 700, set = (k: keyof CallMedia) => () => onMediaChange({ ...media, [k]: !media[k] })
  return (
    <View onLayout={measure} className="flex-1 bg-stage">
      <Feed person={person} office width={Math.min(room * 0.96, 480)} className="flex-1">
        <View className="absolute right-4" style={{ top: top + 16 }}><SelfView home self={self} on={media.camera} width={wide ? 150 : 104} height={wide ? 196 : 138} radius={20} /></View>
        <Caption media={media} caption={caption} className="absolute inset-x-4 bottom-2.5 mx-auto max-w-152 rounded-inset bg-stage px-3.5 py-2.5" />
      </Feed>
      <View className="items-center pt-3"><Text role="heading" className="font-semibold text-on-solid">{person.name}</Text><Text className="text-navy-mist tabular-nums">{callTime(seconds)}</Text></View>
      <View className="flex-row justify-center px-1 pt-3.5" style={{ paddingBottom: Math.max(22, bottom + 8) }}>
        <Control icon={media.microphone ? MicrophoneIcon : MicrophoneOffIcon} label={media.microphone ? "Sound on" : "Muted"} on={media.microphone} pressed={media.microphone} onPress={set("microphone")} />
        <Control icon={media.camera ? VideoIcon : VideoOffIcon} label={media.camera ? "Camera on" : "Camera off"} on={media.camera} pressed={media.camera} onPress={set("camera")} />
        <Control icon={CaptionsIcon} label="Captions" on={media.captions} pressed={media.captions} onPress={set("captions")} />
        {onNotes && <Control icon={NoteIcon} label="Notes" onPress={onNotes} />}<Control icon={CallEndIcon} label="Leave" leave onPress={onLeave} />
      </View>
    </View>
  )
}

/** What the clinician will see, before the visit starts. */
function CameraCheck({ self, on, className }: { self: Person; on: boolean; className?: string }) {
  const [room, measure] = useRoom()
  return <View onLayout={measure} className={cn("h-75 overflow-hidden rounded-panel bg-stage", className)}>{on ? <Feed person={self} width={Math.min(236, room * 0.66)} className="flex-1" /> : <View className="flex-1 flex-row items-center justify-center gap-2"><Icon icon={VideoOffIcon} size={20} color="onSolid" /><Text className="text-on-solid">Your camera is off</Text></View>}</View>
}

export { CameraCheck, VideoVisit, type VideoVisitProps }
