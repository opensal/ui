import { Redirect } from "expo-router"
import * as React from "react"
import { Pressable, View } from "react-native"

import { CLINIC as CLINIC_ART, CLINIC_WIDE } from "@/components/opensal/shared/art/clinic"
import { PEBBLE_ASLEEP } from "@/components/opensal/shared/art/pebble"
import { Picture } from "@/components/opensal/motion/picture"
import { ChoiceCards } from "@/components/opensal/patient/choice-cards"
import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { FeelingScale } from "@/components/opensal/patient/feeling-scale"
import { FreeTimes } from "@/components/opensal/patient/free-times"
import { WhoPays } from "@/components/opensal/patient/who-pays"
import { BillIcon, ChatIcon, HeartPulseIcon, LocationIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, CapsuleIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, TemperatureIcon, TestTubeIcon, VideoIcon } from "@/components/opensal/shared/icons"
import { BoneIcon, CheckSquareIcon, CreditCardIcon } from "@/components/opensal/shared/main-icons"
import { IconSpot } from "@/components/opensal/staff/parts"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { cn } from "@/components/opensal/lib/utils"
import { CLINIC, source } from "@/data"
import type { FoundDoctor, Visit, VisitKind } from "@/data/source"
import { emptyDraft, newKey, useApp } from "@/lib/app"
import { formatTime, shortWeekday, spanWords, whenWords } from "@/lib/days"
import { back, go, toRoot } from "@/lib/go"
import { askAgain, useAsk } from "@/lib/use-ask"
import { Ticket } from "./home"
import { InsuranceSheet } from "./insurance-sheet"
import { Answer, Ask, Card, Cards, Change, Chips, drawn, Face, hueOf, List, LOST, Note, Page, Pairs, Press, RadioCards, Round, Row, Steps, SwitchRow, Two, useSize, Wrong } from "./parts"
import { AddPerson } from "./people-sheets"
import { ToCalendar, Urgent } from "./sheets"

const KINDS: { value: VisitKind; label: string; minutes: number }[] = [{ value: "first", label: "First visit", minutes: 40 }, { value: "follow", label: "Follow-up", minutes: 20 }, { value: "yearly", label: "Yearly check-up", minutes: 45 }]
const REASONS = [{ value: "Check-up", icon: HeartPulseIcon, hue: "blue" }, { value: "Feeling unwell", icon: TemperatureIcon, hue: "coral" }, { value: "Pain", icon: BoneIcon, hue: "rose" }, { value: "Medicine refill", icon: CapsuleIcon, hue: "green" }, { value: "Test results", icon: TestTubeIcon, hue: "amber" }, { value: "Something else", icon: ChatIcon, hue: "violet" }] as const
const PAIN = [{ value: "1", label: "None" }, { value: "2", label: "A little" }, { value: "3", label: "Some" }, { value: "4", label: "A lot" }, { value: "5", label: "Worst" }]

/** What they chose so far, beside the question on a computer. */
function SoFar({ doctor }: { doctor: FoundDoctor }) {
  const { draft, profile } = useApp(), { desk } = useSize(); if (!desk) return null
  return <Card><View className="flex-row items-center gap-3"><Face who={doctor} size={42} /><View className="min-w-0 flex-1"><Text className="font-semibold">{doctor.name}</Text><Text className="text-sm/5 text-muted-foreground">{doctor.specialty}</Text></View></View><Pairs pairs={[["Visit", KINDS.find((k) => k.value === draft.kind)!.label], ["Where", draft.way === "video" ? "By video" : doctor.clinic], ["When", draft.day && draft.time ? whenWords(draft.day, draft.time) : "Pick a time"], ["For", profile.people.find((p) => p.id === draft.who)?.name ?? profile.name]]} /></Card>
}

