/** What the clinic's server wants: one channel, 16,000 samples a second, two bytes each. */
export const RATE = 16_000
const FRAME = RATE / 50, seconds = (n: number) => n * RATE
/** A pause this long ends a stretch, once it is a few seconds long. Any stretch ends before the longest one the server takes. */
const PAUSE = 0.7, SHORT = 4, LONG = 25, LONGEST = 34, LEAD = 0.4
export type Stretch = { /** Sound in two bytes a sample. */ sound: Int16Array; /** Where it began, in seconds of listening. */ from: number }
/**
 * Cuts the sound of a microphone into stretches, at pauses, so no word is cut in two.
 * It leaves out only stretches in which nobody can be heard. When in doubt it sends the sound: a lost word is worse than a silent second.
 */
export function makeCutter(onStretch: (s: Stretch) => void, onLevel?: (loud: number) => void) {
  let held: Int16Array[] = [], length = 0, rest = new Float32Array(0), at = 0, quiet = 0, voiced = 0, floor = 0.004, loudest = 0, shown = 0
  const cut = () => {
    const all = new Int16Array(length); let to = 0; for (const h of held) { all.set(h, to); to += h.length }
    if (voiced >= 4 && length >= seconds(0.4)) onStretch({ sound: all, from: (at - length) / RATE })
    held = []; length = 0; voiced = 0; quiet = 0
  }
  const frame = (f: Float32Array) => {
    let sum = 0; const out = new Int16Array(FRAME); for (let i = 0; i < FRAME; i++) { const v = Math.max(-1, Math.min(1, f[i])); sum += v * v; out[i] = Math.round(v * 32767) }
    const loud = Math.sqrt(sum / FRAME); at += FRAME; loudest = Math.max(loudest, loud); if (++shown === 6) { onLevel?.(Math.min(1, loudest * 5)); loudest = 0; shown = 0 }
    // The quietest sound of the room, which it follows down at once and up slowly.
    floor = loud < floor ? Math.max(0.0008, loud) : Math.min(0.02, floor * 1.0015)
    const speaks = loud > Math.max(0.0025, floor * 2.2); held.push(out); length += FRAME
    if (speaks) { voiced++; quiet = 0 } else quiet += FRAME
    // Before anybody speaks it keeps only the last moment, so a first word is whole.
    if (!voiced && length > seconds(LEAD)) { length -= held.shift()!.length; return }
    if ((quiet >= seconds(PAUSE) && length >= seconds(SHORT)) || quiet >= seconds(2) || (quiet >= seconds(0.2) && length >= seconds(LONG)) || length >= seconds(LONGEST)) cut()
  }
  return {
    /** Sound from the microphone, at whatever rate it has. */
    hear(part: Float32Array, rate: number) {
      const step = rate / RATE, all = new Float32Array(rest.length + part.length); all.set(rest); all.set(part, rest.length)
      const many = Math.floor(Math.floor(all.length / step) / FRAME); let used = 0
      for (let n = 0; n < many; n++) { const f = new Float32Array(FRAME); for (let i = 0; i < FRAME; i++) { const a = Math.floor((n * FRAME + i) * step), z = Math.max(a + 1, Math.floor((n * FRAME + i + 1) * step)); let s = 0; for (let j = a; j < z; j++) s += all[j]; f[i] = s / (z - a) } frame(f); used = Math.floor((n + 1) * FRAME * step) }
      rest = all.slice(used)
    },
    /** Ends the stretch now: somebody paused, stopped, or wants the next words in another part. */
    cut,
  }
}
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
/** Bytes as letters, the way they travel. */
export function toLetters(sound: Int16Array): string {
  const b = new Uint8Array(sound.buffer, sound.byteOffset, sound.byteLength), out: string[] = []
  for (let i = 0; i < b.length; i += 3) { const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0); out.push(LETTERS[n >> 18] + LETTERS[(n >> 12) & 63] + (i + 1 < b.length ? LETTERS[(n >> 6) & 63] : "=") + (i + 2 < b.length ? LETTERS[n & 63] : "=")) }
  return out.join("")
}
