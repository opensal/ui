import * as React from "react"
import { TextInput, useWindowDimensions, View } from "react-native"

import { SparklesIcon } from "../../shared/app-icons"
import { callTime, type CallFact, type HeardLine, type NotePart } from "../../shared/main/call"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Enter } from "../motion/motion"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"
import { CallControls, Feed, LeaveButton, LiveDot, SelfView, Warn, type CallBase } from "./call-parts"
import { Frame, PillButton, type Insets } from "./parts"

type CallNoteScreenProps = Insets & Omit<CallBase, "caption"> & {
  /** The part of the note you write in. */
  note: NotePart
  onNoteChange: (text: string) => void
  heard: HeardLine[]
  /** Called only when a person has read the line and added it. */
  onAddHeard: (line: HeardLine) => unknown
  facts: CallFact[]
}

/** The clinician's phone in a video visit: the patient above, and what was heard, the chart or the note below. */
function CallNoteScreen({ top = 0, bottom = 0, person, self, warning, seconds, media, onMediaChange, onLeave, note, onNoteChange, heard, onAddHeard, facts }: CallNoteScreenProps) {
  const [show, setShow] = React.useState<"heard" | "chart" | "note">("heard"), tall = useWindowDimensions().height
  return (
    <Frame contentClassName="pt-3.5"
      head={<View className="shrink-0" style={{ height: Math.min(372, Math.max(240, Math.round(tall * 0.4409))) }}><Feed person={person} width={262} className="absolute inset-0" />
        <View className="absolute inset-x-4 flex-row items-start justify-between" style={{ top: top + 5 }}><View className="gap-2"><View className="h-10 flex-row items-center gap-2 self-start rounded-full bg-stage px-3.5"><LiveDot /><Text role="heading" className="font-semibold text-primary-foreground tabular-nums">{person.name} {callTime(seconds)}</Text></View>{!!warning && <Warn>{warning}</Warn>}</View><SelfView self={self} on={media.camera} width={74} height={96} radius={18} /></View></View>}
      foot={<View className="w-full max-w-120 shrink-0 flex-row items-center justify-between self-center px-5 pt-3" style={{ paddingBottom: Math.max(16, bottom + 2) }}><CallControls media={media} onMediaChange={onMediaChange} /><LeaveButton onLeave={onLeave} /></View>}>
      <Segmented aria-label="Show" value={show} onValueChange={setShow} options={[{ value: "heard", label: "Heard" }, { value: "chart", label: "Chart" }, { value: "note", label: "Note" }]} />
      {show === "heard" ? <Enter className="rounded-[24px] bg-violet-surface px-4 pt-3.5 pb-1"><View className="flex-row items-center gap-2"><Icon icon={SparklesIcon} color="violetForeground" /><Text role="heading" className="font-semibold text-violet-foreground">Heard in the call</Text></View><Text className="mt-0.5 mb-2 text-[13px]/4.5">Written by AI. Add only what is right.</Text>
        {heard.map((h) => <View key={h.id} className="min-h-13.25 flex-row items-center gap-2 border-t border-violet-soft"><Text className="min-w-0 flex-1">{h.text}</Text>{h.added ? <Status kind="normal" className="self-center">Added</Status> : <PillButton aria-label={`Add to your note: ${h.text}`} onPress={() => onAddHeard(h)} className="h-11 px-3" textClassName="text-violet-foreground">Add</PillButton>}</View>)}</Enter>
        : show === "chart" ? <Enter className="rounded-[24px] border border-border bg-card px-4 py-1.5">{facts.map((f) => <View key={f.id} className="min-h-12.75 flex-row items-center justify-between gap-3 border-t border-border"><Text className="text-muted-foreground">{f.label}</Text><View className="shrink flex-row items-center gap-2"><Text className="shrink font-semibold">{f.value}</Text>{f.status && <Status kind={f.status.kind} className="self-center">{f.status.label}</Status>}</View></View>)}</Enter>
          : <TextInput multiline textAlignVertical="top" accessibilityLabel={note.label} value={note.text} onChangeText={onNoteChange} className={cn("min-h-44 grow rounded-[24px] border border-border bg-card p-4 font-sans text-[17px]/6.25 text-foreground tabular-nums focus:border-ring")} />}
    </Frame>
  )
}

export { CallNoteScreen, type CallNoteScreenProps }
