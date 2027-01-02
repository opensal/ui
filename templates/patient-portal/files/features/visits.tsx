import * as React from "react"
import { View } from "react-native"

import { CarePath } from "@/components/opensal/patient/care-path"
import { VisitList } from "@/components/opensal/patient/visit-list"
import { VisitTicket } from "@/components/opensal/patient/visit-ticket"
import { BillIcon, LocationIcon, NavigateIcon, WalkingIcon, WheelchairIcon } from "@/components/opensal/shared/app-icons"
import { BloodPressureIcon, CalendarIcon, CapsuleIcon, CopyIcon, DownloadIcon, EditIcon, MessageIcon, NoteIcon, PlusIcon, TestTubeIcon, VideoIcon } from "@/components/opensal/shared/icons"
import { CheckSquareIcon, DoorIcon } from "@/components/opensal/shared/main-icons"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import type { Visit } from "@/data/source"
import { useApp } from "@/lib/app"
import { formatTime, longDay, shortMonth, untilWords, whenWords } from "@/lib/days"
import { go, toRoot } from "@/lib/go"
import { savePaper } from "@/lib/paper"
import { copy } from "@/lib/phone"
import { askAgain, useAsk } from "@/lib/use-ask"
import { comingUp, usePath } from "./home"
import { TownMap } from "./map"
import { Answer, Card, Chips, drawn, hueOf, List, LOST, Note, Nothing, Over, Page, Press, Round, Row, Section, Two, Wrong } from "./parts"
import { InMaps, Jot, ToCalendar } from "./sheets"

const stateOf = (v: Visit) => (v.state === "booked" ? (v.checkedIn ? "Checked in" : "Booked") : v.state === "finished" ? "Finished" : "Cancelled"), TONE = { booked: "good", finished: "quiet", cancelled: "bad" } as const
/** A visit as its ticket, the same on every page. */
export const Ticket = ({ visit: v }: { visit: Visit }) => <VisitTicket name={v.with.name} picture={drawn(v.with, 114)} hue={hueOf(v.with)} when={whenWords(v.day, v.time)} badge={v.state === "booked" ? untilWords(v.day) : stateOf(v)} parts={[{ label: "Visit", value: v.kind }, { label: "Where", value: v.way === "video" ? "By video" : CLINIC.name.split(" ")[0] }]} />

export function Visits() {
  const { person, newRequest } = useApp(), [when, setWhen] = React.useState<"up" | "past">("up"), ask = useAsk(`visits ${person.id}`, () => source.visits(person.id)), book = () => { newRequest(); go("/request") }
  return (
    <Page root title="Visits" narrow="read" aside={<Round icon={PlusIcon} label="Book a visit" onPress={book} />}><Segmented size="lg" aria-label="Which visits" options={[{ value: "up", label: "Coming up" }, { value: "past", label: "Past" }]} value={when} onValueChange={setWhen} />
      <Answer ask={ask}>{(all) => {
        const list = when === "up" ? comingUp(all) : all.filter((v) => v.state !== "booked").sort((a, b) => b.day.localeCompare(a.day))
        return list.length ? <VisitList visits={list.map((v) => ({ id: v.id, month: shortMonth(v.day), day: String(Number(v.day.slice(8))), title: v.kind, detail: v.with.name, time: `${formatTime(v.time)}, ${v.way === "video" ? "by video" : "at the clinic"}`, hue: hueOf(v.with), status: stateOf(v), tone: TONE[v.state] }))} onOpen={(v) => go(`/visit/${v.id}`)} /> : <Nothing title={when === "up" ? "No visits coming up" : "No visits yet"}>{when === "up" ? "Book one and it shows here." : "After a visit, its summary is here."}</Nothing>
      }}</Answer><Press icon={CalendarIcon} onPress={book}>Book a visit</Press></Page>
  )
}

