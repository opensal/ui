import { View } from "react-native"

import { CheckIcon, EditIcon } from "../../shared/icons"
import { PauseIcon, SparklesIcon } from "../../shared/app-icons"
import { MicrophoneIcon, StopIcon } from "../../shared/staff-icons"
import { bars, DICTATION_WORDS, seconds, type DictatedPart, type DictationState } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Spinner } from "../ui/spinner"
import { Text } from "../ui/text"
import { Textarea } from "../ui/textarea"
import { useRoom } from "./parts"

type DictationProps = {
  /** Whose visit it is. */
  name: string
  state: DictationState
  /** They said yes to being recorded. Until then nothing can start. */
  agreed: boolean
  /** Keep who asked and when, on your server. */
  onAgree?: () => unknown
  /** How long it has listened, in seconds. */
  time?: number
  /** How loud it was, oldest first, from 0 to 1. Your recorder gives them. */
  levels?: readonly number[]
  /** The last words that were heard. */
  heard?: string
  /** The note so far. */
  parts?: DictatedPart[]
  onStart?: () => unknown
  onPause?: () => unknown
  onStop?: () => unknown
  onChange?: (id: string, text: string) => void
  /** They read a part the software wrote. Take its `written` away. */
  onRead?: (id: string) => unknown
  /** The part the next words go into, when your speech service gives words and doesn't sort them. */
  into?: string
  /** They chose another part for the next words. */
  onInto?: (id: string) => unknown
  /** They would rather type. */
  onType?: () => unknown
  /** "The microphone is off for this app." */
  error?: string
  className?: string
}

/** Listening to a visit and writing the note from it. It always says whether it hears anything, starts only after a yes, and marks what software wrote until a person has read it. */
function Dictation({ name, state, agreed, onAgree, time = 0, levels = [], heard, parts = [], onStart, onPause, onStop, onChange, onRead, into, onInto, onType, error, className }: DictationProps) {
  const [room, measure] = useRoom(), wide = room >= 744, on = state === "listening", busy = state === "writing", unread = parts.filter((p) => p.written && p.text.trim()).length, soft = !on && "bg-card"
  return (
    <View onLayout={measure} className={cn("gap-4", wide && "flex-row items-start", className)}>
      <View className={cn("gap-3.5 rounded-panel p-4.5", on ? "bg-violet-surface" : "bg-muted", wide && "w-[42%]")}>
        <View className="flex-row flex-wrap items-center justify-between gap-2"><View className="min-w-0 shrink flex-row items-center gap-2">{on ? <View aria-hidden className="size-2.5 rounded-full bg-destructive" /> : busy ? <Spinner /> : null}<Text role="heading" aria-live="polite" className={cn("shrink font-semibold", on && "text-violet-foreground")}>{DICTATION_WORDS[state]}</Text></View>{(time > 0 || on) && <Text aria-label={`Recorded for ${seconds(time)}`} className="font-semibold">{seconds(time)}</Text>}</View>
        <View aria-hidden className="h-14 flex-row items-center gap-[3px] overflow-hidden">{bars(on ? levels : [], room < 340 ? 28 : 40).map((v, i) => <View key={i} className={cn("flex-1 rounded-full", on ? "bg-violet" : "bg-border-strong")} style={{ height: Math.max(4, v * 56) }} />)}</View>
        {heard && <Text>{`“${heard}”`}</Text>}
        {!agreed && state === "ready" && <View className="items-start gap-2.5 rounded-inset bg-card p-3.5"><Text>{`Ask ${name} first. Say that software listens and writes the note, and that they can say no.`}</Text><Button personOnly variant="secondary" className="h-11" onPress={onAgree}>{`${name} said yes`}</Button></View>}
        {error && <Alert variant="destructive">{error}</Alert>}
        <View className="flex-row flex-wrap gap-2">
          {(state === "ready" || state === "paused") && <Button size="lg" personOnly disabled={!agreed} className="grow" onPress={onStart}><Icon icon={MicrophoneIcon} size={20} color={agreed ? "primaryForeground" : "mutedForeground"} />{state === "paused" ? "Go on" : "Start listening"}</Button>}
          {on && onPause && <Button size="lg" variant="ghost" className="bg-card" onPress={onPause}><Icon icon={PauseIcon} size={20} />Pause</Button>}
          {(on || state === "paused") && <Button size="lg" variant={on ? "default" : "ghost"} className={cn("grow", soft)} onPress={onStop}><Icon icon={StopIcon} size={20} color={on ? "primaryForeground" : "foreground"} />Stop and read it</Button>}
          {onType && !busy && state !== "done" && <Button size="lg" variant="ghost" className={cn(room < 420 && "w-full", state !== "ready" && "bg-card")} onPress={onType}><Icon icon={EditIcon} size={20} />Type instead</Button>}
        </View>
      </View>
      <View className={cn("gap-2.5", wide && "min-w-0 flex-1")}>
        <View className="flex-row flex-wrap items-baseline justify-between gap-x-3"><Text role="heading" className="text-lg/6 font-semibold">{state === "done" ? "The note" : "Written so far"}</Text>{unread > 0 && <Text className="text-sm/5 text-muted-foreground">{`${unread} ${unread === 1 ? "part" : "parts"} to read`}</Text>}</View>
        {!parts.length && <Text className="rounded-card border border-dashed border-border-strong px-4 py-7 text-center text-muted-foreground">The note shows here while you talk.</Text>}
        {parts.map((p) => { const marked = p.written && !!p.text.trim(); return (
          <View key={p.id} className="gap-1 rounded-card border border-border bg-card p-1.5">
            <View className="min-h-9 flex-row flex-wrap items-center justify-between gap-x-2 px-2.5 pt-1"><Text className="text-sm/5 font-semibold text-muted-foreground">{p.title}</Text>{marked && <View className="min-h-6 flex-row items-center gap-1 rounded-full bg-violet-surface px-2.5"><Icon icon={SparklesIcon} size={14} color="violetForeground" /><Text className="text-[13px]/4.5 font-semibold text-violet-foreground">Written by AI, read it</Text></View>}</View>
            {onInto && !busy && state !== "done" && <Button variant="ghost" personOnly aria-selected={p.id === into} aria-label={`${p.id === into ? "Your words go here" : "Put my words here"}: ${p.title}`} className="h-11 self-start px-2.5" onPress={() => onInto(p.id)}>{p.id === into ? <><Icon icon={MicrophoneIcon} color="accentForeground" /><Text className="text-accent-foreground">Your words go here</Text></> : "Put my words here"}</Button>}
            {onChange ? <Textarea aria-label={p.title} value={p.text} placeholder="Nothing yet" scrollEnabled={false} onChangeText={(t) => onChange(p.id, t)} className="min-h-11 rounded-[18px] border-transparent px-2.5 py-1.5 web:field-sizing-content web:resize-none" /> : <Text className={cn("px-2.5 pb-2", !p.text && "text-muted-foreground")}>{p.text || "Nothing yet"}</Text>}
            {marked && onRead && !on && !busy && <Button variant="ghost" personOnly className="h-11 self-start" aria-label={`I read it: ${p.title}`} onPress={() => onRead(p.id)}><Icon icon={CheckIcon} color="accentForeground" /><Text className="text-accent-foreground">I read it</Text></Button>}
          </View>
        ) })}
      </View>
    </View>
  )
}

export { Dictation, type DictationProps }
