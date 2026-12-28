"use client"

import * as React from "react"
import type { Ticket } from "@/data/video"

type Kind = "video" | "audio"
/** The camera or the microphone. It is really off when it is off: the light goes out too. */
export function useTrack(kind: Kind, on: boolean, device: string) {
  const [track, setTrack] = React.useState<MediaStreamTrack | null>(null), [failed, setFailed] = React.useState(false)
  React.useEffect(() => {
    if (!on) return
    let current = true, mine: MediaStreamTrack | undefined
    const ask = navigator.mediaDevices?.getUserMedia({ [kind]: device ? { deviceId: { exact: device } } : true })
    if (ask) ask.then((s) => { mine = s.getTracks()[0]; if (current) { setTrack(mine); setFailed(false) } else mine.stop() }, () => { if (current) setFailed(true) }); else setFailed(true)
    return () => { current = false; mine?.stop(); setTrack(null) }
  }, [kind, on, device])
  return { track, failed: on && failed }
}
/** Blurs what is behind you, on computers whose camera can do that by itself. Nothing is sent anywhere for it. */
export function useBlur(track: MediaStreamTrack | null) {
  const [on, setOn] = React.useState(false), can = !!(track?.getCapabilities?.() as { backgroundBlur?: boolean[] } | undefined)?.backgroundBlur?.includes(true)
  React.useEffect(() => { if (track && can) track.applyConstraints({ backgroundBlur: on } as MediaTrackConstraints).catch(() => {}) }, [track, can, on])
  return { can, on, setOn }
}
export type Device = { id: string; name: string }
/** What is plugged in. Names only show after somebody allowed the camera or the microphone. */
export function useDevices(again: unknown) {
  const [all, setAll] = React.useState<{ cameras: Device[]; microphones: Device[]; speakers: Device[] }>({ cameras: [], microphones: [], speakers: [] })
  React.useEffect(() => {
    let current = true
    const look = () => { navigator.mediaDevices?.enumerateDevices().then((d) => { if (!current) return; const of = (kind: string) => d.filter((x) => x.kind === kind && x.deviceId && x.label).map((x) => ({ id: x.deviceId, name: x.label })); setAll({ cameras: of("videoinput"), microphones: of("audioinput"), speakers: of("audiooutput") }) }, () => {}) }
    look(); navigator.mediaDevices?.addEventListener?.("devicechange", look)
    return () => { current = false; navigator.mediaDevices?.removeEventListener?.("devicechange", look) }
  }, [again])
  return all
}

export type Line = "off" | "joining" | "on" | "dropped"
/** Joins a call with a ticket, sends our picture and sound, and gives back theirs. With the test service it joins nothing. */
export function useCall(ticket: Ticket | null, video: MediaStreamTrack | null, audio: MediaStreamTrack | null) {
  const [line, setLine] = React.useState<Line>("off"), [there, setThere] = React.useState(false), [theirs, setTheirs] = React.useState<MediaStreamTrack | null>(null), room = React.useRef<import("livekit-client").Room | null>(null), [ready, setReady] = React.useState(0)
  React.useEffect(() => {
    if (!ticket) return
    if (!ticket.url) { setLine("on"); return () => setLine("off") }
    let current = true; const sounds: HTMLMediaElement[] = [], url = ticket.url
    setLine("joining")
    void (async () => {
      const { Room, RoomEvent, Track } = await import("livekit-client")
      if (!current) return
      const r = new Room({ adaptiveStream: false, dynacast: true }); room.current = r
      const people = () => { if (current) setThere(r.remoteParticipants.size > 0) }
      r.on(RoomEvent.TrackSubscribed, (t) => { if (!current) return; if (t.kind === Track.Kind.Video) setTheirs(t.mediaStreamTrack); else { const el = t.attach(); el.hidden = true; document.body.append(el); sounds.push(el) } })
      r.on(RoomEvent.TrackUnsubscribed, (t) => { if (current && t.kind === Track.Kind.Video) setTheirs(null); for (const el of t.detach()) el.remove() })
      r.on(RoomEvent.TrackMuted, (p) => { if (current && p.kind === Track.Kind.Video && !p.isLocal) setTheirs(null) })
      r.on(RoomEvent.TrackUnmuted, (p) => { if (current && p.kind === Track.Kind.Video && !p.isLocal && p.track) setTheirs(p.track.mediaStreamTrack) })
      r.on(RoomEvent.ParticipantConnected, people); r.on(RoomEvent.ParticipantDisconnected, people)
      r.on(RoomEvent.Reconnecting, () => { if (current) setLine("dropped") }); r.on(RoomEvent.Reconnected, () => { if (current) setLine("on") }); r.on(RoomEvent.Disconnected, () => { if (current) setLine("dropped") })
      await r.connect(url, ticket.token)
      if (!current) { void r.disconnect(); return }
      people(); setLine("on"); setReady((n) => n + 1)
    })().catch(() => { if (current) setLine("dropped") })
    return () => { current = false; void room.current?.disconnect(); room.current = null; for (const el of sounds) el.remove(); setLine("off"); setThere(false); setTheirs(null) }
  }, [ticket])
  useSend(room, ready, video, "camera"); useSend(room, ready, audio, "microphone")
  return { line, there, theirs }
}
function useSend(room: React.RefObject<import("livekit-client").Room | null>, ready: number, track: MediaStreamTrack | null, source: "camera" | "microphone") {
  React.useEffect(() => {
    const r = room.current
    if (!r || !track || !ready) return
    void import("livekit-client").then(({ Track }) => r.localParticipant.publishTrack(track, { source: source === "camera" ? Track.Source.Camera : Track.Source.Microphone })).catch(() => {})
    return () => { void r.localParticipant.unpublishTrack(track, false)?.catch(() => {}) }
  }, [room, ready, track, source])
}
/** Two soft notes, to check the speakers or to say that somebody came in. */
export function notes(speaker = "") {
  const c = new AudioContext(), withSink = c as AudioContext & { setSinkId?: (id: string) => Promise<void> }
  const play = () => { [523, 659].forEach((hz, i) => { const o = c.createOscillator(), g = c.createGain(), at = c.currentTime + i * 0.28; o.frequency.value = hz; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.18, at + 0.03); g.gain.exponentialRampToValueAtTime(0.001, at + 0.5); o.connect(g).connect(c.destination); o.start(at); o.stop(at + 0.55) }); setTimeout(() => void c.close(), 1200) }
  if (speaker && withSink.setSinkId) withSink.setSinkId(speaker).then(play, play); else play()
}
/** Asks the server again every few seconds while the page is open. */
export function usePolling<T>(url: string, start: T, every: number, on = true) {
  const [now, setNow] = React.useState(start), [lost, setLost] = React.useState(false)
  React.useEffect(() => setNow(start), [start])
  React.useEffect(() => {
    if (!on) return
    let current = true, misses = 0
    const ask = async () => { try { const r = await fetch(url, { cache: "no-store" }); if (!current) return; if (r.status === 401 || r.status === 404) { setLost(true); return } if (!r.ok) throw new Error(); const next = (await r.json()) as T; if (current) { setNow(next); setLost(false); misses = 0 } } catch { if (current && ++misses > 2) setLost(true) } }
    const timer = setInterval(() => { if (!document.hidden) void ask() }, every)
    return () => { current = false; clearInterval(timer) }
  }, [url, every, on])
  return { now, setNow, lost }
}
