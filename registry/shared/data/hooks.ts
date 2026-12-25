// Connects an adapter to the blocks, on the web and in React Native. Records stay in memory and go when the screen does.
import * as React from "react"

import type { BookingOptions, Clinician, Service } from "../blocks/booking"
import type { ConsentAnswer, ConsentItem } from "../blocks/care"
import type { LabPanel } from "../blocks/labs"
import type { VitalId, VitalReading } from "../blocks/vitals"
import type { Patient, SaveOptions, SaveResult } from "../clinical"
import { asDone, asSave, attempt, errorWords, type AddableType, type AdapterError, type Capabilities, type ClinicalAdapter, type NewRecord, type Records, type RecordType } from "./adapter"

type Value = { adapter: ClinicalAdapter; capabilities: Capabilities | null; error: AdapterError | null }
const ClinicalContext = React.createContext<Value | null>(null)

/** Put it around your app, with an adapter made once, outside the component. */
export function ClinicalProvider({ adapter, children }: { adapter: ClinicalAdapter; children: React.ReactNode }) {
  const [known, setKnown] = React.useState<{ adapter: ClinicalAdapter; capabilities: Capabilities | null; error: AdapterError | null }>({ adapter, capabilities: null, error: null })
  React.useEffect(() => {
    let live = true
    attempt(() => adapter.capabilities()).then((r) => { if (live) setKnown({ adapter, capabilities: r.ok ? r.value : null, error: r.ok ? null : r.error }) })
    return () => { live = false }
  }, [adapter])
  const value = React.useMemo(() => (known.adapter === adapter ? known : { adapter, capabilities: null, error: null }), [known, adapter])
  return React.createElement(ClinicalContext.Provider, { value }, children)
}
export function useClinical() {
  const value = React.useContext(ClinicalContext)
  if (!value) throw new Error("Put <ClinicalProvider adapter={...}> around this.")
  return value
}

type Loaded<T> = { of: string; items: T[]; next?: string; status: "loading" | "ready" | "error"; error: AdapterError | null }
export interface RecordsState<T extends RecordType> {
  /** "loading" the first time, "ready", "error" when there is nothing to show, "unsupported" when this backend doesn't have it. */
  status: "loading" | "ready" | "error" | "unsupported"
  items: Records[T][]
  /** In words. With items on screen it means they may be out of date, so say so. */
  error: string | null
  reload: () => Promise<void>
  /** Left out when there is no more. */
  more?: () => Promise<void>
  /** Left out when it can't be added here, so the block shows no form. */
  add?: T extends AddableType ? (record: NewRecord<T>, options: SaveOptions) => Promise<SaveResult> : never
  withdraw?: (record: Records[T]) => Promise<{ ok: true } | { error: string }>
}

/** One kind of record for one patient. It never shows one patient's records under another patient's name. */
export function useRecords<T extends RecordType>(patientId: string, type: T): RecordsState<T> {
  const { adapter, capabilities, error: broken } = useClinical(), of = `${patientId} ${type}`, supported = !!capabilities?.read[type], turn = React.useRef(0), told = React.useRef("")
  const [held, setHeld] = React.useState<Loaded<Records[T]>>({ of, items: [], status: "loading", error: null })
  // What was loaded for someone else is dropped in the same render, not one render later.
  const now: Loaded<Records[T]> = held.of === of ? held : { of, items: [], status: "loading", error: null }
  const load = React.useCallback(async (cursor?: string) => {
    const mine = ++turn.current, result = await attempt(() => adapter.list(patientId, type, { cursor }))
    if (mine !== turn.current) return
    if (result.ok && capabilities?.readAudit === "adapter" && told.current !== of) { told.current = of; void attempt(() => adapter.viewed?.(patientId, type)) }
    setHeld((h) => {
      const before = h.of === of ? h.items : []
      if (result.ok) return { of, items: cursor ? [...before, ...result.value.items] : result.value.items, next: result.value.next, status: "ready", error: null }
      // A lost connection keeps what is on screen. Losing access does not.
      const keep = result.error.kind === "unreachable" || result.error.kind === "rate_limited" ? before : []
      return { of, items: keep, next: h.of === of ? h.next : undefined, status: keep.length ? "ready" : "error", error: result.error }
    })
  }, [adapter, capabilities, patientId, type, of])
  React.useEffect(() => { if (supported) void load(); return () => { turn.current++ } }, [supported, load])

  const mode = capabilities?.add[type as AddableType]
  const add = async (record: NewRecord<AddableType>, options: SaveOptions) => { const result = await attempt(() => adapter.add(patientId, type as AddableType, record as never, options)); if (result.ok) await load(); return asSave(result) }
  const withdraw = async (record: Records[T]) => { const result = await attempt(() => adapter.withdraw(patientId, type as AddableType, record.id)); if (result.ok || result.error.kind === "conflict") await load(); return asDone(result) }
  return {
    status: broken ? "error" : !capabilities ? "loading" : supported ? now.status : "unsupported", items: now.items, error: broken ? errorWords(broken) : now.error && errorWords(now.error), reload: () => load(), more: now.next ? () => load(now.next) : undefined,
    add: (mode ? add : undefined) as RecordsState<T>["add"], withdraw: mode === "pending_review" && capabilities?.withdraw ? withdraw : undefined,
  }
}