/** Booking, one question on a page: when, who, why, how to pay, and a last look. */
export function Book({ step }: { step: string }) {
  const { draft } = useApp(), ask = useAsk(`doctor ${draft.doctor}`, () => source.doctor(draft.doctor)), doctor = ask.data, Step = STEPS[step as keyof typeof STEPS]
  if (!Step) return <Redirect href="/find" />
  // Somebody who opens this address by itself has chosen nothing yet.
  if (step !== "time" && !draft.time) return <Redirect href="/book/time" />
  return doctor ? <Step doctor={doctor} /> : <Page title="Book a visit" from="/find"><Answer ask={ask}>{() => null}</Answer></Page>
}
type StepProps = { doctor: FoundDoctor }

function Time({ doctor }: StepProps) {
  const { draft, setDraft } = useApp(), { moving } = draft, [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false)
  const week = useAsk(`week ${doctor.id} ${draft.week}`, () => source.week(doctor.id, draft.week)), old = useAsk(moving ? `visit ${moving}` : "no visit", async () => (moving ? source.visit(moving) : null)), { profile, change } = useApp()
  const day = week.data?.find((d) => d.day === draft.day) ?? week.data?.find((d) => d.times.length) ?? week.data?.[0], pick = (to: Partial<typeof draft>) => { setDraft(to); setWrong(null) }
  const nextFree = async () => { for (const w of draft.week ? [1] : [0, 1]) { const found = (await source.week(doctor.id, w).catch(() => [])).find((d) => d.times.length && (!day || d.day > day.day)); if (found) return pick({ week: w, day: found.day, time: null }) } toast.info("Times open two weeks ahead. Nothing else is free yet") }
  const next = async () => {
    if (!draft.time || !day) return setWrong("Pick a time first.")
    if (!moving) { setDraft({ day: day.day }); return go("/book/who") }
    setBusy(true)
    try { const r = await source.move(moving, { day: day.day, time: draft.time, way: draft.way }); if ("taken" in r) { setDraft({ time: null }); week.again(); setWrong(`${formatTime(draft.time)} was just taken. Your old time is still yours.`) } else { toast.success(`Moved to ${whenWords(day.day, draft.time)}`); setDraft(emptyDraft(doctor.id)); askAgain(); back(`/visit/${moving}`) } } catch { setWrong(LOST) } finally { setBusy(false) }
  }
  return (
    <Page title={moving ? "Change time" : "Pick a time"} from={`/doctor/${doctor.id}`} footer={<Press disabled={busy} onPress={next}>{draft.time ? `${moving ? "Move to" : "Continue with"} ${formatTime(draft.time)}` : "Continue"}</Press>}>
      <Two side={<SoFar doctor={doctor} />}>
        {moving ? old.data && <Note icon={CalendarIcon} title={`Now: ${whenWords(old.data.day, old.data.time)}`}>It stays yours until you pick a new time.</Note> : <Steps at={1} of={5} />}
        {doctor.ways.length > 1 && <Segmented size="lg" aria-label="How to meet" options={[{ value: "clinic", label: "At the clinic" }, { value: "video", label: "By video" }]} value={draft.way} onValueChange={(way) => pick({ way })} />}
        {!moving && <Chips line one label="Kind of visit" options={KINDS} on={(v) => v === draft.kind} onPress={(kind) => pick({ kind })} />}
        <Answer ask={week}>{(days) => <>
          <View className="gap-3"><View className="flex-row items-center justify-between"><Text role="heading" className="text-[17px]/6 font-semibold">{spanWords(days[0].day, days[days.length - 1].day)}</Text><View className="-my-2.5 -mr-2.5 flex-row"><Round plain icon={ChevronLeftIcon} label="Week before" onPress={() => (draft.week ? pick({ week: 0, day: null, time: null }) : toast.info("This is the first week with free times"))} /><Round plain icon={ChevronRightIcon} label="Week after" onPress={() => (draft.week ? toast.info("Times open two weeks ahead") : pick({ week: 1, day: null, time: null }))} /></View></View>
            <View role="radiogroup" aria-label="Day" className="flex-row gap-1.5">{days.map((d) => { const on = d.day === day?.day, ink = on ? "text-primary-foreground" : "text-muted-foreground"; return <Pressable key={d.day} role="radio" aria-checked={on} aria-label={`${shortWeekday(d.day)} ${Number(d.day.slice(8))}, ${d.times.length ? `${d.times.length} free` : "full"}`} onPress={() => pick({ day: d.day, time: null })} className={cn("min-h-19.5 min-w-0 flex-1 items-center justify-center rounded-inset border border-border bg-card active:bg-muted", on && "border-primary bg-primary active:bg-primary-hover")}><Text className={cn("text-xs/4", ink)}>{shortWeekday(d.day)}</Text><Text className={cn("text-[19px]/6.5 font-semibold", on && "text-primary-foreground")}>{Number(d.day.slice(8))}</Text><Text className={cn("text-xs/4", ink)}>{d.times.length ? `${d.times.length} free` : "Full"}</Text></Pressable> })}</View></View>
          {day?.times.length ? <FreeTimes times={day.times} value={draft.time} onValueChange={(time) => pick({ time, day: day.day })} /> : (
            <View className="items-center gap-3"><Picture picture={PEBBLE_ASLEEP} width={132} /><View><Text role="heading" className="text-center text-xl/7 font-semibold">This day is full</Text><Text className="text-center text-muted-foreground">Pick another day, or let us tell you if somebody cancels.</Text></View><View className="w-full gap-3"><List><SwitchRow title="Tell me if a time opens" detail="We hold it for you for 30 minutes" on={profile.notices.earlier} onChange={(earlier) => change({ notices: { ...profile.notices, earlier } })} /></List><Press tone="plain" onPress={nextFree}>Go to the next free day</Press></View></View>
          )}
        </>}</Answer><Wrong>{wrong}</Wrong>
      </Two>
    </Page>
  )
}

