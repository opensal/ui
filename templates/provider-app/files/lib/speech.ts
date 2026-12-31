import * as React from "react"

import { connected } from "@/data"
import { SPOKEN } from "@/data/sample"

/** Made-up words never go into a real note. Set this to true once your own speech service is here. Until then a note is typed. */
export const HEARS = !connected
export type Heard = { heard: string; part: string; text: string }
/**
 * WHERE SPEECH COMES FROM. This one plays made-up words, so you can try the screen: no microphone is on.
 * Put your own here: record with expo-audio, send the sound to your own server, and let it answer with the words and the parts of the note.
 * Use a speech service you have an agreement with for health information, and never call it from the phone itself.
 */
export function useSpeech(on: boolean, onHeard: (h: Heard) => void) {
  const [levels, setLevels] = React.useState<number[]>([]), [time, setTime] = React.useState(0), at = React.useRef(0), tell = React.useRef(onHeard)
  React.useEffect(() => { tell.current = onHeard })
  React.useEffect(() => {
    if (!on) return
    const wave = setInterval(() => setLevels((all) => [...all, 0.15 + Math.random() * 0.75].slice(-40)), 120), clock = setInterval(() => setTime((t) => t + 1), 1000), words = setInterval(() => { const h = SPOKEN[at.current]; if (h) { at.current++; tell.current(h) } }, 1500)
    return () => { clearInterval(wave); clearInterval(clock); clearInterval(words) }
  }, [on])
  return { levels, time }
}
