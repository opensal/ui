// The main screens of a health record on a phone, with made-up people. The docs take each screen's example from here, from its name to the next one. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import type { Edges } from "./Apps"
import { CallBoardScreen } from "./src/native/main/call-board"
import { CallNoteScreen } from "./src/native/main/call-note"
import { CallPictureScreen } from "./src/native/main/call-picture"
import { ChartBodyScreen } from "./src/native/main/chart-body"
import { ChartStoryScreen } from "./src/native/main/chart-story"
import { ChartVisitScreen } from "./src/native/main/chart-visit"
import { FillBodyScreen } from "./src/native/main/fill-body"
import { FillPageScreen } from "./src/native/main/fill-page"
import { FillScaleScreen } from "./src/native/main/fill-scale"
import { HomeDayScreen } from "./src/native/main/home-day"
import { HomeFloorScreen } from "./src/native/main/home-floor"
import { HomeNumbersScreen } from "./src/native/main/home-numbers"
import { SignPaperScreen } from "./src/native/main/sign-paper"
import { HowManyPicture, LessPainPicture, NeedlePicture, PersonPicture } from "./src/native/main/sign-pictures"
import { SignTogetherScreen } from "./src/native/main/sign-together"
import { SignWordsScreen } from "./src/native/main/sign-words"
import { TabBar } from "./src/native/ui/tab-bar"
import { HeartPulseIcon } from "./src/shared/app-icons"
import { DOCTOR, PATIENT, PEOPLE, RELATIVE } from "./src/shared/art/people"
import { AllergyIcon, CalendarIcon, CapsuleIcon, CheckIcon, EyeIcon, GlucoseIcon, HomeIcon, LabResultIcon, MessageIcon, UserIcon, VisitIcon } from "./src/shared/icons"
import type { CallPerson, BoardStroke, HeardLine } from "./src/shared/main/call"
import type { BodyArea, ChartDifference } from "./src/shared/main/chart"
import type { FillAnswers } from "./src/shared/main/form"
import type { DayVisit, FloorPerson, FloorRoom, NumbersDay, NumbersPeriod } from "./src/shared/main/home"
import type { SignEvent, SignPerson } from "./src/shared/main/sign"
import { BedIcon, BoneIcon, KidneysIcon, MailSendIcon, PadlockIcon } from "./src/shared/main-icons"

const NOTHING = () => {}
const ROWAN = { name: "Rowan Sample", initials: "RS", about: "58 years, born 14 Mar 1968", age: "58 years", record: "DEMO-0042", warning: "Allergic to penicillin" }

// chart-visit
function ChartVisit(e: Edges) {
  const [differences, setDifferences] = React.useState<ChartDifference[]>([{ id: "allergy", kind: "Allergy", theirs: "Shellfish, lip swelling", chart: "Not on the chart yet" }, { id: "phone", kind: "Phone", theirs: "555 0188", chart: "The chart says 555 0142" }, { id: "medicine", kind: "Medicine", theirs: "Ibuprofen 400 mg, most days", chart: "Not on the chart yet" }])
  return <ChartVisitScreen {...e} person={ROWAN} place={{ title: "In room 2 since 9:22", detail: "Blood pressure and diabetes" }}
    measures={[{ id: "k", label: "Potassium", icon: LabResultIcon, hue: "rose", value: "6.2", status: { kind: "critical" } }, { id: "bp", label: "Blood pressure", icon: LabResultIcon, hue: "violet", value: "136/82", status: { kind: "high" } }]}
    differences={differences} onChoose={(d, choice) => setDifferences((all) => all.map((x) => (x.id === d.id ? { ...x, choice: choice ?? undefined } : x)))} words={{ form: "Her form differs", use: "Use hers" }}
    onBack={NOTHING} onMessage={NOTHING} onMore={NOTHING} onDictate={NOTHING} onStartNote={NOTHING} />
}

