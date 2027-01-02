"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { CaptionsIcon, MicrophoneIcon, MicrophoneOffIcon, VideoOffIcon } from "../../shared/app-icons"
import { NoteIcon, VideoIcon, type IconShape } from "../../shared/icons"
import { CallEndIcon } from "../../shared/main-icons"
import { callTime, type CallMedia } from "../../shared/main/call"
import { cn } from "../lib/utils"
import { Caption, Feed, SelfView, type Person } from "../main/call-parts"
import { FOCUS } from "../staff/parts"
import { Icon } from "../ui/icon"

type VideoVisitProps = Omit<React.ComponentProps<"section">, "children" | "hidden"> & { /** The clinician. */ person: Person; self: Person; seconds: number; media: CallMedia; onMediaChange: (media: CallMedia) => void; /** What is being said, from your captions service. */ caption?: string; /** Their own questions, to look at while they talk. */ onNotes?: () => unknown; onLeave: () => unknown }

function Control({ icon, label, on, leave, pressed, onPress }: { icon: IconShape; label: string; on?: boolean; leave?: boolean; pressed?: boolean; onPress: () => unknown }) {
  return <ButtonPrimitive type="button" aria-pressed={pressed} data-agent-confirm={leave ? "Ends your side of the visit" : undefined} onClick={() => void onPress()} className={cn("flex min-w-15 cursor-pointer flex-col items-center gap-1 rounded-inset text-[13px]/4.5", FOCUS)}><span className={cn("flex size-13.5 items-center justify-center rounded-full bg-navy-raised", on && "bg-on-solid text-navy-ink", leave && "bg-status-critical-surface")}><Icon icon={icon} size={22} /></span>{label}</ButtonPrimitive>
}

/** A video visit, for the patient: the clinician large, and five buttons that say what they are. */
function VideoVisit({ person, self, seconds, media, onMediaChange, caption, onNotes, onLeave, className, ...props }: VideoVisitProps) {
  const set = (k: keyof CallMedia) => () => onMediaChange({ ...media, [k]: !media[k] })
  return (
    <section aria-label={`Video visit with ${person.name}`} {...props} className={cn("flex min-h-170 w-full min-w-0 flex-col bg-stage text-base/5.5 text-on-solid", className)}>
      <div className="relative flex min-h-0 flex-1 flex-col"><Feed person={person} office width={360} className="relative flex-1" /><div className="absolute top-4 right-4"><SelfView home self={self} on={media.camera} width={104} height={138} /></div><Caption media={media} caption={caption} className="absolute inset-x-4 bottom-2.5 mx-auto max-w-152 rounded-inset bg-stage px-3.5 py-2.5 text-center" /></div>
      <div className="pt-3 text-center"><h1 className="font-semibold">{person.name}</h1><p className="text-navy-mist tabular-nums">{callTime(seconds)}</p></div>
      <div className="flex justify-center gap-2 px-2 pt-3.5 pb-5.5 max-[22rem]:gap-0">
        <Control icon={media.microphone ? MicrophoneIcon : MicrophoneOffIcon} label={media.microphone ? "Sound on" : "Muted"} on={media.microphone} pressed={media.microphone} onPress={set("microphone")} />
        <Control icon={media.camera ? VideoIcon : VideoOffIcon} label={media.camera ? "Camera on" : "Camera off"} on={media.camera} pressed={media.camera} onPress={set("camera")} />
        <Control icon={CaptionsIcon} label="Captions" on={media.captions} pressed={media.captions} onPress={set("captions")} />
        {onNotes && <Control icon={NoteIcon} label="Notes" onPress={onNotes} />}<Control icon={CallEndIcon} label="Leave" leave onPress={onLeave} />
      </div>
    </section>
  )
}

/** What the clinician will see, before the visit starts. */
function CameraCheck({ self, on, className }: { self: Person; on: boolean; className?: string }) {
  return <div className={cn("relative h-75 w-full overflow-hidden rounded-panel bg-stage text-base/5.5 text-on-solid", className)}>{on ? <Feed person={self} width={220} className="relative size-full" /> : <p className="flex h-full items-center justify-center gap-2"><Icon icon={VideoOffIcon} size={20} />Your camera is off</p>}</div>
}

export { CameraCheck, VideoVisit, type VideoVisitProps }
