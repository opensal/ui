// The daily work of a clinic, on a phone or a tablet, with made-up people. The docs take each example from here, from its name to the next one. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import { ScrollView, useWindowDimensions, View } from "react-native"
import type { Edges } from "./Apps"
import { Picture } from "./src/native/motion/picture"
import { DayList } from "./src/native/staff/day-list"
import { Dictation } from "./src/native/staff/dictation"
import { Inbox } from "./src/native/staff/inbox"
import { MenuList } from "./src/native/staff/menu-list"
import { MessageThread } from "./src/native/staff/message-thread"
import { NextVisit } from "./src/native/staff/next-visit"
import { ConnectionBar, NoConnection } from "./src/native/staff/no-connection"
import { PatientBar } from "./src/native/staff/patient-bar"
import { PatientFinder } from "./src/native/staff/patient-finder"
import { RefillRequest } from "./src/native/staff/refill-request"
import { Schedule } from "./src/native/staff/schedule"
import { VitalTiles } from "./src/native/staff/vital-tiles"
import { SampleCard, SampleNote } from "./src/native/ui/sample-data"
import { TabBar } from "./src/native/ui/tab-bar"
import { Text } from "./src/native/ui/text"
import { PEOPLE } from "./src/shared/art/people"
import { CalendarIcon, CapsuleIcon, EditIcon, HomeIcon, InboxIcon, LabResultIcon, UsersIcon } from "./src/shared/icons"
import type { DictatedPart, DictationState, FoundPatient, InboxThread, ThreadMessage } from "./src/shared/staff"

const SPACE = globalThis as { lastSent?: string; serverDown?: boolean }
const server = (what: string) => { if (SPACE.serverDown) throw new Error("no"); SPACE.lastSent = what }
const Page = ({ top = 0, bottom = 0, children }: Edges & { children: React.ReactNode }) => <ScrollView keyboardShouldPersistTaps="handled" className="flex-1 bg-background" contentContainerClassName="px-4" contentContainerStyle={{ paddingTop: top + 16, paddingBottom: Math.max(24, bottom) }}>{children}</ScrollView>
const FACES = { rowan: <Picture picture={PEOPLE.rowan} width={39} />, ada: <Picture picture={PEOPLE.maya} width={39} />, ben: <Picture picture={PEOPLE.finn} width={39} /> }
const TALK: ThreadMessage[] = [{ id: "1", day: "Today", text: "Good morning Dr. Test. Can I take the new tablets with food?", at: "9:22 AM" }, { id: "2", day: "Today", mine: true, text: "Yes. Take one with breakfast and one with dinner.", at: "9:31 AM", state: "read" }, { id: "3", day: "Today", text: "Thank you! And is it fine with my allergy tablets?", at: "9:33 AM" }]

// Tabs at the bottom of a phone, and down the edge of a tablet.
function Tabs(e: Edges) {
  const [at, setAt] = React.useState("inbox"), side = useWindowDimensions().width >= 744, bar = <TabBar side={side} topInset={e.top} bottomInset={e.bottom} value={at} onValueChange={setAt} items={[{ value: "today", label: "Today", icon: HomeIcon }, { value: "patients", label: "Patients", icon: UsersIcon }, { value: "inbox", label: "Inbox", icon: InboxIcon, count: 3 }, { value: "calendar", label: "Calendar", icon: CalendarIcon }]} />
  return <View className={side ? "flex-1 flex-row bg-background" : "flex-1 bg-background"}>{side && bar}<View className="min-w-0 flex-1">{at === "inbox" ? <Box {...e} /> : at === "patients" ? <Find {...e} /> : at === "calendar" ? <Calendar {...e} /> : <Day {...e} />}</View>{!side && bar}</View>
}

