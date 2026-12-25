// How booking behaves, shared by the web and React Native.
import * as React from "react"

import { visitTime, type SaveOptions, type SaveOutcome } from "../clinical"
import { formatLong, type PlainDate } from "../dates"
import { formatTime } from "../times"
import { newKey } from "./use-entry"

export interface Service { id: string; name: string; minutes: number }
export interface Clinician { id: string; name: string }
export interface Slot { id: string; /** "2027-01-05T14:30", in the clinic's own time. */ start: string; /** Who would see the patient. */ clinician?: Clinician; taken?: boolean }
export interface BookingRequest { service: Service; slot: Slot; /** The visit this one replaces. */ replaces?: string }
export interface Booked { id: string; service: Service; slot: Slot }
/** `taken` means someone else booked it a moment ago. Nothing was booked. */
export type BookingResult = { id: string; outcome?: SaveOutcome } | { taken: true } | { error: string }
export interface BookingOptions {
  services: Service[]
  /** Free and taken times for one service. Ask again after a time was taken. */
  loadSlots: (query: { service: Service; clinicianId: string | null }) => Slot[] | Promise<Slot[]>
  onBook: (request: BookingRequest, options: SaveOptions) => BookingResult | Promise<BookingResult>
  onCancel?: (booked: Booked) => { error: string } | void | Promise<{ error: string } | void>
  defaultDay?: PlainDate
}

const FAILED = "Check your connection and try again."
export const dayName = (d: PlainDate) => formatLong(d).replace(/ \d{4}$/, "")
const timeOf = (slot: Slot) => slot.start.slice(11, 16)

export function useBooking({ services, loadSlots, onBook, onCancel, defaultDay }: BookingOptions) {
  const [service, setService] = React.useState<Service | undefined>(services[0]), [clinicianId, setClinician] = React.useState<string | null>(null), [slots, setSlots] = React.useState<Slot[] | null>(null), [day, setDay] = React.useState(defaultDay)
  const [slot, setSlot] = React.useState<Slot | null>(null), [gone, setGone] = React.useState<Slot | null>(null), [error, setError] = React.useState<string | null>(null), [booked, setBooked] = React.useState<Booked | null>(null)
  const [step, setStep] = React.useState<"choose" | "booked" | "cancel">("choose"), [round, setRound] = React.useState(0), [failed, setFailed] = React.useState(false), key = React.useRef<string | null>(null), running = React.useRef(false), load = React.useRef(loadSlots)
  load.current = loadSlots
  React.useEffect(() => {
    if (!service) return
    // Only the latest question may answer, so a slow reply can't show another clinician's times.
    let live = true
    setFailed(false)
    Promise.resolve().then(() => load.current({ service, clinicianId })).then((s) => { if (live) setSlots(s) }, () => { if (live) { setSlots([]); setFailed(true) } })
    return () => { live = false }
  }, [service, clinicianId, round])
  const days = [...new Set((slots ?? []).map((s) => s.start.slice(0, 10)))].sort(), free = (d: string) => (slots ?? []).filter((s) => !s.taken && s.start.startsWith(d)).length, today = day && days.includes(day) ? day : days.find((d) => free(d) > 0) ?? days[0]
  const choose = (change: () => void) => { change(); setSlot(null); setGone(null); setError(null); key.current = null }
  const once = async (work: () => Promise<void>) => { if (running.current) return; running.current = true; try { await work() } catch { setError(FAILED) } finally { running.current = false } }
  const book = () => once(async () => {
    if (!service || !slot) return
    setError(null)
    const result = await onBook({ service, slot, replaces: booked?.id }, { idempotencyKey: (key.current ??= newKey()) })
    if ("taken" in result) { setGone(slot); setSlots((all) => all && all.map((s) => (s.id === slot.id ? { ...s, taken: true } : s))); setSlot(null); key.current = null; setRound((r) => r + 1); return }
    if ("error" in result) return setError(result.error)
    setBooked({ id: result.id, service, slot }); setGone(null); setStep("booked"); key.current = null
  })
  const cancel = () => once(async () => { if (!booked) return; setError(null); const result = await onCancel?.(booked); if (result?.error) return setError(result.error); setBooked(null); setSlot(null); setStep("choose"); setRound((r) => r + 1) })
  return {
    service, clinicianId, step, booked, error, failed, loading: !slots, changing: !!booked, day: today,
    days: days.map((d) => ({ date: d, name: dayName(d), free: free(d) })),
    slots: (slots ?? []).filter((s) => s.start.slice(0, 10) === today).sort((a, b) => a.start.localeCompare(b.start)).map((s) => ({ slot: s, time: timeOf(s), selected: s.id === slot?.id })),
    chosen: slot && `${formatTime(timeOf(slot))}${slot.clinician ? ` with ${slot.clinician.name}` : ""}`,
    gone: gone && formatTime(timeOf(gone)),
    title: booked && visitTime(booked.slot.start),
    detail: booked && `${booked.service.name}, ${booked.service.minutes} minutes${booked.slot.clinician ? ` with ${booked.slot.clinician.name}` : ""}`,
    pickService: (s: Service) => choose(() => { setService(s) }), pickClinician: (id: string | null) => choose(() => setClinician(id)), pickDay: (d: PlainDate) => choose(() => setDay(d)), pickSlot: (s: Slot) => { choose(() => {}); setSlot(s) },
    retry: () => setRound((r) => r + 1), book, cancel, change: () => { setError(null); setSlot(null); setStep("choose") }, keepOld: () => { setError(null); setStep("booked") }, askCancel: () => { setError(null); setStep("cancel") },
  }
}
export type BookingState = ReturnType<typeof useBooking>