export function OneVisit({ id }: { id: string }) {
  const { person, newRequest, setLetter, jot } = useApp(), ask = useAsk(`visit ${id}`, () => source.visit(id)), all = useAsk(`visits ${person.id}`, () => source.visits(person.id)), path = usePath(all.data), [over, setOver] = React.useState<"calendar" | "cancel" | "jot" | null>(null), v = ask.data, close = () => setOver(null)
  const write = (x: Visit) => { setLetter({ to: "doctor", text: x.state === "booked" ? `About my visit on ${whenWords(x.day, x.time)}: ` : `About my visit on ${longDay(x.day)}: ` }); go("/new-message") }
  return <>
    <Page title="Visit" from="/visits" footer={v && (v.state === "booked" ? <><Press tone="bad" onPress={() => setOver("cancel")}>Cancel</Press><Press onPress={() => { newRequest({ moving: v.id, way: v.way, why: v.kind }); go("/request") }}>Change time</Press></> : <Press onPress={() => { newRequest(); go("/request") }}>Book a visit</Press>)}>
      <Answer ask={ask}>{(x) => { const up = x.state === "booked", mine = !!person.me; return (
        <Two side={<List><Row who={x.with} title={x.with.name} detail={x.with.role} /><Row icon={EditIcon} title="Questions I want to ask" detail={jot || "So you do not forget"} onPress={() => setOver("jot")} /><Row icon={MessageIcon} hue="violet" title={up ? "Ask before the visit" : "Ask about this visit"} onPress={() => write(x)} /></List>}>
          <Ticket visit={x} />
          {mine && up && path?.visit.id === x.id && <Card className="px-2.5 py-4.5"><CarePath steps={path.steps.map((s) => (s.id === "visit" ? { ...s, onPress: () => go(x.way === "video" ? `/visit/${id}/camera` : "/way") } : s))} /></Card>}
          {up && <List>
            {mine && path?.visit.id === x.id && <Row icon={CheckSquareIcon} hue="amber" title={x.checkedIn ? "Checked in" : "Check in now"} detail={x.checkedIn ? "Done. See your form" : "About 5 minutes"} onPress={() => go(x.checkedIn ? "/check-in/done" : "/check-in/1")} />}
            {x.way === "video" ? <Row icon={VideoIcon} hue="teal" title="Join by video" detail="The room opens 15 minutes before" onPress={() => go(`/visit/${id}/camera`)} /> : <Row icon={LocationIcon} hue="rose" title="How to get there" detail={CLINIC.where} onPress={() => go("/way")} />}
            <Row icon={CalendarIcon} title="Add to my calendar" onPress={() => setOver("calendar")} />
          </List>}
          {x.short && <Card><Text role="heading" className="text-[17px]/6 font-semibold">In short</Text><Text>{x.short}</Text></Card>}
          {x.summary && <List><Row icon={NoteIcon} hue="violet" title="Visit summary" detail="What the doctor wrote" onPress={() => go(`/visit/${id}/summary`)} /><Row icon={TestTubeIcon} hue="amber" title="Results from this visit" detail="Cholesterol, blood count" onPress={() => go("/health/results")} /><Row icon={BillIcon} hue="green" title="Bill" onPress={() => go("/bills")} /></List>}
          {x.state === "cancelled" && <Note title="This visit is cancelled">Nothing to pay.</Note>}
        </Two>
      ) }}</Answer>
    </Page>{v && <><ToCalendar open={over === "calendar"} onClose={close} entry={v} /><CancelSheet visit={v} open={over === "cancel"} onClose={close} /></>}{over === "jot" && <Jot open onClose={close} />}
  </>
}
function CancelSheet({ visit, open, onClose }: { visit: Visit; open: boolean; onClose: () => void }) {
  const [why, setWhy] = React.useState<string | null>(null), [wrong, setWrong] = React.useState<string | null>(null), cancel = async () => { try { await source.cancel(visit.id, why); onClose(); askAgain(); toast.success("Visit cancelled. We emailed you") } catch { setWrong(LOST) } }
  return <Over open={open} onClose={onClose} title="Cancel this visit?" footer={<><Press tone="plain" onPress={onClose}>Keep visit</Press><Press tone="bad" onPress={cancel}>Cancel visit</Press></>}><Text className="text-muted-foreground">{`${whenWords(visit.day, visit.time)} with ${visit.with.name}. Free until 24 hours before.`}</Text><View className="gap-1.5"><Text className="font-medium">Why? You can skip this.</Text><Chips one label="Why" options={["I feel better", "The time does not work", "Something else"]} on={(x) => x === why} onPress={(x) => setWhy(x === why ? null : x)} /></View><Wrong>{wrong}</Wrong></Over>
}