// menu-list
function Needs(e: Edges) {
  return <Page {...e}><MenuList title="Needs you" count={3} items={[{ id: "k", title: "Potassium 6.2, Rowan Sample", detail: "From the lab, 9:10 AM", icon: LabResultIcon, hue: "rose", status: { kind: "critical" }, onPress: () => server("open k") }, { id: "refill", title: "Refill for Ada Example", detail: "Metformin 500 mg", icon: CapsuleIcon, hue: "teal", onPress: () => server("open refill") }, { id: "notes", title: "2 notes to sign", detail: "Oldest from yesterday", icon: EditIcon, hue: "amber", onPress: () => server("open notes") }]} /></Page>
}

// day-list
function Day(e: Edges) {
  return <Page {...e}><DayList onOpen={(v) => server(`open ${v.id}`)} visits={[{ id: "1", time: "09:00", name: "Ben Placeholder", reason: "Knee pain", place: "Room 1", state: "done", hue: "green", picture: FACES.ben }, { id: "2", time: "09:40", name: "Rowan Sample", reason: "Blood pressure", place: "Room 2", state: "next", picture: FACES.rowan }, { id: "3", time: "10:20", name: "Ada Example", reason: "Diabetes check", video: true, hue: "rose", picture: FACES.ada }, { id: "4", time: "11:00", name: "Cleo Example", reason: "First visit", state: "late", hue: "violet" }]} /></Page>
}

// next-visit
function Next(e: Edges) {
  return <Page {...e}><NextVisit when="Next, in 12 minutes" name="Rowan Sample" reason="Blood pressure, 20 minutes, Room 2" picture={<Picture picture={PEOPLE.rowan} width={96} />} onOpen={() => server("open")} onStart={() => server("start")} /></Page>
}

// inbox
function Box(e: Edges) {
  const [open, setOpen] = React.useState<string | null>(null), [messages, setMessages] = React.useState(TALK)
  const threads: InboxThread[] = [{ id: "ada", kind: "patient", name: "Ada Example", preview: "And is it fine with my allergy tablets?", when: "9:33", unread: 1, hue: "rose", picture: FACES.ada }, { id: "lab", kind: "result", name: "City Lab", preview: "Potassium 6.2, Rowan Sample", when: "9:10", unread: 1, urgent: true }, { id: "cleo", kind: "patient", name: "Cleo Example", preview: "Thank you! See you at 11.", when: "8:47", hue: "violet" }, { id: "pharmacy", kind: "refill", name: "Main Street Pharmacy", preview: "Refill request, metformin", when: "8:30", unread: 1 }, { id: "team", kind: "team", name: "Nurse Demo", preview: "Room 4 is ready for the ECG", when: "8:12" }]
  const thread = threads.find((t) => t.id === open)
  return (
    <Inbox {...e} threads={threads} open={open} onOpen={(t) => setOpen(t.id)} onWrite={() => server("write")}>
      {(beside) => thread && <MessageThread {...e} key={thread.id} {...thread} detail={thread.kind === "patient" ? "45 years, diabetes" : undefined} messages={thread.id === "ada" ? messages : [{ id: "1", day: "Today", text: thread.preview, at: thread.when }]} onBack={beside ? undefined : () => setOpen(null)} onOpenChart={() => server("chart")} onSend={(text) => { server(`message ${text}`); setMessages((all) => [...all, { id: String(all.length + 1), day: "Today", mine: true, text, at: "Now", state: "sent" }]) }} />}
    </Inbox>
  )
}

// message-thread
function Talk(e: Edges) {
  const [messages, setMessages] = React.useState(TALK)
  // Send it from your server, then show it. Return { error } when it didn't go.
  return <MessageThread {...e} name="Ada Example" detail="45 years, diabetes" hue="rose" picture={FACES.ada} messages={messages} suggestions={["Yes, they go together.", "Let me check and write back."]} onBack={() => server("back")} onOpenChart={() => server("chart")} onSend={(text) => { server(`message ${text}`); setMessages((all) => [...all, { id: String(all.length + 1), day: "Today", mine: true, text, at: "Now", state: "sent" }]) }} />
}