// chart-story
const points = (all: [number, number][]) => all.map(([at, value]) => ({ at, value }))
function ChartStory(e: Edges) {
  return <ChartStoryScreen {...e} person={ROWAN} onBack={NOTHING} onSearch={NOTHING} onMore={NOTHING} onStartNote={NOTHING}
      moments={[
        { id: "1", at: 2024.12, icon: VisitIcon, when: "12 February 2024", title: "First visit", text: "Tired and thirsty for months. Blood sugar was high, so she started metformin the same day.", numbers: [{ value: "9.4", label: "HbA1c, %" }, { value: "168/96", label: "Blood pressure" }] },
        { id: "2", at: 2024.46, icon: BedIcon, when: "18 June 2024", title: "Three nights in hospital", text: "A stomach infection left her very dry. Her kidneys dipped and came most of the way back.", numbers: [{ value: "60", label: "eGFR" }, { value: "3", label: "nights" }] },
        { id: "3", at: 2024.95, icon: CapsuleIcon, when: "12 December 2024", title: "Started lisinopril", text: "To protect her kidneys and bring her blood pressure down.", numbers: [{ value: "152/90", label: "Before" }, { value: "138/84", label: "After 3 months" }] },
        { id: "4", at: 2025.42, icon: VisitIcon, when: "3 June 2025", title: "Diabetes check", text: "Walking every day. She asked for a plan she can keep on her phone.", numbers: [{ value: "8.6", label: "HbA1c, %" }, { value: "-4 kg", label: "Since 2024" }] },
        { id: "5", at: 2025.86, icon: LabResultIcon, when: "10 November 2025", title: "Kidney result", value: "54", text: "Now stage 3a. She was told in person and has a copy in her language.", numbers: [{ value: "54", label: "eGFR" }, { value: "Stage 3a", label: "New problem" }] },
        { id: "6", at: 2026.44, icon: CapsuleIcon, when: "9 June 2026", title: "Started atorvastatin", text: "Her heart risk was over the clinic’s limit. No side effects at six weeks.", numbers: [{ value: "4.1", label: "LDL, mmol/L" }, { value: "2.3", label: "After 3 months" }] },
        { id: "7", at: 2026.72, icon: VisitIcon, when: "14 September 2026", title: "New knee pain", text: "Left knee, worse on stairs. Sent to physiotherapy. She now takes ibuprofen for it.", numbers: [{ value: "6 of 10", label: "Pain" }, { value: "4", label: "Sessions so far" }] },
        { id: "8", at: 2026.985, icon: LabResultIcon, critical: true, when: "Today, 9:10 AM", title: "Potassium is too high", value: "6.2", text: "It was 5.3 in November. Ibuprofen with lisinopril and weak kidneys can do this.", numbers: [{ value: "6.2", label: "mmol/L today" }, { value: "48", label: "eGFR" }, { value: "5.3", label: "in November" }] },
      ]}
      lines={[
        { id: "egfr", label: "Kidneys", unit: "eGFR", ink: "teal", low: 46, high: 72, points: points([[2024.12, 71], [2024.5, 60], [2024.95, 63], [2025.42, 58], [2025.86, 54], [2026.44, 52], [2026.72, 50], [2026.985, 48]]) },
        { id: "a1c", label: "Blood sugar", unit: "HbA1c, %", short: "HbA1c, %", ink: "violet", low: 7.7, high: 9.5, points: points([[2024.12, 9.4], [2024.95, 8.8], [2025.42, 8.6], [2025.86, 8.4], [2026.44, 8.1], [2026.72, 7.9], [2026.985, 7.8]]) },
      ]} />
}

