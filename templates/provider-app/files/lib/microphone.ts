import { AudioModule, requestRecordingPermissionsAsync, setAudioModeAsync } from "expo-audio"

/** Turns the microphone on. Each part of the sound goes to `onSound`, and is kept nowhere. It gives back the way to turn it off, or null when the phone says no. */
export async function openMicrophone(onSound: (part: Float32Array, rate: number) => void): Promise<(() => void) | null> {
  if (!(await requestRecordingPermissionsAsync()).granted) return null
  await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })
  const stream = new AudioModule.AudioStream({ sampleRate: 16_000, channels: 1, encoding: "float32" })
  const ear = stream.addListener("audioStreamBuffer", ({ data, sampleRate, channels }) => {
    const all = new Float32Array(data); if (channels === 1) return onSound(all, sampleRate)
    const one = new Float32Array(Math.floor(all.length / channels)); for (let i = 0; i < one.length; i++) one[i] = all[i * channels]; onSound(one, sampleRate)
  })
  const close = () => { ear.remove(); try { stream.stop() } finally { stream.release(); void setAudioModeAsync({ allowsRecording: false }).catch(() => undefined) } }
  try { await stream.start() } catch (e) { close(); throw e } return close
}