// dictation
function Dictate(e: Edges) {
  // In your app the state, the levels, the words and the parts come from your recorder and your own speech service.
  const [state, setState] = React.useState<DictationState>("listening"), [into, setInto] = React.useState("found"), [parts, setParts] = React.useState<DictatedPart[]>([{ id: "says", title: "What they say", text: "Headaches since October, worse after long days. Takes lisinopril every morning.", written: true }, { id: "found", title: "What you found", text: "Pressure 136/82, pulse 78. No swelling." }, { id: "plan", title: "Assessment and plan", text: "", written: true }])
  const change = (id: string, next: Partial<DictatedPart>) => setParts((all) => all.map((p) => (p.id === id ? { ...p, ...next } : p))), levels = Array.from({ length: 40 }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))
  return <Page {...e}><Dictation name="Rowan" state={state} agreed time={252} levels={levels} parts={parts} heard="and the headaches are worse after a long day. I take the lisinopril every morning." onStart={() => setState("listening")} onPause={() => setState("paused")} onStop={() => setState("done")} into={into} onInto={(id) => { server(`into ${id}`); setInto(id) }} onChange={(id, text) => change(id, { text })} onRead={(id) => { server(`read ${id}`); change(id, { written: false }) }} /></Page>
}

// schedule
function Calendar(e: Edges) {
  const [date, setDate] = React.useState("2026-12-30"), today = date === "2026-12-30"
  return (
    <Page {...e}>
      <Schedule date={date} onDateChange={setDate} start="09:00" end="14:00" now={today ? "09:28" : undefined} onOpen={(v) => server(`open ${v.id}`)} onBook={(c) => server(`book ${c.id}`)}
        columns={[{ id: "test", name: "Dr. Test", hue: "amber" }, { id: "sample", name: "Dr. Sample", hue: "green" }, { id: "nurse", name: "Nurse Demo", hue: "violet" }]}
        visits={!today ? [] : [{ id: "1", column: "test", start: "09:00", minutes: 40, name: "Ben Placeholder", detail: "knee pain", state: "done" }, { id: "2", column: "test", start: "09:40", minutes: 40, name: "Rowan Sample", detail: "blood pressure", hue: "blue", picture: <Picture picture={PEOPLE.rowan} width={30} /> }, { id: "3", column: "test", start: "10:20", minutes: 40, name: "Ada Example", detail: "by video", hue: "violet" }, { id: "4", column: "test", start: "11:00", minutes: 60, name: "Cleo Example", detail: "first visit", hue: "green" }, { id: "5", column: "test", start: "12:00", minutes: 60, name: "Lunch", blocked: true }, { id: "7", column: "sample", start: "10:20", minutes: 40, name: "Mia Test", detail: "vaccines", hue: "green" }, { id: "8", column: "sample", start: "10:40", minutes: 40, name: "Sam Sample", detail: "results", hue: "rose" }, { id: "9", column: "nurse", start: "10:40", minutes: 80, name: "Blood draws", detail: "6 people", hue: "amber" }]} />
    </Page>
  )
}

// patient-finder
function Find(e: Edges) {
  const all: FoundPatient[] = [{ id: "rowan", name: "Rowan Sample", born: "14 Mar 1968", recordNumber: "DEMO-0042", detail: "9:40, Room 2", picture: FACES.rowan }, { id: "ada", name: "Ada Example", born: "2 Jul 1981", recordNumber: "DEMO-0051", detail: "10:20, video", hue: "rose", picture: FACES.ada }, { id: "ben", name: "Ben Placeholder", born: "9 May 1975", recordNumber: "DEMO-0103", hue: "green", picture: FACES.ben }]
  // Search on your server, where you know who is asking.
  const search = async (words: string) => { server(`search ${words}`); return all.filter((p) => `${p.name} ${p.born} ${p.recordNumber}`.toLowerCase().includes(words.toLowerCase())) }
  return <Page {...e}><PatientFinder groups={[{ title: "Today", patients: all.slice(0, 2) }, { title: "Opened lately", patients: all.slice(2) }]} onSearch={search} onOpen={(p) => server(`open ${p.id}`)} onNew={() => server("new")} note="You see the patients of your clinic. Every chart you open is recorded." /></Page>
}

