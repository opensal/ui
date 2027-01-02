import * as React from "react"
import { Pressable, View } from "react-native"

import { cn } from "@/components/opensal/lib/utils"
import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { CLINIC as CLINIC_ART, CLINIC_WIDE } from "@/components/opensal/shared/art/clinic"
import { CalendarIcon, EditIcon } from "@/components/opensal/shared/icons"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import { useApp } from "@/lib/app"
import { dayWords, formatTime, shortWeekday, whenWords } from "@/lib/days"
import { back, go, toRoot } from "@/lib/go"
import { askAgain, useAsk } from "@/lib/use-ask"
import { Answer, Chips, List, LOST, Note, Page, Press, Row, Section, useSize, Wrong } from "./parts"
import { Jot, ToCalendar, Urgent } from "./sheets"
import { Ticket } from "./visits"

const REASONS = ["Feeling unwell", "Follow-up", "Check-up", "Medicine", "Something else"]
/** Booking a visit, or a new time for one. */
export function RequestVisit() {
  const { person, request, setRequest, newRequest } = useApp(), { moving, time } = request, { tablet } = useSize(), days = useAsk(`days ${person.id}`, () => source.days(person.id)), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), [urgent, setUrgent] = React.useState(false)
  const day = days.data?.find((d) => d.day === request.day) ?? days.data?.find((d) => d.times.length) ?? days.data?.[0], set = (to: Partial<typeof request>) => { setRequest(to); setWrong(null) }
  const next = async () => {
    if (!day || !time) return setWrong("Pick a time first."); if (!moving && !request.why) return setWrong("Say what it is about.")
    setBusy(true); const taken = () => { set({ time: null }); askAgain(); setWrong(`${formatTime(time)} was just taken. Pick another time.`) }
    try {
      if (moving) { const r = await source.move(moving, { day: day.day, time }); if ("taken" in r) return taken(); newRequest(); askAgain(); toast.success(`Moved to ${whenWords(day.day, time)}`); back(`/visit/${moving}`) }
      else { const r = await source.book({ of: person.id, why: request.why, way: request.way, day: day.day, time }, request.key); if ("taken" in r) return taken(); newRequest(); askAgain(); toRoot("/visits"); go(`/booked/${r.booked}`) }
    } catch { setWrong(LOST) } finally { setBusy(false) }
  }
  return <>
    <Page title={moving ? "Change time" : "Book a visit"} narrow="read" from="/visits" footer={<Press disabled={busy} onPress={next}>{time && day ? `${moving ? "Move to" : "Book"} ${dayWords(day.day)}, ${formatTime(time)}` : moving ? "Move visit" : "Book"}</Press>}>
      {!moving && <><Section title="What is it about?"><Chips one label="Reason" options={REASONS} on={(r) => r === request.why} onPress={(why) => set({ why })} /></Section><Section title="How"><Segmented answer size="lg" aria-label="How to meet" options={[{ value: "clinic", label: "At the clinic" }, { value: "video", label: "By video" }]} value={request.way} onValueChange={(way) => set({ way })} /></Section></>}
      <Answer ask={days}>{(all) => <>
        <Section title="Day" aside={<Text className="text-sm/5 text-muted-foreground">{new Date(`${all[0].day}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" })}</Text>}><View role="radiogroup" aria-label="Day" className="flex-row gap-1.5">{all.map((d) => { const on = d.day === day?.day, ink = on ? "text-primary-foreground" : "text-muted-foreground"; return <Pressable key={d.day} role="radio" aria-checked={on} aria-label={`${shortWeekday(d.day)} ${Number(d.day.slice(8))}, ${d.times.length ? `${d.times.length} free` : "full"}`} onPress={() => set({ day: d.day, time: null })} className={cn("min-h-19.5 min-w-0 flex-1 items-center justify-center rounded-inset border border-border bg-card active:bg-muted", on && "border-primary bg-primary active:bg-primary-hover")}><Text className={cn("text-xs/4", ink)}>{shortWeekday(d.day)}</Text><Text className={cn("text-[19px]/6.5 font-semibold", on && "text-primary-foreground")}>{Number(d.day.slice(8))}</Text><Text className={cn("text-xs/4", ink)}>{d.times.length ? `${d.times.length} free` : "Full"}</Text></Pressable> })}</View></Section>
        {day?.times.length ? <Section title="Time"><View role="radiogroup" aria-label="Time" className="-m-1 flex-row flex-wrap">{day.times.map((t) => { const on = t === time; return <View key={t} className={cn("p-1", tablet ? "w-1/5" : "w-1/3")}><Pressable role="radio" aria-checked={on} onPress={() => set({ day: day.day, time: t })} className={cn("min-h-11.5 items-center justify-center rounded-full border border-border-strong bg-card active:bg-muted", on && "border-primary bg-primary active:bg-primary-hover")}><Text className={cn("font-medium", on && "text-primary-foreground")}>{formatTime(t)}</Text></Pressable></View> })}</View></Section> : <Note icon={CalendarIcon} title="No free times this day">Pick another day, or ask the clinic.</Note>}
      </>}</Answer><Wrong>{wrong}</Wrong>
      <Note tone="care" title="Is it an emergency?" onPress={() => setUrgent(true)}>{`Do not wait for a visit. Call ${CLINIC.emergency}.`}</Note>
    </Page><Urgent open={urgent} onClose={() => setUrgent(false)} />
  </>
}
/** It is booked. What to do with it next. */
export function Booked({ id }: { id: string }) {
  const { jot } = useApp(), ask = useAsk(`visit ${id}`, () => source.visit(id)), [over, setOver] = React.useState<"calendar" | "jot" | null>(null), { tablet } = useSize()
  return <><Page title="Booked" narrow="read" onBack={() => toRoot("/visits")} footer={<Press onPress={() => toRoot("/visits")}>Done</Press>}><Answer ask={ask}>{(v) => <><DoneBanner picture={CLINIC_ART} wide={CLINIC_WIDE} title="You are booked" sceneClassName={tablet ? "rounded-panel" : "-mx-4"}>We emailed you the details.</DoneBanner><Ticket visit={v} /><List><Row icon={CalendarIcon} title="Add to my calendar" onPress={() => setOver("calendar")} /><Row icon={EditIcon} hue="violet" title="Write down your questions" detail={jot || "So you do not forget"} onPress={() => setOver("jot")} /></List></>}</Answer></Page>{ask.data && <ToCalendar open={over === "calendar"} onClose={() => setOver(null)} entry={ask.data} />}{over === "jot" && <Jot open onClose={() => setOver(null)} />}</>
}
