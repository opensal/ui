import "server-only"

/** Turns the sound of a visit into words. Swap in another company by writing `hear`. */
export interface Speech {
  name: string
  /** One stretch of speech, as a WAV file with one channel and 16,000 samples a second. It gives back the words, and keeps neither. */
  hear(wav: Uint8Array<ArrayBuffer>): Promise<string>
}
export const RATE = 16_000
/** The longest stretch a phone may send, in seconds. */
export const LONGEST = 40
/** Puts the forty-four bytes in front that make raw sound a WAV file. */
export function wavOf(sound: Uint8Array): Uint8Array<ArrayBuffer> {
  const wav = new Uint8Array(44 + sound.length), v = new DataView(wav.buffer), word = (at: number, w: string) => { for (let i = 0; i < 4; i++) wav[at + i] = w.charCodeAt(i) }
  word(0, "RIFF"); v.setUint32(4, 36 + sound.length, true); word(8, "WAVE"); word(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); word(36, "data"); v.setUint32(40, sound.length, true)
  wav.set(sound, 44); return wav
}

const wait = (ms: number) => new Promise((d) => setTimeout(d, ms)), PATIENCE = 60_000, MODEL = "assemblyai-stt-3-7"
type Job = { id: string; status: "queued" | "processing" | "completed" | "error"; text?: string | null }
/**
 * AssemblyAI, with its model for medical words. It works with files, so a stretch takes a few seconds.
 * The file and the words are deleted there as soon as we have them. Set the time your account keeps files to one hour as well, for the day a deletion fails.
 */
export function assemblyAI({ key, url = "https://api.assemblyai.com", language = "en_us", later = (work) => void work() }: { key: string; url?: string; language?: string; /** Runs something after the answer is sent. On a host that stops between visits it has to keep the app awake. */ later?: (work: () => Promise<void>) => void }): Speech {
  const ask = async (path: string, more: RequestInit = {}) => { const r = await fetch(`${url}/v2/${path}`, { ...more, cache: "no-store", headers: { authorization: key, ...more.headers }, signal: AbortSignal.timeout(20_000) }); if (!r.ok) throw new Error(`The speech service answered ${r.status}`); return r.json() }
  const gone = (id: string) => ask(`transcript/${id}`, { method: "DELETE" }).then(() => true, () => false)
  /** Once right away. When that fails, a few times more while the words are already on their way. */
  const forget = async (id: string) => { if (await gone(id)) return; later(async () => { for (const pause of [1000, 5000, 20_000, 60_000]) { await wait(pause); if (await gone(id)) return } console.error("The speech service did not delete a recording. Delete it there by hand:", id) }) }
  return {
    name: "AssemblyAI",
    async hear(wav) {
      const { upload_url: at } = (await ask("upload", { method: "POST", body: wav, headers: { "content-type": "application/octet-stream" } })) as { upload_url: string }
      let job = (await ask("transcript", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ audio_url: at, speech_models: [MODEL], domain: "medical-v1", language_code: language }) })) as Job
      const { id } = job, end = Date.now() + PATIENCE
      if (!/^[\w-]{1,100}$/.test(id)) throw new Error("The speech service gave no number")
      try {
        while (job.status !== "completed") { if (job.status === "error") throw new Error("The speech service could not hear it"); if (Date.now() > end) throw new Error("The speech service took too long"); await wait(700); job = (await ask(`transcript/${id}`)) as Job }
        return (job.text ?? "").trim()
      } finally { await forget(id) }
    },
  }
}