// chart-body
const lately = (all: [string, string][]) => all.map(([when, what]) => ({ when, what }))
const AREAS: BodyArea[] = [
  { id: "heart", name: "Heart", title: "Heart and pressure", icon: HeartPulseIcon, hue: "rose", at: [143, 142], summary: "Blood pressure 136/82", status: { kind: "high" }, since: "Since 2017", text: "Close to her goal of 130/80. No chest pain, no swelling.", measure: { label: "Blood pressure, mmHg", note: "goal 130", value: "136", values: [152, 146, 141, 138, 137, 136], line: 130 }, medicines: [{ name: "Lisinopril", dose: "20 mg, mornings" }, { name: "Atorvastatin", dose: "40 mg, at night" }], lately: lately([["Today", "136/82 before the visit"], ["9 Nov", "Goal moved to 130/80"], ["3 Jun", "Walking every day"]]), watch: "Lisinopril can raise potassium. Check it before a refill." },
  { id: "kidneys", name: "Kidneys", icon: KidneysIcon, hue: "teal", at: [104, 222], summary: "Potassium 6.2", status: { kind: "critical" }, since: "Since 2024", text: "Slowly losing strength, about 7 points a year. Potassium is 6.2 today.", measure: { label: "eGFR, mL/min", note: "60 is the lower limit", value: "48", values: [71, 60, 58, 54, 50, 48], line: 60 }, medicines: [{ name: "Lisinopril", dose: "20 mg, mornings" }], lately: lately([["Today", "Potassium 6.2, critical"], ["9 Nov", "Potassium 5.3, high"], ["12 Nov", "Told in person, copy given"]]), watch: "She takes ibuprofen for her knee. It can harm weak kidneys." },
  { id: "sugar", name: "Blood sugar", icon: GlucoseIcon, hue: "violet", at: [146, 204], summary: "Type 2, 7.8 %", status: { kind: "high" }, since: "Since 2019", text: "Going down at every check for three years.", measure: { label: "HbA1c, %", note: "goal 7.0", value: "7.8", values: [9.4, 8.8, 8.6, 8.4, 8.1, 7.8], line: 7 }, medicines: [{ name: "Metformin", dose: "500 mg, twice a day" }], lately: lately([["9 Nov", "HbA1c 7.8 percent"], ["14 Sep", "HbA1c 7.9 percent"], ["9 Jun", "Feet checked, all fine"]]), watch: "Metformin needs a kidney check at this level." },
  { id: "eyes", name: "Eyes", icon: EyeIcon, hue: "blue", at: [140, 40], summary: "No damage seen", status: { kind: "normal" }, since: "Checked in October", text: "No damage from diabetes in either eye.", measure: { label: "Years without damage", value: "3", values: [1, 1.4, 1.8, 2.2, 2.6, 3] }, medicines: [], lately: lately([["2 Oct", "Photo of both eyes"], ["4 Oct", "Result sent to her phone"], ["8 Oct 25", "Photo, no damage"]]), watch: "Next eye photo is due in October 2027." },
  { id: "knee", name: "Left knee", icon: BoneIcon, hue: "amber", at: [156, 376], summary: "Pain 6 of 10", status: { kind: "pending", label: "Asked" }, since: "Since September", text: "Hurts on stairs. Four physiotherapy sessions so far.", measure: { label: "Pain, 0 to 10", value: "6", values: [3, 5, 7, 7, 6, 6], line: 0 }, medicines: [{ name: "Ibuprofen", dose: "400 mg, her own" }], lately: lately([["20 Dec", "Fourth physiotherapy session"], ["22 Sep", "X-ray, no break"], ["14 Sep", "First told us"]]), watch: "Ibuprofen came from her intake form. Nobody has checked it yet." },
]

const ChartBody = (e: Edges) => <ChartBodyScreen {...e} person={ROWAN} areas={AREAS} defaultArea="kidneys" side="Her" onAddToNote={NOTHING} onBack={NOTHING} onMore={NOTHING} />

