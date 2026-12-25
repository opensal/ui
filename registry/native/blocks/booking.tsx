import * as React from "react"
import { View } from "react-native"

import { dayName, useBooking, type BookingOptions, type Clinician } from "../../shared/blocks/booking"
import type { PlainDate } from "../../shared/dates"
import { formatTime } from "../../shared/times"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Calendar } from "../ui/calendar"
import { Card } from "../ui/card"
import { Screen, type Insets } from "../ui/screen"
import { Field, FieldLabel } from "../ui/field"
import { Select } from "../ui/select"
import { Text } from "../ui/text"
import { SlotButton } from "../ui/time-picker"
import { DoneMark } from "./done"

type BookingProps = Insets & BookingOptions & { clinicians?: Clinician[]; title?: string; onBack?: () => void; /** Days with a visit already on them. */ marks?: Record<PlainDate, string>; today?: PlainDate }

/** Real free times. A time that was just taken is said out loud, and nothing is booked. */
function Booking({ services, clinicians = [], loadSlots, onBook, onCancel, defaultDay, title = "Book visit", onBack, marks, today, top, bottom }: BookingProps) {
  const b = useBooking({ services, loadSlots, onBook, onCancel, defaultDay }), days = b.days.map((d) => d.date), free = (d: PlainDate) => (b.days.find((x) => x.date === d)?.free ?? 0) > 0
  if (b.step !== "choose") return (
    <Screen title={title} onBack={onBack} top={top} bottom={bottom} footer={b.step === "booked" ? <><Button variant="secondary" size="lg" onPress={b.change}>Change</Button>{onCancel && <Button variant="destructive" size="lg" onPress={b.askCancel}>Cancel visit</Button>}</> : <><Text className="text-center">Cancel this visit?</Text><Button variant="secondary" size="lg" onPress={b.keepOld}>Keep it</Button><Button variant="destructive" size="lg" onPress={b.cancel}>Yes, cancel</Button></>}>
      <View role="status" accessibilityLiveRegion="polite" className="items-start gap-3.5 pt-6"><DoneMark /><View><Text className="text-lg/6 font-semibold">{b.title}</Text><Text className="text-muted-foreground">{b.detail}</Text></View></View>
      {b.error && <Alert variant="destructive" title="The visit is still booked.">{b.error}</Alert>}
    </Screen>
  )
  const time = b.slots.find((s) => s.selected)?.time
  return (
    <Screen title={title} onBack={onBack} top={top} bottom={bottom} className="gap-3 pb-3" footer={<><Text accessibilityLiveRegion="polite" className="text-center">{b.day ? dayName(b.day) : ""}{time ? `, ${formatTime(time)}` : ". Pick a time"}</Text><Button size="lg" disabled={!b.chosen} onPress={b.book}>{b.changing ? "Change to this time" : "Book this time"}</Button>{b.changing && <Button variant="ghost" size="lg" onPress={b.keepOld}>Keep the old time</Button>}</>}>
      {services.length > 1 && <Field><FieldLabel>Visit</FieldLabel><Select options={services.map((s) => ({ value: s.id, label: `${s.name}, ${s.minutes} minutes` }))} value={b.service?.id ?? null} onValueChange={(id) => { const s = services.find((x) => x.id === id); if (s) b.pickService(s) }} /></Field>}
      {clinicians.length > 0 && <Field><FieldLabel>Clinician</FieldLabel><Select options={[{ value: "any", label: "First available" }, ...clinicians.map((c) => ({ value: c.id, label: c.name }))]} value={b.clinicianId ?? "any"} onValueChange={(id) => b.pickClinician(id === "any" ? null : id)} /></Field>}
      {b.loading ? <Text role="status" className="py-6 text-center text-muted-foreground">Looking for free times</Text> : b.failed ? <><Alert variant="destructive" title="The free times did not load.">Check your connection.</Alert><Button variant="secondary" onPress={b.retry}>Try again</Button></> : <>
        <Card className="px-2.5 pt-1.5 pb-3"><Calendar key={b.day?.slice(0, 7)} value={b.day} onValueChange={b.pickDay} marks={marks} today={today} min={today} isDisabled={(d) => !days.includes(d) || !free(d)} /></Card>
        <Card className="gap-2 p-3.5"><Text className="text-muted-foreground">Free times</Text>{b.slots.length ? <View role="group" aria-label="Free times" className="-m-1 flex-row flex-wrap">{b.slots.map((s) => <View key={s.slot.id} className="w-1/3 p-1"><SlotButton time={s.time} taken={s.slot.taken} selected={s.selected} onPress={() => b.pickSlot(s.slot)} /></View>)}</View> : <Text>None on this day</Text>}</Card>
      </>}
      {b.gone && <Alert variant="destructive" title={`${b.gone} was just taken.`}>Nothing was booked. Pick another time.</Alert>}
      {b.error && <Alert variant="destructive" title="Nothing was booked.">{b.error}</Alert>}
    </Screen>
  )
}

export { Booking, type BookingProps }
