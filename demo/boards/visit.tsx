import * as React from "react"
import type { Slot } from "../../registry/shared/blocks/booking"
import type { NoteTemplate } from "../../registry/shared/blocks/note"
import { addDays } from "../../registry/shared/dates"
import { Booking } from "../../registry/web/blocks/booking"
import { Intake } from "../../registry/web/blocks/intake"
import { NoteEditor } from "../../registry/web/blocks/note-editor"

const SERVICES = [{ id: "follow-up", name: "Follow-up", minutes: 30 }, { id: "new", name: "New problem", minutes: 45 }, { id: "blood", name: "Blood test", minutes: 15 }]
const TEST = { id: "test", name: "Dr. Test" }, MOCK = { id: "mock", name: "Dr. Mock" }, TIMES = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"]
/** Made-up free times, the same ones as the design. */
export function slotsFor(service: string, who: string | null, lost: boolean): Slot[] {
  const s = SERVICES.findIndex((x) => x.id === service)
  return [0, 1, 2, 3, 4].flatMap((d) => TIMES.map((time, i) => {
    const free = (k: number) => (i * 5 + d * 3 + s * 2 + k * 4) % 7 > 4 && d !== 3 - k * 3, both = [who !== "mock" && free(0) && TEST, who !== "test" && free(1) && MOCK].filter((c) => !!c)
    const people = time === "14:30" && lost ? [] : time === "14:30" && d === 1 ? [who === "mock" ? MOCK : TEST] : both
    return { id: `${d}-${time}`, start: `${addDays("2027-01-04", d)}T${time}`, clinician: people[0], taken: !people.length }
  }))
}
const SECTIONS = [{ id: "says", label: "What the patient says" }, { id: "found", label: "What you found" }, { id: "plan", label: "Plan" }]
const TEMPLATES: NoteTemplate[] = [{ id: "fu", name: "Follow-up", text: { plan: "Repeat potassium test. " } }, { id: "np", name: "New problem", text: { says: "Main problem: ", found: "On examination: " } }, { id: "ph", name: "Phone call", text: { says: "Called about: ", found: "Not examined, phone call." } }]
const SUGGESTION = { id: "s1", section: "says", text: "Taking ibuprofen most days for knee pain since October. No swelling in the legs.", source: "From the visit recording, 9:04 AM." }

export function Visit() {
  const lost = React.useRef(false), [log, setLog] = React.useState<string[]>([]), add = (s: string) => setLog((l) => [...l, s])
  return (
    <main className="flex w-360 flex-col gap-6 bg-background px-16 py-14 text-sm text-foreground">
      <div className="grid grid-cols-3 items-start gap-6">
        <Booking data-spec="Booking" className="col-span-2" description="Shows real free times. Try 2:30 to see one that was just taken." services={SERVICES} clinicians={[TEST, MOCK]} defaultDay="2027-01-05" loadSlots={({ service, clinicianId }) => slotsFor(service.id, clinicianId, lost.current)} onBook={({ slot, replaces }) => { if (slot.start.endsWith("14:30") && !lost.current) { lost.current = true; return { taken: true } } add(replaces ? `moved ${slot.start}` : `booked ${slot.start}`); return { id: slot.id } }} onCancel={() => { add("cancelled") }} />
        <Intake data-spec="Intake" defaultAnswers={{ phone: "555 0142" }} onSubmit={(a) => { add(JSON.stringify(a)); return { outcome: "pending_review" } }} />
      </div>
      <NoteEditor data-spec="Note for Rowan Sample" title="Note for Rowan Sample" sections={SECTIONS} templates={TEMPLATES} suggestion={SUGGESTION} clinicians={[TEST, MOCK]} defaultText={{ says: "Feels well. ", found: "Blood pressure 136/82. Weight steady.", plan: "Repeat potassium test. " }} defaultSaved="Saved 9:20 AM" onSave={() => { add("saved"); return { outcome: "draft" } }} onSend={(_, c) => { add(`sent to ${c.name}`); return { outcome: "pending_review" } }} onTakeBack={() => { add("taken back") }} />
      <output data-testid="log" className="hidden">{log.join("|")}</output>
    </main>
  )
}