// call-note
const MAYA: CallPerson<React.ReactNode> = { id: "maya", name: "Maya", drawing: PATIENT }, YOU: CallPerson<React.ReactNode> = { id: "you", name: "You", drawing: DOCTOR }, SAID = "The headaches are less often now. Maybe once a week, and mostly in the evening."
function useCall() {
  const [seconds, setSeconds] = React.useState(754), [media, onMediaChange] = React.useState({ microphone: true, camera: true, captions: true })
  React.useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t) }, [])
  return { seconds, media, onMediaChange }
}
function CallNote(e: Edges) {
  const call = useCall(), [note, setNote] = React.useState("Headaches started in October.\nWorse after long days at work.\nShe measures her pressure every Monday."), [heard, setHeard] = React.useState<HeardLine[]>([{ id: "1", text: "Headaches about once a week." }, { id: "2", text: "They come in the evening." }, { id: "3", text: "No cough and no dizziness on lisinopril." }])
  return <CallNoteScreen {...e} {...call} person={MAYA} self={YOU} warning="Allergic to sulfa drugs" note={{ id: "says", label: "She says", text: note }} onNoteChange={setNote}
    heard={heard} onAddHeard={(line) => { setNote((n) => `${n}\n${line.text}`); setHeard((all) => all.map((h) => (h.id === line.id ? { ...h, added: true } : h))) }}
    facts={[{ id: "0", label: "Blood pressure", value: "128/80" }, { id: "1", label: "Lisinopril", value: "10 mg, mornings" }, { id: "2", label: "Last visit", value: "16 November" }, { id: "3", label: "Potassium", value: "4.4", status: { kind: "normal" } }, { id: "4", label: "Pregnancy", value: "Not pregnant" }]} onLeave={NOTHING} />
}

// call-picture
function CallPicture(e: Edges) {
  const call = useCall(), [waiting, setWaiting] = React.useState<CallPerson<React.ReactNode> | undefined>({ id: "sam", name: "Sam", role: "Maya’s sister. She was invited.", drawing: RELATIVE }), [guests, setGuests] = React.useState<CallPerson<React.ReactNode>[]>([])
  return <CallPictureScreen {...e} {...call} person={MAYA} self={YOU} warning="Allergic to sulfa drugs" caption={SAID} waiting={waiting} guests={guests} onLetIn={(p) => { setGuests((all) => [...all, p]); setWaiting(undefined) }} onTurnAway={() => setWaiting(undefined)} onBack={NOTHING} onMore={NOTHING} onLeave={NOTHING} />
}

// call-board
// Points are thousandths of the chart, so this circle is around 18 November on every screen.
const CIRCLE: BoardStroke = { id: "1", by: "dr", color: "rose", path: "M145 345C139 218 246 182 348 209C455 241 484 377 409 445C328 509 154 491 145 332" }
const BOARD = {
  title: "Your blood pressure since November", 
  summary: "Blood pressure fell from 146 to 128 in seven weeks. The space around 18 November is circled, with the words New tablet.",
  readings: { from: 115, to: 153, ticks: [120, 130, 140, 150], goal: { label: "Where we want it", from: 115, to: 130 }, points: [{ label: "3 Nov", value: 146 }, { label: "10 Nov", value: 141 }, { label: "18 Nov", value: 139 }, { label: "1 Dec", value: 134 }, { label: "14 Dec", value: 131 }, { label: "Today", value: 128, now: true }] },
}
function CallBoard(e: Edges) {
  const { media, onMediaChange } = useCall(), [strokes, setStrokes] = React.useState([CIRCLE])
  return <CallBoardScreen {...e} media={media} onMediaChange={onMediaChange} person={{ id: "dr", name: "Dr. Test", drawing: DOCTOR }} self={{ id: "maya", name: "You", drawing: PATIENT }} board={BOARD} strokes={strokes} onDraw={(s) => setStrokes((all) => [...all, { ...s, id: String(all.length + 1), by: "you" }])}
    words={[{ id: "w1", by: "dr", color: "rose", at: [380, 164], text: "New tablet" }]} pointers={[{ name: "Dr. Test", color: "rose", at: [489, 196] }]}
    agreed={[{ id: "1", text: "Keep taking lisinopril", detail: "10 mg, every morning", on: true }, { id: "2", text: "Measure on Mondays", detail: "Before breakfast, sitting down", on: true }]} onLeave={NOTHING} />
}