function Whom({ doctor }: StepProps) {
  const { draft, setDraft, profile } = useApp(), [adding, setAdding] = React.useState(false)
  return <><Page title="Who is it for?" from="/book/time" footer={<Press onPress={() => go("/book/reason")}>Continue</Press>}><Two side={<SoFar doctor={doctor} />}><Steps at={2} of={5} /><ChoiceCards columns={2} label="Who is it for?" value={[draft.who]} onValueChange={([who]) => setDraft({ who })} choices={profile.people.map((p) => ({ value: p.id, label: p.me ? `Me, ${p.name}` : p.name, detail: p.detail, hue: hueOf(p), picture: drawn(p, 75) ?? <Face who={p} size={84} /> }))} add={{ label: "Add someone", onPress: () => setAdding(true) }} /></Two></Page><AddPerson open={adding} onClose={() => setAdding(false)} onAdded={(who) => setDraft({ who })} /></>
}

function Reason({ doctor }: StepProps) {
  const { draft, setDraft } = useApp(), [wrong, setWrong] = React.useState<string | null>(null), [urgent, setUrgent] = React.useState(false), hurts = draft.reason === "Pain" || draft.reason === "Feeling unwell"
  return <>
    <Page title="What is it about?" from="/book/who" footer={<Press onPress={() => (draft.reason || draft.more.trim() ? go("/book/pay") : setWrong("Pick a reason or write one."))}>Continue</Press>}><Two side={<SoFar doctor={doctor} />}>
      <Steps at={3} of={5} />
      <View role="radiogroup" aria-label="Reason"><Cards most={2} least={2} gap={10}>{REASONS.map((r) => { const on = draft.reason === r.value; return <Pressable key={r.value} role="radio" aria-checked={on} aria-label={r.value} onPress={() => { setDraft({ reason: r.value, pain: undefined }); setWrong(null) }} className={cn("min-h-16 flex-row items-center gap-3 rounded-inset border-2 border-border bg-card p-2.5 active:bg-muted", on && "border-primary bg-accent")}><IconSpot icon={r.icon} hue={r.hue} size={42} /><Text className="min-w-0 flex-1 text-base/5 font-semibold">{r.value}</Text></Pressable> })}</Cards></View>
      {hurts && <FeelingScale label="How bad is it right now?" choices={PAIN} value={draft.pain ? String(draft.pain) : null} onValueChange={(v) => setDraft({ pain: Number(v) })} />}
      <Ask long label="Tell the doctor more" value={draft.more} onChange={(more) => { setDraft({ more }); setWrong(null) }} placeholder="When it started, and what makes it better or worse" hint="Only your care team reads this. You can leave it empty." />
      <Note tone="care" title="Chest pain, trouble breathing or heavy bleeding?" onPress={() => setUrgent(true)}>{`Do not wait for a visit. Call ${CLINIC.emergency}.`}</Note><Wrong>{wrong}</Wrong>
    </Two></Page><Urgent open={urgent} onClose={() => setUrgent(false)} />
  </>
}