const TODO = { medicine: [CapsuleIcon, "blue", "/health/medicines"], measure: [BloodPressureIcon, "rose", "/health/measurements"], visit: [CalendarIcon, "green", "/visits"] } as const
export function Summary({ id }: { id: string }) {
  const { setLetter } = useApp(), ask = useAsk(`visit ${id}`, () => source.visit(id)), v = ask.data, s = v?.summary
  return (
    <Page title="Visit summary" narrow="read" from={`/visit/${id}`} aside={s && <Round icon={DownloadIcon} label="Save a copy" onPress={() => savePaper({ title: "Visit summary", lines: [CLINIC.name, whenWords(v.day, v.time), `${v.with.name}, ${v.kind.toLowerCase()}`, s.short, ...s.todo.map((t) => [t.title, t.detail ?? ""] as const), ["Talked about", s.about], `Signed by ${s.signed} on ${longDay(v.day)}.`] })} />} footer={s && <><Press tone="plain" onPress={() => go("/you/correct")}>Not right?</Press><Press onPress={() => { setLetter({ to: "doctor", text: `About my visit on ${longDay(v.day)}: ` }); go("/new-message") }}>Ask about this</Press></>}>
      <Answer ask={ask}>{(x) => <><View><Text className="text-xl/7 font-semibold">{whenWords(x.day, x.time)}</Text><Text className="text-muted-foreground">{`${x.with.name}, ${x.kind.toLowerCase()}`}</Text></View>{x.summary ? <><Section title="In short"><Text>{x.summary.short}</Text></Section><Section title="What to do"><List>{x.summary.todo.map((t) => <Row key={t.title} icon={TODO[t.to][0]} hue={TODO[t.to][1]} title={t.title} detail={t.detail} onPress={() => (t.to === "visit" ? toRoot("/visits") : go(TODO[t.to][2]))} />)}</List></Section><Section title="Talked about"><Text className="text-muted-foreground">{x.summary.about}</Text></Section><Text className="text-sm/5 text-muted-foreground">{`Signed by ${x.summary.signed} on ${longDay(x.day)}.`}</Text></> : <Note title="Not written yet">We tell you when it is ready.</Note>}</>}</Answer>
    </Page>
  )
}

const ARRIVING = { door: [DoorIcon, "violet"], steps: [WheelchairIcon, "green"], parking: [WalkingIcon, "amber"] } as const
export function TheWay() {
  const [maps, setMaps] = React.useState(false)
  return <><Page title="How to get there" from="/visits" footer={<><Press tone="plain" icon={CopyIcon} onPress={() => copy(CLINIC.address, "Address copied")}>Copy address</Press><Press icon={NavigateIcon} onPress={() => setMaps(true)}>Open in maps</Press></>}><Two side={<List>{CLINIC.arriving.map(([about, title, detail]) => <Row key={about} icon={ARRIVING[about][0]} hue={ARRIVING[about][1]} title={title} detail={detail} />)}</List>}><TownMap pins={[{ id: "clinic", label: CLINIC.name, says: CLINIC.name, x: 50, y: 52, on: true }]} /></Two></Page><InMaps open={maps} onClose={() => setMaps(false)} address={`${CLINIC.name}, ${CLINIC.address}`} /></>
}