// home-day
const HomeBar = ({ bottom }: Edges) => <TabBar value="home" onValueChange={NOTHING} bottomInset={bottom + 4} items={[{ value: "home", label: "Home", icon: HomeIcon }, { value: "visits", label: "Visits", icon: CalendarIcon }, { value: "messages", label: "Messages", icon: MessageIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const NEW: Record<string, Pick<DayVisit, "alert" | "before">> = {
  "Rowan Sample": { alert: "Potassium 6.2, critical", before: [{ id: "1", tone: "critical", text: "Potassium is 6.2, critical" }, { id: "2", tone: "warning", text: "Her form adds a shellfish allergy" }, { id: "3", tone: "note", text: "She wants to talk about her knee" }] },
  "Maya Placeholder": { alert: "Allergic to sulfa drugs", before: [{ id: "1", tone: "critical", text: "Allergic to sulfa drugs" }, { id: "2", tone: "good", text: "Pressure at home is 128/80" }, { id: "3", tone: "note", text: "Asks if she can stop the tablets" }] },
}
/** Turns a row of your schedule into a visit for the screen. */
function visit(id: string, start: number, minutes: number, name: string, reason: string, state: DayVisit["state"], by: string, face?: keyof typeof PEOPLE): DayVisit {
  const at = `${((Math.floor(start) + 11) % 12) + 1}:${String(Math.round((start % 1) * 60)).padStart(2, "0")}`
  return {
    id, start, minutes, name, reason, state, short: face && name.split(" ")[0], drawing: face && PEOPLE[face],
    lead: state === "now" ? (by === "Dr. Test" ? "With you now, room 2" : `With ${by} now`) : state === "done" ? `Done at ${at}` : `Next with ${by}, ${at}`,
    action: state === "now" ? "Start note" : state === "done" ? "Read the note" : reason.startsWith("Video") ? "Join the call" : "Call in",
    ...(NEW[name] ?? { before: [{ id: "1", tone: "good", text: "No known allergies" }, { id: "2", tone: "note", text: `Reason: ${reason}` }, { id: "3", tone: "quiet", text: "Nothing new since the last visit" }] }),
  }
}
const VISITS = [visit("1", 9, 30, "Finn Mockup", "Blood pressure", "done", "Dr. Test", "finn"), visit("2", 9.5, 45, "Rowan Sample", "Diabetes and pressure", "now", "Dr. Test", "rowan"), visit("3", 10.5, 30, "Maya Placeholder", "Video, headaches", "booked", "Dr. Test", "maya"), visit("4", 11.25, 45, "Iris Trial", "First visit", "booked", "Dr. Test", "iris"), visit("5", 13.5, 30, "Esme Fixture", "Results", "booked", "Dr. Test", "esme"), visit("6", 14.25, 45, "Noor Example", "Yearly check", "booked", "Dr. Test", "noor")]
function HomeDay(e: Edges) {
  const [open, setOpen] = React.useState("2")
  return <HomeDayScreen {...e} title="Good morning" detail="Monday 28 December, 9:41" initials="DT" visits={VISITS} visit={open} onVisitChange={(v) => setOpen(v.id)} needs={4} unread={3} onOpenChart={NOTHING} onShowNeeds={NOTHING} onShowMessages={NOTHING} bar={<HomeBar {...e} />} />
}

// home-floor
function HomeFloor(e: Edges) {
  const [rooms, setRooms] = React.useState<FloorRoom[]>([
    { id: "1", name: "Room 1", person: { id: "ben", name: "Ben Demo", for: "Dr. Sample", minutes: 12, drawing: PEOPLE.finn } },
    { id: "2", name: "Room 2", person: { id: "rowan", name: "Rowan Sample", for: "Dr. Test", minutes: 19, drawing: PEOPLE.rowan } },
    { id: "3", name: "Room 3", person: { id: "lou", name: "Lou Mockup", for: "Nurse Demo", minutes: 4, drawing: PEOPLE.esme } },
    { id: "4", name: "Room 4" }, { id: "5", name: "Room 5" },
  ])
  const [waiting, setWaiting] = React.useState<FloorPerson[]>([
    { id: "maya", name: "Maya Placeholder", for: "Dr. Test", minutes: 14, drawing: PEOPLE.maya }, { id: "iris", name: "Iris Trial", for: "Dr. Test", minutes: 9, drawing: PEOPLE.iris },
    { id: "theo", name: "Theo Demo and mum", for: "Dr. Sample", minutes: 6, drawing: PEOPLE.theo }, { id: "noor", name: "Noor Example", for: "Nurse Demo", minutes: 2, drawing: PEOPLE.noor },
  ])
  return <HomeFloorScreen {...e} title="The floor now" rooms={rooms} waiting={waiting} onBring={(person, room) => { setRooms((all) => all.map((r) => (r.id === room.id ? { ...r, person: { ...person, minutes: 0 } } : r))); setWaiting((all) => all.filter((p) => p.id !== person.id)) }} lab={{ name: "Lab", detail: "2 people", note: "About 5 minutes" }} onCheckIn={NOTHING} bar={<HomeBar {...e} />} />
}

// home-numbers
const days = (all: [number, number, number][]): NumbersDay[] => all.map(([inPerson, video, missed], i) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i], inPerson, video, missed }))
const SAME = { forms: { outOfTen: 9, note: "Filled in at home" }, results: { count: 6, note: "2 are older than 3 days", days: [5.2, 4.6, 3, 2.4, 1.4, 1.4], late: 3 } }, HOURS = [18, 34, 60, 42, 26, 30, 38, 22]
const PERIODS: NumbersPeriod[] = [
  { id: "week", label: "Last week", days: days([[16, 5, 1], [19, 4, 1], [15, 6, 2], [21, 4, 1], [13, 6, 2], [5, 2, 0]]), note: "last week, 9 more than the week before", shortNote: "9 more than before", missed: { count: 7, note: "A text the day before helps" }, wait: { minutes: 11, note: "Longest around 11 AM", hours: HOURS }, ...SAME, money: { paid: "$9,240", billed: "$11,600", card: 0.42, cash: 0.15, insurance: 0.23 }, people: [{ name: "Dr. Test", visits: 49 }, { name: "Dr. Sample", visits: 42 }, { name: "Nurse Demo", visits: 25 }] },
  { id: "month", label: "December", days: days([[72, 18, 6], [80, 20, 4], [66, 22, 8], [84, 16, 5], [58, 24, 7], [22, 6, 2]]), note: "in December", missed: { count: 32, note: "A text the day before helps" }, wait: { minutes: 14, note: "Longest around 11 AM", hours: HOURS }, ...SAME, money: { paid: "$38,400", billed: "$44,100", card: 0.46, cash: 0.17, insurance: 0.24 }, people: [{ name: "Dr. Test", visits: 201 }, { name: "Dr. Sample", visits: 174 }, { name: "Nurse Demo", visits: 113 }] },
]
const HomeNumbers = (e: Edges) => <HomeNumbersScreen {...e} title="How we are doing" periods={PERIODS} advice={{ title: "Wednesday and Friday lose the most visits.", text: "Four of the seven people who did not come had no phone number on file.", action: "See the four", onAction: NOTHING }} bar={<HomeBar {...e} />} />