function Pay({ doctor }: StepProps) {
  const { draft, setDraft, profile, signedIn, after } = useApp(), [other, setOther] = React.useState(false), price = useAsk(`price ${doctor.id} ${draft.kind} ${draft.pay}`, () => source.price(doctor.id, draft.kind, draft.pay)), alone = useAsk(`price ${doctor.id} ${draft.kind} self`, () => source.price(doctor.id, draft.kind, "self"))
  const next = () => { if (signedIn) return go("/book/review"); after.current = "/book/review"; go("/sign-in") }
  return <>
    <Page title="How will you pay?" from="/book/reason" footer={<Press onPress={next}>Continue</Press>}><Two side={<SoFar doctor={doctor} />}>
      <Steps at={4} of={5} />
      <Answer ask={price}>{(p) => <WhoPays label="You pay about" amount={p.youPay} insurance={p.shares.insurance} you={p.shares.you} lines={[{ label: KINDS.find((k) => k.value === draft.kind)!.label, amount: p.full }, ...(p.insurancePays ? [{ label: `${profile.insurer} may pay`, amount: `-${p.insurancePays}` }] : [])]} note={p.insurancePays ? "We check with your insurance before the visit and tell you if this changes." : "You pay after the visit. Ask the clinic about paying in parts."} />}</Answer>
      <RadioCards label="How to pay" value={draft.pay} onChange={(pay) => setDraft({ pay })} options={[{ value: "insurance", label: profile.insurer, detail: `Member ${profile.member}`, icon: CreditCardIcon, hue: "amber" }, { value: "self", label: "Pay myself", detail: alone.data ? `${alone.data.full} after the visit` : "After the visit", icon: BillIcon, hue: "green" }]} />
      <View className="items-center"><Press small tone="quiet" icon={PlusIcon} onPress={() => setOther(true)}>Use other insurance</Press></View>
    </Two></Page>{other && <InsuranceSheet open onClose={() => setOther(false)} onSaved={() => setDraft({ pay: "insurance" })} />}
  </>
}