// patient-bar
function Bar(e: Edges) {
  return <Page {...e}><PatientBar name="Rowan Sample" age="58 years" recordNumber="DEMO-0042" allergies={["penicillin"]} picture={<Picture picture={PEOPLE.rowan} width={42} />} onBack={() => server("back")} onCall={() => server("call")} onMessage={() => server("message")} onStart={() => server("start")} /></Page>
}

// vital-tiles
function Vitals(e: Edges) {
  return <Page {...e}><VitalTiles onOpen={(v) => server(`open ${v.id}`)} vitals={[{ id: "bp", label: "Pressure", value: "136/82", unit: "mmHg", when: "today", status: "high" }, { id: "pulse", label: "Pulse", value: "78", unit: "a minute", when: "today" }, { id: "a1c", label: "HbA1c", value: "7.8", unit: "%", when: "October" }, { id: "weight", label: "Weight" }]} /></Page>
}

// refill-request
function RefillScreen(e: Edges) {
  const [answered, setAnswered] = React.useState<string>()
  return <Page {...e}><RefillRequest name="Ada Example" from="Asked by Main Street Pharmacy" refill={{ medicine: "Metformin 500 mg", directions: "One tablet, twice a day with food", amount: "180 tablets", refills: 1, lastGiven: "October 1, for 90 days" }} checks={[{ id: "allergy", label: "No allergy to it", detail: "Allergies checked today", status: "normal", word: "Fine" }, { id: "kidneys", label: "Kidneys, eGFR 74", detail: "October 12", status: "normal" }, { id: "seen", label: "Last seen 8 months ago", detail: "Your clinic asks for every 6", status: "high", word: "Late" }]} answered={answered} onAnswer={(a) => { server(`${a.answer} ${a.reason ?? ""}`); setAnswered(a.answer === "approved" ? "Approved by Dr. Test, just now." : `Declined by Dr. Test, just now. ${a.reason}`) }} /></Page>
}

// no-connection
function Offline(e: Edges) {
  // In your app, ask your network library whether there is a connection.
  return <View className="flex-1 bg-background"><ConnectionBar online={false} top={e.top} /><Page {...e} top={0}><NoConnection unsaved="Your note for Rowan" onRetry={() => server("retry")} phone="555 010 0100" /></Page></View>
}

// sample-data
function Samples(e: Edges) {
  const reason = "It isn’t connected yet. With real patients, this part is hidden.", row = (a: string, b: string) => <View className="flex-row justify-between gap-3"><Text className="shrink">{a}</Text><Text className="text-muted-foreground">{b}</Text></View>
  return <Page {...e}><View className="gap-4"><SampleNote>This page isn’t connected yet. With real patients it is hidden.</SampleNote><SampleCard title="Messages" reason={reason} bottomInset={e.bottom}>{row("“Is the new dose right?”", "Yesterday")}</SampleCard><SampleCard title="Money" reason={reason} bottomInset={e.bottom}>{row("Left to pay", "$40.00")}</SampleCard></View></Page>
}

export const DAILY: Record<string, (e: Edges) => React.ReactNode> = { dailytabs: Tabs, menulist: Needs, daylist: Day, nextvisit: Next, inbox: Box, messagethread: Talk, dictation: Dictate, schedule: Calendar, patientfinder: Find, patientbar: Bar, vitaltiles: Vitals, refillrequest: RefillScreen, noconnection: Offline, sampledata: Samples }