// fill-page
function FillPage(e: Edges) {
  const [answers, setAnswers] = React.useState<FillAnswers>({ why: "My left knee hurts on the stairs", smoke: "No, never", ill: ["Penicillin"] })
  return <FillPageScreen {...e} title="New patient form" detail="Example Clinic. Saved as you go" page={{ at: 1, of: 3 }} answers={answers} onAnswer={(q, answer) => setAnswers((all) => ({ ...all, [q.id]: answer }))} onBack={NOTHING} onNext={NOTHING}
    questions={[{ id: "why", kind: "text", text: "What brings you in today?", required: true }, { id: "smoke", kind: "one", text: "Do you smoke?", options: ["No, never", "I used to", "Yes"], required: true }, { id: "ill", kind: "many", text: "Has a medicine ever made you ill?", options: ["Penicillin", "Aspirin", "Latex", "Something else", "None of these"], none: "None of these" }]} />
}

// fill-scale
function FillScale(e: Edges) {
  // Start your own with null, so the patient has to answer.
  const [pain, setPain] = React.useState<number | null>(7)
  return <FillScaleScreen {...e} question="How bad is the pain in your left knee?" page={{ at: 3, of: 5 }} value={pain} onValueChange={setPain} urgentFrom={7} urgentMessage="Your clinic will see this at once. If you need help now, call your local emergency number." language="English" onLanguage={NOTHING} onBack={NOTHING} onNext={NOTHING} />
}