function Review({ doctor }: StepProps) {
  const { draft, setDraft, profile, change, signedIn, after } = useApp(), [near, setNear] = React.useState<{ was: string; times: string[] } | null>(null), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false)
  const price = useAsk(`price ${doctor.id} ${draft.kind} ${draft.pay}`, () => source.price(doctor.id, draft.kind, draft.pay)), kind = KINDS.find((k) => k.value === draft.kind)!, who = profile.people.find((p) => p.id === draft.who) ?? profile.people[0]
  React.useEffect(() => { if (!signedIn) after.current = "/book/review" }, [signedIn, after])
  if (!signedIn) return <Redirect href="/sign-in" />
  const day = draft.day!, time = draft.time!, shown: Visit = { id: "draft", doctor, way: draft.way, kind: kind.label, minutes: kind.minutes, day, time, who: who.name, state: "booked" }
  const book = async () => {
    if (near) return setWrong("Pick one of the free times first.")
    setBusy(true); setWrong(null)
    try {
      const { week: _week, moving: _moving, key, ...order } = draft, r = await source.book({ ...order, day, time, remind: profile.notices.dayBefore, earlier: profile.notices.earlier }, key)
      if ("taken" in r) { setNear({ was: time, times: r.taken }); return }
      setDraft(emptyDraft(doctor.id)); askAgain(); toRoot("/visits"); go(`/booked/${r.booked}`)
    } catch { setWrong(LOST) } finally { setBusy(false) }
  }
  return (
    <Page title="Check and book" from="/book/pay" footer={<Press disabled={busy} onPress={book}>Book this visit</Press>}><Two side={<>
      <List><SwitchRow title="Remind me the day before" detail="By email and on this phone" on={profile.notices.dayBefore} onChange={(dayBefore) => change({ notices: { ...profile.notices, dayBefore } })} /><SwitchRow title="Offer me an earlier time" detail="If somebody cancels before then" on={profile.notices.earlier} onChange={(earlier) => change({ notices: { ...profile.notices, earlier } })} /></List>
      <Text className="text-sm/5 text-muted-foreground">Change or cancel for free until 24 hours before. After that the clinic may charge $25.</Text><Wrong>{wrong}</Wrong></>}>
      {near && <View className="gap-3"><Note tone="bad" title={`${formatTime(near.was)} was just taken`}>{near.times.length ? "Nothing was booked. These are the closest free times." : "Nothing was booked. Pick another time."}</Note><View className="flex-row gap-2">{near.times.map((t) => <View key={t} className="min-w-0 flex-1"><Press small tone="plain" onPress={() => { setDraft({ time: t, key: newKey() }); setNear(null); setWrong(null) }}>{formatTime(t)}</Press></View>)}</View></View>}
      <Ticket visit={shown} />
      <List>
        <Row icon={draft.way === "video" ? VideoIcon : CalendarIcon} title={`${draft.way === "video" ? "By video" : doctor.clinic}, ${kind.minutes} minutes`} detail={whenWords(day, time)} end={<Change />} says="Change" onPress={() => go("/book/time")} />
        <Row icon={UserCircleIcon} hue="violet" title={`For ${who.name}`} detail={draft.reason || "No reason given"} end={<Change />} says="Change" onPress={() => go("/book/who")} />
        <Row icon={CreditCardIcon} hue="amber" title={draft.pay === "insurance" ? profile.insurer : "Paying yourself"} detail={price.data ? `You pay about ${price.data.youPay}` : undefined} end={<Change />} says="Change" onPress={() => go("/book/pay")} />
      </List>
    </Two></Page>
  )
}
const STEPS = { time: Time, who: Whom, reason: Reason, pay: Pay, review: Review }

/** It is booked. What to do with it next. */
export function Booked({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), [calendar, setCalendar] = React.useState(false), { tablet } = useSize()
  return <><Page title="Booked" narrow="read" onBack={() => toRoot("/")} footer={<Press onPress={() => toRoot("/visits")}>See my visits</Press>}><Answer ask={ask}>{(v) => <>
    <DoneBanner picture={CLINIC_ART} wide={CLINIC_WIDE} title="You are booked" sceneClassName={tablet ? "rounded-panel" : "-mx-4"}>{`We emailed you the details. See you there, ${v.who.split(" ")[0]}.`}</DoneBanner><Ticket visit={v} />
    <List><Row icon={CalendarIcon} title="Add to my calendar" onPress={() => setCalendar(true)} /><Row icon={CheckSquareIcon} hue="amber" title="Answer 3 questions now" detail="Saves 10 minutes at the clinic" onPress={() => go(`/visit/${id}/questions`)} />{v.way === "clinic" ? <Row icon={LocationIcon} hue="rose" title="How to get there" detail={v.doctor.clinic} onPress={() => go(`/way/${v.doctor.id}`)} /> : <Row icon={VideoIcon} hue="teal" title="Test your camera" detail="So it works on the day" onPress={() => go(`/visit/${id}/camera`)} />}</List>
  </>}</Answer></Page>{ask.data && <ToCalendar open={calendar} onClose={() => setCalendar(false)} entry={ask.data} />}</>
}