export function usePatient(patientId: string) {
  const { adapter } = useClinical(), [held, setHeld] = React.useState<{ of: string; patient: Patient | null; error: string | null }>({ of: patientId, patient: null, error: null })
  React.useEffect(() => { let live = true; attempt(() => adapter.patient(patientId)).then((r) => { if (live) setHeld({ of: patientId, patient: r.ok ? r.value : null, error: r.ok ? null : errorWords(r.error) }) }); return () => { live = false } }, [adapter, patientId])
  return held.of === patientId ? { patient: held.patient, error: held.error } : { patient: null, error: null }
}

/** The props the booking block needs, for one patient. `services` is null while it loads. */
export function useBookingData(patientId: string): { services: Service[] | null; clinicians: Clinician[]; error: string | null } & Pick<BookingOptions, "loadSlots" | "onBook" | "onCancel"> {
  const { adapter } = useClinical(), [held, setHeld] = React.useState<{ services: Service[] | null; clinicians: Clinician[]; error: string | null }>({ services: null, clinicians: [], error: null })
  React.useEffect(() => { let live = true; attempt(() => adapter.services?.()).then((r) => { if (live) setHeld(r.ok ? { ...r.value, error: null } : { services: null, clinicians: [], error: errorWords(r.error) }) }); return () => { live = false } }, [adapter])
  return {
    ...held,
    // The block shows its own words and a try again button when this throws.
    loadSlots: async ({ service, clinicianId }) => { const r = await attempt(() => adapter.slots?.(patientId, { serviceId: service.id, clinicianId })); if (!r.ok) throw new Error(r.error.kind); return r.value },
    onBook: async ({ service, slot, replaces }, options) => {
      const r = await attempt(() => adapter.book?.(patientId, { serviceId: service.id, slotId: slot.id, replaces }, options))
      return r.ok ? r.value : r.error.kind === "conflict" && r.error.reason === "taken" ? { taken: true } : { error: errorWords(r.error) }
    },
    onCancel: async (booked) => { const r = await attempt(() => adapter.cancelVisit?.(patientId, booked.id)); if (!r.ok) return { error: errorWords(r.error) } },
  }
}

/** Callbacks for the blocks that act on a record that is already there. Call `reload` from useRecords afterwards. */
export function useActions(patientId: string) {
  const { adapter } = useClinical()
  return React.useMemo(() => ({
    acknowledge: async (panel: LabPanel, note: string | undefined, options: SaveOptions) => asDone(await attempt(() => adapter.acknowledge?.(patientId, panel.id, note, options))),
    saveVitals: async (readings: VitalReading[], options: SaveOptions & { confirmed: VitalId[] }) => asSave(await attempt(() => adapter.saveVitals?.(patientId, readings, options))),
    answerConsent: async (item: ConsentItem, answer: ConsentAnswer, options: SaveOptions) => asDone(await attempt(() => adapter.answerConsent?.(patientId, item.id, answer, options))),
    withdrawConsent: async (item: ConsentItem, options: SaveOptions) => asDone(await attempt(() => adapter.withdrawConsent?.(patientId, item.id, options))),
    setGoalMet: async (goalId: string, met: boolean) => asDone(await attempt(() => adapter.setGoalMet?.(patientId, goalId, met))),
    setTask: async (taskId: string, change: { done?: boolean; owner?: string }) => asDone(await attempt(() => adapter.setTask?.(patientId, taskId, change))),
  }), [adapter, patientId])
}