// fill-body
function FillBody(e: Edges) {
  const [spots, setSpots] = React.useState(["left-shoulder"])
  return <FillBodyScreen {...e} question="Where does it hurt?" page={{ at: 5, of: 8 }} value={spots} onValueChange={setSpots} onBack={NOTHING} onNext={NOTHING} />
}

// sign-paper
// Wording for the picture only. Use your own approved text.
const SignPaper = (e: Edges) => <SignPaperScreen {...e} title="Knee injection consent" detail="Page 1 of 2" signer="Rowan Sample" heading="Consent for a steroid injection in the left knee" paragraphs={["A steroid will be put into my left knee with a thin needle, to bring down the swelling and the pain.", "The risks are soreness for a day or two, a rise in blood sugar for some days and, rarely, an infection in the joint.", "I can change my mind at any time before it is done."]} onBack={NOTHING} onLanguage={NOTHING} onFinish={NOTHING} />

// sign-words
// Words and numbers for the picture only. Use your own approved text.
const SignWords = (e: Edges) => <SignWordsScreen {...e} signer={{ name: "Rowan Sample", short: "Rowan" }} doctor="Dr. Test" onReadAloud={NOTHING} onFullPaper={NOTHING} onBack={NOTHING} onSign={NOTHING} onDecline={NOTHING}
  parts={[
        { id: "what", hue: "violet", title: "What happens", text: "A thin needle puts a steroid into your left knee. It takes about five minutes.", picture: (width) => <NeedlePicture width={width} label="A knee from the side, with a thin needle going into the space behind the kneecap" /> },
        { id: "help", hue: "green", title: "How it can help", text: "Less swelling and less pain, for weeks or months. For some people it does nothing.", picture: (width) => <LessPainPicture width={width} label="Pain goes down in the first weeks and stays lower for a while" values={[100, 94.7, 81, 52.6, 31.6, 23.2, 23.2, 28.4, 31.6, 33.7, 36.8]} from="Today" to="3 months" /> },
        { id: "wrong", hue: "amber", title: "What can go wrong", text: "Sore for a day or two. Your blood sugar may go up for some days. Rarely, an infection.", picture: (width) => <HowManyPicture width={width} label="Of 20 people, about 4 are sore for a day or two" count={4} note="About 4 in 20 are sore. Example number." /> },
        { id: "no", hue: "blue", title: "You can say no", text: "Exercise, tablets or waiting are other choices. You can change your mind until it is done.", picture: (width) => <PersonPicture width={width} label="A person, thinking it over" picture={PEOPLE.rowan} /> },
      ]} />

