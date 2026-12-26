"use client"

import * as React from "react"

import { dayName, useBooking, type BookingOptions, type Clinician } from "../../shared/blocks/booking"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { ChoiceCard, ChoiceRow } from "../ui/choice"
import { Field, FieldLabel } from "../ui/field"
import { Select } from "../ui/select"
import { SlotButton } from "../ui/time-picker"
import { DoneMark } from "./done"
import { Block, type BlockProps } from "./record-list"

type BookingProps = Omit<BlockProps, "children"> & BookingOptions & { clinicians?: Clinician[] }

/** Real free times, one booking at a time. A time that was just taken is said out loud, and nothing is booked. */
function Booking({ services, clinicians = [], loadSlots, onBook, onCancel, defaultDay, title = "Booking", ...props }: BookingProps) {
  const b = useBooking({ services, loadSlots, onBook, onCancel, defaultDay })
  return (
    <Block title={title} {...props}>
      {b.step === "choose" ? (
        <>
          <div role="group" aria-label="Visit type" className="grid gap-2.5 @xl:grid-cols-3">{services.map((s) => <ChoiceCard key={s.id} selected={s.id === b.service?.id} detail={`${s.minutes} minutes`} onClick={() => b.pickService(s)}>{s.name}</ChoiceCard>)}</div>
          <div className="grid gap-6 @2xl:grid-cols-[236px_minmax(0,1fr)]">
            <div className="flex flex-col gap-4">
              {clinicians.length > 0 && <Field><FieldLabel>Clinician</FieldLabel><Select options={[{ value: "any", label: "First available" }, ...clinicians.map((c) => ({ value: c.id, label: c.name }))]} value={b.clinicianId ?? "any"} onValueChange={(id) => b.pickClinician(id === "any" ? null : id)} /></Field>}
              <div role="group" aria-label="Day" className="flex flex-col gap-1">{b.days.map((d) => <ChoiceRow key={d.date} selected={d.date === b.day} disabled={!d.free && d.date !== b.day} detail={d.free ? `${d.free} free` : "Full"} onClick={() => b.pickDay(d.date)}>{d.name}</ChoiceRow>)}</div>
            </div>
            <div className="flex flex-col gap-3">
              <b className="min-h-5 font-semibold">{b.day && dayName(b.day)}</b>
              {b.loading ? <p role="status" className="text-muted-foreground">Looking for free times</p> : b.failed ? <Alert variant="destructive" title="The free times did not load.">Check your connection. <Button variant="link" size="link" onClick={b.retry}>Try again</Button></Alert> : !b.slots.length ? <p className="text-muted-foreground">No times to show. Try another clinician or visit type.</p> : <div role="group" aria-label="Free times" className="grid grid-cols-3 gap-2 @xl:grid-cols-4">{b.slots.map((s) => <SlotButton key={s.slot.id} time={s.time} taken={s.slot.taken} selected={s.selected} onClick={() => b.pickSlot(s.slot)} />)}</div>}
              {b.gone && <Alert variant="destructive" title={`${b.gone} was just taken.`} className="py-3">Nothing was booked. Pick another time.</Alert>}
              {b.error && <Alert variant="destructive" title="Nothing was booked." className="py-3">{b.error}</Alert>}
              <div className="mt-auto flex items-center gap-4 border-t border-border pt-4">
                <span aria-live="polite" className="flex-1">{b.chosen ?? "Pick a time"}</span>
                {b.changing && <Button variant="ghost" onClick={b.keepOld}>Keep the old time</Button>}
                <Button disabled={!b.chosen} agentConfirm={`${b.changing ? "Moves the visit to" : "Books"} ${b.day ? dayName(b.day) : ""}, ${b.chosen ?? "no time yet"}`} onClick={b.book}>{b.changing ? "Change visit" : "Book visit"}</Button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div role="status" className="flex flex-wrap items-center gap-4.5 rounded-inset bg-background p-6">
            <DoneMark />
            <span className="min-w-45 flex-1"><b className="text-lg/6 font-semibold">{b.title}</b><br /><span className="text-muted-foreground">{b.detail}</span></span>
            {b.step === "booked" ? <div className="flex gap-4.5"><Button variant="secondary" onClick={b.change}>Change</Button>{onCancel && <Button variant="destructive" onClick={b.askCancel}>Cancel visit</Button>}</div> : <div className="flex flex-wrap items-center gap-4.5"><span>Cancel this visit?</span><Button variant="secondary" onClick={b.keepOld}>Keep it</Button><Button variant="destructive" agentConfirm={`Cancels the visit on ${b.title}`} onClick={b.cancel}>Yes, cancel</Button></div>}
          </div>
          {b.error && <Alert variant="destructive" title="The visit is still booked." className="py-3">{b.error}</Alert>}
        </>
      )}
    </Block>
  )
}

export { Booking, type BookingProps }
