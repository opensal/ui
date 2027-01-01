import * as React from "react"
import { AppState } from "react-native"

import { seconds, type DictatedPart, type DictationState } from "@/components/opensal/shared/staff"
import { connected, source } from "@/data"
import { SPOKEN } from "@/data/sample"
import { draftOf, dropDraft, keepDraft } from "./drafts"
import { openMicrophone } from "./microphone"
import { useSession } from "./session"
import { makeCutter } from "./sound"
import { behind, sendStretch, talkOf } from "./stretches"

/*
 * LISTENING TO A VISIT. The phone cuts the sound at pauses and sends each stretch to the clinic's own server, which asks the speech service and gives back the words.
 * The phone never talks to the speech service, and has no key of it. See data/speech.ts in the Full EHR.
 * Without a server it plays made-up words, so you can try the screen: no microphone is on.
 */
type Options = {
  patient: string; /** What the words are added to. */ parts: DictatedPart[]
  onParts: (next: (all: DictatedPart[]) => DictatedPart[]) => void
}
const OFF = "The microphone is off for this app. Turn it on in the settings of this phone, or type the note.", AWAY = "Listening stopped when you left the app. Press Go on.", FULL = "There was no connection for 10 minutes, so listening stopped. What you said is still here, and is written when the connection is back.", KEPT = "No connection. What is said stays on this phone, and is written when the connection is back.", STOPPED = "The microphone stopped, maybe for a call. Press Go on.", BROKE = "The microphone didn’t start. Try again, or type the note."
const add = (part: string, words: string) => (all: DictatedPart[]) => all.map((p) => (p.id === part ? { ...p, text: p.text.trim() ? `${p.text.trimEnd()} ${words}` : words, written: true } : p))

export function useListening({ patient, parts, onParts }: Options) {
  const [state, setState] = React.useState<DictationState>(() => (talkOf(patient).busy ? "writing" : "ready")), [levels, setLevels] = React.useState<number[]>([]), [time, setTime] = React.useState(0), [heard, setHeard] = React.useState<string>(), [error, setError] = React.useState<string>(), [into, setInto] = React.useState(parts[0]?.id ?? ""), [, look] = React.useReducer((n: number) => n + 1, 0), { left } = useSession()
  const now = React.useRef({ into, parts, onParts, left, on: false, last: 0 }); React.useEffect(() => { Object.assign(now.current, { into, parts, onParts, left }) })
  const close = React.useRef<(() => void) | null>(null), talk = talkOf(patient), on = state === "listening"
  const [cutter] = React.useState(() => makeCutter((s) => sendStretch(patient, { ...s, part: now.current.into }), (loud) => setLevels((all) => [...all, loud].slice(-40))))
  const quiet = React.useCallback(() => { now.current.on = false; close.current?.(); close.current = null; cutter.cut() }, [cutter])

  // Words find this screen while it is open, and the draft when it is not.
  React.useEffect(() => {
    const here = now.current
    talk.onWords = (part, words) => { setHeard(words); here.onParts(add(part, words)) }; talk.onLeft = (why) => here.left(why)
    talk.onChange = () => { look(); if (!talk.waiting.length) setState((s) => (s === "writing" ? "done" : s)) }; talk.onChange()
    return () => {
      quiet()
      // They left the visit, so nobody else saves the last words.
      talk.onWords = (part, words) => { const now = add(part, words)(draftOf(patient) ?? here.parts); keepDraft(patient, now); source.saveNote(patient, now).then(() => { if (draftOf(patient) === now) dropDraft(patient) }, () => undefined) }
      talk.onChange = () => undefined
    }
  }, [talk, patient, quiet])
  React.useEffect(() => { if (!on) return; const clock = setInterval(() => { setTime((t) => t + 1); const why = behind(talk) > 600 ? FULL : connected && Date.now() - now.current.last > 4000 ? STOPPED : null; if (why) { quiet(); setState("paused"); setError(why) } }, 1000); return () => clearInterval(clock) }, [on, talk, quiet])
  React.useEffect(() => { const s = AppState.addEventListener("change", (to) => { if (to === "background" && now.current.on) { quiet(); setState("paused"); setError(AWAY) } }); return () => s.remove() }, [quiet])
  // The made-up visit sorts its own words into the parts.
  React.useEffect(() => {
    if (!on || connected) return
    const wave = setInterval(() => setLevels((all) => [...all, 0.15 + Math.random() * 0.75].slice(-40)), 120); let at = 0
    const words = setInterval(() => { const h = SPOKEN[at++]; if (h) { setHeard(h.heard); now.current.onParts((all) => all.map((p) => (p.id === h.part ? { ...p, text: h.text, written: true } : p))) } }, 1500)
    return () => { clearInterval(wave); clearInterval(words) }
  }, [on])

  const start = async () => {
    setError(undefined); if (!connected) return setState("listening")
    if (now.current.on) return; now.current.on = true
    try { const stop = await openMicrophone((part, rate) => { now.current.last = Date.now(); if (now.current.on) cutter.hear(part, rate) }); if (!stop) { now.current.on = false; return setError(OFF) } if (!now.current.on) return stop(); close.current = stop; now.current.last = Date.now(); setState("listening") } catch { now.current.on = false; setError(BROKE) }
  }
  const lost = talk.lost.length ? `Not written: ${talk.lost.map((l) => `${seconds(l.from)} to ${seconds(l.to)}`).join(", ")}. Type what was said there.` : undefined
  return {
    state, levels, time, error: error ?? (talk.stuck ? KEPT : lost), heard: on || state === "writing" ? heard : undefined, /** Nobody can sign while this is true. */ working: on || state === "writing" || talk.waiting.length > 0,
    into: connected ? into : undefined, choose: connected ? (part: string) => { if (on) cutter.cut(); setInto(part) } : undefined,
    start: () => void start(), pause: () => { quiet(); setState("paused") }, stop: () => { quiet(); setState(connected && talk.waiting.length ? "writing" : "done") },
  }
}
