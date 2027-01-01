// The same for a browser.
const EAR = `registerProcessor("ear", class extends AudioWorkletProcessor { process([from]) { if (from[0]) this.port.postMessage(from[0].slice()); return true } })`
export async function openMicrophone(onSound: (part: Float32Array, rate: number) => void): Promise<(() => void) | null> {
  let from: MediaStream; try { from = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch { return null }
  const room = new AudioContext(), close = () => { for (const t of from.getTracks()) t.stop(); void room.close() }
  try {
    const at = URL.createObjectURL(new Blob([EAR], { type: "text/javascript" })); try { await room.audioWorklet.addModule(at) } finally { URL.revokeObjectURL(at) }
    const ear = new AudioWorkletNode(room, "ear"); ear.port.onmessage = (e: MessageEvent<Float32Array>) => onSound(e.data, room.sampleRate); room.createMediaStreamSource(from).connect(ear)
  } catch (e) { close(); throw e } return close
}
