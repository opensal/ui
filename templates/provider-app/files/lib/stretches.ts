import { source } from "@/data"
import { Refused } from "@/data/source"
import { RATE, toLetters, type Stretch } from "./sound"

/*
 * SPEECH ON ITS WAY TO THE CLINIC'S SERVER. One stretch at a time and in order, so the words stay in order too.
 * It lives outside the screen: leaving the visit loses no words. Sound is only ever in memory, and goes as soon as its words are here.
 */
type Item = Stretch & { part: string }
export type Talk = {
  waiting: Item[]; busy: boolean; /** No connection right now. */ stuck: boolean
  /** Where no words came back, in seconds. The screen says so, because somebody has to type them. */
  lost: { from: number; to: number }[]
  onWords: (part: string, words: string) => void; onChange: () => void; onLeft: (why: "SIGNED_OUT" | "LOCKED") => void
}
const talks = new Map<string, Talk>(), wait = (ms: number) => new Promise((d) => setTimeout(d, ms)), TRIES = 3
export function talkOf(patient: string): Talk { let t = talks.get(patient); if (!t) talks.set(patient, (t = { waiting: [], busy: false, stuck: false, lost: [], onWords: () => undefined, onChange: () => undefined, onLeft: () => undefined })); return t }
/** Signing out throws away what is still on its way. */
export const dropTalks = () => talks.clear()
/** How many seconds of speech have no words yet. */
export const behind = (t: Talk) => t.waiting.reduce((n, w) => n + w.sound.length / RATE, 0)

export function sendStretch(patient: string, item: Item) { const t = talkOf(patient); t.waiting.push(item); t.onChange(); if (!t.busy) void work(patient, t) }
async function work(patient: string, t: Talk) {
  t.busy = true; let tries = 0
  while (t.waiting.length && talks.get(patient) === t) {
    const [item] = t.waiting
    try {
      const words = await source.heard!(patient, toLetters(item.sound)); if (talks.get(patient) !== t) return
      t.waiting.shift(); tries = 0; t.stuck = false; if (words) t.onWords(item.part, words)
    } catch (e) {
      if (talks.get(patient) !== t) return
      const why = e instanceof Refused ? e.why : "FAILED"
      if (why === "SIGNED_OUT") { talks.delete(patient); t.onLeft(why); return }
      if (why === "LOCKED") t.onLeft(why)
      t.stuck = why === "OFFLINE"; t.onChange()
      // No connection, or locked: it keeps the sound and tries again. Anything else gets three tries, and then the screen says what is missing.
      if (why === "OFFLINE" || why === "LOCKED") await wait(3000)
      else if (why === "FAILED" && ++tries < TRIES) await wait(1000 * tries)
      else { tries = 0; t.waiting.shift(); t.lost.push({ from: item.from, to: item.from + item.sound.length / RATE }) }
    }
    t.onChange()
  }
  t.busy = false; t.onChange()
}
