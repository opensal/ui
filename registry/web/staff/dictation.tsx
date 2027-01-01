"use client"

import * as React from "react"

import { CheckIcon, EditIcon } from "../../shared/icons"
import { PauseIcon, SparklesIcon } from "../../shared/app-icons"
import { MicrophoneIcon, StopIcon } from "../../shared/staff-icons"
import { bars, DICTATION_WORDS, seconds, type DictatedPart, type DictationState } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { inputStyle } from "../ui/field"
import { Icon } from "../ui/icon"
import { Spinner } from "../ui/spinner"
import { FOCUS } from "./parts"

type DictationProps = Omit<React.ComponentProps<"section">, "children" | "onChange"> & {
  /** Whose visit it is. */
  name: string
  state: DictationState
  /** They said yes to being recorded. Until then nothing can start. */
  agreed: boolean
  /** Keep who asked and when, on your server. */
  onAgree?: () => unknown
  /** How long it has listened, in seconds. */
  time?: number
  /** How loud it was, oldest first, from 0 to 1. `useLoudness` gives them from a microphone. */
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
  /** "The microphone is off for this site." */
  error?: string
}

/** Listening to a visit and writing the note from it. It always says whether it hears anything, starts only after a yes, and marks what software wrote until a person has read it. */
function Dictation({ name, state, agreed, onAgree, time = 0, levels = [], heard, parts = [], onStart, onPause, onStop, onChange, onRead, into, onInto, onType, error, className, ...props }: DictationProps) {
  const id = React.useId(), on = state === "listening", busy = state === "writing", unread = parts.filter((p) => p.written && p.text.trim()).length
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/dictation w-full min-w-0 text-base/5.5 text-foreground", className)}>
      <div className="grid gap-4 @3xl/dictation:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl/dictation:items-start">
        <div className={cn("flex min-w-0 flex-col gap-3.5 rounded-panel p-4.5 @lg/dictation:p-5", on ? "bg-violet-surface" : "bg-muted")}>
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 id={id} role="status" className={cn("flex min-w-0 items-center gap-2 font-semibold", on && "text-violet-foreground")}>{on ? <span aria-hidden="true" className="size-2.5 shrink-0 animate-pulse rounded-full bg-destructive motion-reduce:animate-none" /> : busy ? <Spinner className="size-4.5" /> : null}{DICTATION_WORDS[state]}</h2>{(time > 0 || on) && <span className="font-semibold tabular-nums" aria-label={`Recorded for ${seconds(time)}`}>{seconds(time)}</span>}</div>
          <div aria-hidden="true" className="flex h-14 items-center gap-[3px] overflow-hidden">{bars(on ? levels : [], 40).map((v, i) => <span key={i} className={cn("min-w-[3px] flex-1 rounded-full", on ? "bg-violet" : "bg-border-strong", i < 12 && "hidden @xs/dictation:block")} style={{ height: `${v * 100}%`, minHeight: 4 }} />)}</div>
          {heard && <p className="text-pretty wrap-anywhere">“{heard}”</p>}
          {!agreed && state === "ready" && <div className="flex flex-col items-start gap-2.5 rounded-inset bg-card p-3.5"><p className="text-pretty">Ask {name} first. Say that software listens and writes the note, and that they can say no.</p><Button personOnly variant="secondary" className="pointer-coarse:h-11" onClick={onAgree}>{name} said yes</Button></div>}
          {error && <Alert variant="destructive">{error}</Alert>}
          <div className="flex flex-wrap gap-2">
            {(state === "ready" || state === "paused") && <Button size="lg" personOnly disabled={!agreed} className="flex-1" onClick={onStart}><Icon icon={MicrophoneIcon} size={20} />{state === "paused" ? "Go on" : "Start listening"}</Button>}
            {on && onPause && <Button size="lg" variant="ghost" className="bg-card" onClick={onPause}><Icon icon={PauseIcon} size={20} />Pause</Button>}
            {(on || state === "paused") && <Button size="lg" variant={on ? "default" : "ghost"} className={cn("flex-1", !on && "bg-card")} onClick={onStop}><Icon icon={StopIcon} size={20} />Stop and read it</Button>}
            {onType && !busy && state !== "done" && <Button size="lg" variant="ghost" className={cn("@max-[24rem]/dictation:w-full", state !== "ready" && "bg-card")} onClick={onType}><Icon icon={EditIcon} size={20} />Type instead</Button>}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="text-lg/6 font-semibold">{state === "done" ? "The note" : "Written so far"}</h3>{unread > 0 && <p className="text-sm text-muted-foreground">{unread} {unread === 1 ? "part" : "parts"} to read</p>}</div>
          {!parts.length && <p className="rounded-card border border-dashed border-border-strong px-4 py-7 text-center text-pretty text-muted-foreground">The note shows here while you talk.</p>}
          {parts.map((p) => (
            <div key={p.id} className="flex min-w-0 flex-col gap-1 rounded-card border border-border bg-card p-1.5">
              <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-2 px-2.5 pt-1"><label htmlFor={`${id}-${p.id}`} className="text-sm font-semibold text-muted-foreground">{p.title}</label>{p.written && p.text.trim() && <span className="inline-flex min-h-6 items-center gap-1 rounded-full bg-violet-surface px-2.5 text-[13px]/4.5 font-semibold text-violet-foreground"><Icon icon={SparklesIcon} size={14} />Written by AI, read it</span>}</div>
              {onInto && !busy && state !== "done" && <Button variant="ghost" size="sm" personOnly aria-pressed={p.id === into} aria-label={`${p.id === into ? "Your words go here" : "Put my words here"}: ${p.title}`} className={cn("self-start px-2.5 pointer-coarse:h-11", p.id === into && "text-accent-foreground", FOCUS)} onClick={() => onInto(p.id)}>{p.id === into ? <><Icon icon={MicrophoneIcon} />Your words go here</> : "Put my words here"}</Button>}
              {onChange ? <textarea id={`${id}-${p.id}`} value={p.text} placeholder="Nothing yet" onChange={(e) => onChange(p.id, e.target.value)} className={cn(inputStyle, "field-sizing-content min-h-11 resize-none rounded-[18px] border-transparent px-2.5 py-1.5 text-base/6 dark:bg-transparent")} /> : <p id={`${id}-${p.id}`} className={cn("px-2.5 pb-2 text-pretty wrap-anywhere", !p.text && "text-muted-foreground")}>{p.text || "Nothing yet"}</p>}
              {p.written && p.text.trim() && onRead && !on && !busy && <Button variant="ghost" size="sm" personOnly className={cn("self-start text-accent-foreground pointer-coarse:h-11", FOCUS)} aria-label={`I read it: ${p.title}`} onClick={() => onRead(p.id)}><Icon icon={CheckIcon} />I read it</Button>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/** How loud a microphone is, a few times a second. It reads the sound and keeps none of it. Pass nothing to stop. */
function useLoudness(stream?: MediaStream | null, keep = 40): number[] {
  const [levels, setLevels] = React.useState<number[]>([])
  React.useEffect(() => {
    if (!stream) return
    const sound = new AudioContext(), ear = sound.createAnalyser(), from = sound.createMediaStreamSource(stream), data = new Uint8Array((ear.fftSize = 512)); from.connect(ear)
    const clock = setInterval(() => { ear.getByteTimeDomainData(data); const loud = Math.sqrt(data.reduce((sum, v) => sum + ((v - 128) / 128) ** 2, 0) / data.length); setLevels((all) => [...all, Math.min(1, loud * 4)].slice(-keep)) }, 100)
    return () => { clearInterval(clock); from.disconnect(); void sound.close() }
  }, [stream, keep])
  return levels
}

export { Dictation, useLoudness, type DictationProps }