// sign-together
// Made-up signatures, as the pad gives them back.
const ROWAN_INK = "M130 217C180 42 239 25 247 83C255 158 147 250 189 258C239 267 264 150 305 158C339 167 289 250 330 250C372 250 380 167 414 175C447 183 397 258 447 250C497 242 505 58 547 50C580 50 505 242 547 250C589 258 614 183 655 183C689 192 639 258 697 242C730 233 764 208 830 192"
const DOCTOR_INK = "M130 167C164 58 222 58 214 142C205 233 155 250 155 200C164 142 280 125 314 183C330 225 272 242 280 200C297 158 355 167 355 208C364 242 405 183 422 167C439 158 414 233 447 233C497 225 514 83 539 67C555 75 505 225 547 233C597 233 647 192 722 183"
function SignTogether(e: Edges) {
  const [people, setPeople] = React.useState<SignPerson[]>([
    { id: "rowan", name: "Rowan Sample", short: "Rowan", role: "Patient", initials: "RS", hue: "blue", signed: { when: "9:52 AM", ink: ROWAN_INK, note: "On her phone, after a code by text" } },
    { id: "lee", name: "Lee Sample", short: "Lee", role: "Witness", initials: "LS", hue: "violet", here: "room 2" },
    { id: "dr", name: "Dr. Test", short: "Dr. Test", role: "Doctor", initials: "DT", hue: "green", me: true },
  ])
  const [events, setEvents] = React.useState<SignEvent[]>([
    { id: "4", icon: CheckIcon, hue: "green", title: "Rowan signed", short: "Rowan signed with a finger", detail: "Drawn with a finger", when: "9:52" },
    { id: "3", icon: EyeIcon, hue: "blue", title: "Rowan read all four parts", short: "She read all four parts", detail: "Spent 3 minutes, no questions", when: "9:50" },
    { id: "2", icon: PadlockIcon, hue: "violet", title: "Rowan proved who she is", short: "Code sent to her phone", detail: "Code sent to 555 0142", when: "9:46" },
    { id: "1", icon: MailSendIcon, hue: "teal", title: "Sent to Rowan and Lee", detail: "By Dr. Test, version 3", when: "9:40" },
  ])
  const sign = (id: string, ink: string, event: Omit<SignEvent, "icon" | "hue">) => { setPeople((all) => all.map((p) => (p.id === id ? { ...p, signed: { when: "just now", ink } } : p))); setEvents((all) => [{ icon: CheckIcon, hue: "violet", ...event }, ...all]) }
  return <SignTogetherScreen {...e} title="Knee injection consent" people={people} events={events} handover={{ role: "You are the witness", text: "You saw Rowan sign for her knee injection. Sign below to say so. You do not have to agree with her choice.", action: "Sign as witness" }}
    onSignHere={(p, ink) => sign(p.id, ink, { id: "5", title: "Lee signed as witness", detail: "On this device, in room 2", when: "9:56" })}
    // Ask for your own sign-in again here, before you call it signed.
    onSignMe={(p) => sign(p.id, DOCTOR_INK, { id: "6", title: "Dr. Test signed", detail: "Signed in, with two-step sign-in", when: "9:58" })} onSendCopies={NOTHING} onBack={NOTHING} onMore={NOTHING} />
}

export const MAIN: Record<string, (e: Edges) => React.ReactNode> = { chartvisit: ChartVisit, chartstory: ChartStory, chartbody: ChartBody, callnote: CallNote, callpicture: CallPicture, callboard: CallBoard, homeday: HomeDay, homefloor: HomeFloor, homenumbers: HomeNumbers, fillpage: FillPage, fillscale: FillScale, fillbody: FillBody, signpaper: SignPaper, signwords: SignWords, signtogether: SignTogether }
