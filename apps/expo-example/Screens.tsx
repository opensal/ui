// The clinical screens with made-up people. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import { Platform } from "react-native"
import { APPS, type Edges } from "./Apps"
import { BILLING } from "./Billing"
import { DAILY } from "./Daily"
import { PATIENTS } from "./Patients"
import { MAIN } from "./Main"
import { SIGN_IN } from "./SignIn"
import { STAFF } from "./Staff"
import { Allergies } from "./src/native/blocks/allergies"
import { Booking } from "./src/native/blocks/booking"
import { CarePlan } from "./src/native/blocks/care-plan"
import { Consent } from "./src/native/blocks/consent"
import { Goals } from "./src/native/blocks/goals"
import { Immunizations } from "./src/native/blocks/immunizations"
import { Intake } from "./src/native/blocks/intake"
import { LabResult } from "./src/native/blocks/lab-result"
import { Medicines } from "./src/native/blocks/medicines"
import { NoteEditor } from "./src/native/blocks/note-editor"
import { PatientSummary } from "./src/native/blocks/patient-summary"
import { Problems } from "./src/native/blocks/problems"
import { VitalsEntry } from "./src/native/blocks/vitals-entry"
import { WorkList, type WorkItem } from "./src/native/blocks/work-list"
import { CycleEntryScreen } from "./src/native/screens/cycle-entry"
import { DiaryEntryScreen } from "./src/native/screens/diary-entry"
import { MedicineCheckScreen } from "./src/native/screens/medicine-check"
import { MilestonesScreen } from "./src/native/screens/milestones"
import { PregnancyHomeScreen } from "./src/native/screens/pregnancy-home"
import { PHQ9, QuestionnaireScreen } from "./src/native/screens/questionnaire"
import { RecoveryScreen, type RecoveryTask } from "./src/native/screens/recovery"
import { TreatmentPlanScreen, type PatientStep } from "./src/native/screens/treatment-plan"
import { ToothPicture } from "./src/native/specialty/tooth-picture"
import { TabBar } from "./src/native/ui/tab-bar"
import type { Slot } from "./src/shared/blocks/booking"
import type { CareProblem, ConsentItem, Goal, Immunization } from "./src/shared/blocks/care"
import type { LabPanel } from "./src/shared/blocks/labs"
import type { Allergy, Coded, Prescription, Problem, ReportedMedicine } from "./src/shared/clinical"
import { addDays, weekday } from "./src/shared/dates"
import { BloodPressureIcon, CalendarIcon, CapsuleIcon, GlucoseIcon, HomeIcon, LabResultIcon, MessageIcon, NoteIcon, OxygenIcon, PulseIcon, UserIcon } from "./src/shared/icons"

const TODAY = "2026-12-24", LATER = { source: "Reported today", review: "pending" as const }
const code = (system: string, text: string, value: string): Coded => ({ text, codings: [{ system, code: value }] }), icd = (text: string, value: string) => code("http://hl7.org/fhir/sid/icd-10-cm", text, value), cvx = (text: string, value: string) => code("http://hl7.org/fhir/sid/cvx", text, value)
const CONDITIONS = [icd("Asthma", "J45.909"), icd("High blood pressure", "I10"), icd("High cholesterol", "E78.5"), icd("Iron deficiency anemia", "D50.9"), icd("Migraine", "G43.909"), icd("Osteoarthritis of the knee", "M17.9"), icd("Type 2 diabetes", "E11.9"), icd("Underactive thyroid", "E03.9")]
const VACCINES = [cvx("Flu, 2026 to 2027", "140"), cvx("Tetanus, diphtheria, whooping cough", "115"), cvx("Pneumonia", "216"), cvx("Shingles", "187"), cvx("Hepatitis B", "43")]
const ALLERGIES: Allergy[] = [{ id: "a1", substance: { text: "Penicillin" }, reaction: "Hives", source: "Confirmed 3 Feb 2026" }, { id: "a2", substance: { text: "Shellfish" }, reaction: "Lip swelling", source: "From intake form", review: "pending" }]
const PRESCRIPTIONS: Prescription[] = [
  { id: "r1", medicine: { text: "Lisinopril" }, strength: "20 mg", directions: "One tablet, once a day", prescriber: "Dr. Test", date: "2026-02-03", refills: 3 },
  { id: "r2", medicine: { text: "Metformin" }, strength: "500 mg", directions: "One tablet, twice a day with food", prescriber: "Dr. Test", date: "2026-02-03", refills: 3 },
  { id: "r3", medicine: { text: "Atorvastatin" }, strength: "40 mg", directions: "One tablet, at night", prescriber: "Dr. Mock", date: "2026-06-09", refills: 5 },
]
const WORK: WorkItem[] = ([["Rowan Sample", "Potassium result", "critical", 24], ["Ada Example", "Allergy from intake form", "pending", 23], ["Ben Placeholder", "HbA1c result", "high", 22], ["Cleo Demo", "Hemoglobin result", "low", 22], ["Dev Testcase", "Referral note", "draft", 21], ["Esme Fixture", "Medicine reported by patient", "pending", 21], ["Finn Mockup", "Sodium result", "normal", 18], ["Gia Specimen", "Kidney function result", "low", 17], ["Hal Prototype", "Follow-up note", "draft", 16]] as const).map(([name, reason, status, day]) => ({ id: name, name, reason, status, date: `2026-12-${day}` }))
const TEST = { id: "test", name: "Dr. Test" }, MOCK = { id: "mock", name: "Dr. Mock" }
const RANGES = { systolic: { low: 90, high: 129, criticalHigh: 180 }, diastolic: { low: 60, high: 79, criticalHigh: 120 }, pulse: { low: 60, high: 100, criticalLow: 40, criticalHigh: 130 }, oxygen: { low: 95, high: 100, criticalLow: 90 }, temperature: { low: 97, high: 99.5, criticalLow: 95, criticalHigh: 104 } }
const WORDING = { version: "3", paragraphs: ["Sample wording for this design. It is not for real use.", "Your clinic would like to share parts of your record with a specialist who is helping with your care.", "What is shared: your problems, medicines, allergies and recent results. Nothing else is shared.", "Who sees it: only the specialist team named on your referral.", "How it is sent: by a secure link that only the specialist team can open.", "How long it lasts: one year, or until you change your mind.", "What happens to old copies: if you withdraw, nothing new is sent. The specialist may have to keep what they already used for your care.", "Saying no does not affect your care here. You can still see the specialist, and you can take papers with you.", "You can change your mind at any time, in the same place you agreed."] }
/** Weekdays for six weeks. 9:30 is always taken, and 1:30 is taken by someone else the first time you ask for it. */
const slots = (lost: boolean): Slot[] => Array.from({ length: 40 }, (_, i) => addDays(TODAY, i)).filter((d) => weekday(d) % 6 !== 0).flatMap((d) => ["09:00", "09:30", "10:00", "10:30", "13:00", "13:30"].map((t) => ({ id: `${d}-${t}`, start: `${d}T${t}`, clinician: TEST, taken: t === "09:30" || (lost && t === "13:30") })))

function Tabs({ value, bottom, go }: Edges & { value: string }) {
  return <TabBar value={value} onValueChange={go} bottomInset={bottom} items={[{ value: "summary", label: "Summary", icon: UserIcon }, { value: "list", label: "Results", icon: LabResultIcon }, { value: "meds", label: "Medicines", icon: CapsuleIcon }, { value: "note", label: "Notes", icon: NoteIcon }]} />
}
const Summary = (e: Edges) => <PatientSummary {...e} today={TODAY} bar={<Tabs {...e} value="summary" />} patient={{ name: "Rowan Sample", sex: "Female", birthDate: "1968-03-14", recordNumber: "DEMO-0042" }} allergies={ALLERGIES} onAllergies={() => e.go("allergy")}
  urgent={{ name: "Potassium", value: "6.2", unit: "mmol/L", when: "Today, 9:10 AM", level: "critical", range: { low: 3.5, high: 5.1 }, history: [4.3, 4.4, 4.3, 4.4, 4.6, 4.9, 5.3, 6.2], onReview: () => e.go("result") }}
  vitals={[{ name: "Blood pressure", value: "136/82", icon: BloodPressureIcon, level: "high" }, { name: "Pulse", value: "74", icon: PulseIcon, level: "normal" }, { name: "Oxygen, %", value: "97", icon: OxygenIcon, level: "normal" }, { name: "Glucose", value: "148", icon: GlucoseIcon, stale: "Stale, 3 h old" }]} />
const List = (e: Edges) => <WorkList {...e} today={TODAY} items={WORK} onOpen={() => e.go("result")} />
function AllergyScreen(e: Edges) {
  const [list, setList] = React.useState(ALLERGIES)
  return <Allergies {...e} title="Rowan Sample" defaultOpen allergies={list} onAdd={(a, o) => { setList((l) => [...l, { ...a, ...LATER, id: o.idempotencyKey }]); return { outcome: "pending_review" } }} onWithdraw={(a) => setList((l) => l.filter((x) => x !== a))} />
}
function ProblemScreen(e: Edges) {
  const [list, setList] = React.useState<Problem[]>([{ id: "p1", problem: icd("Type 2 diabetes", "E11.9"), since: "2019" }, { id: "p2", problem: icd("High blood pressure", "I10"), since: "2017" }, { id: "p3", problem: icd("Kidney disease, stage 3a", "N18.31"), since: "2024" }])
  return <Problems {...e} options={CONDITIONS} problems={list} onAdd={(p, o) => { setList((l) => [...l, { ...p, ...LATER, id: o.idempotencyKey }]); return { outcome: "pending_review" } }} onWithdraw={(p) => setList((l) => l.filter((x) => x !== p))} />
}
function MedicineScreen(e: Edges) {
  const [list, setList] = React.useState<ReportedMedicine[]>([{ id: "m1", medicine: { text: "Ibuprofen" }, dose: "400 mg", frequency: "As needed", ...LATER }]), failed = React.useRef(false)
  // Typing "Offline test" shows what a failed save does: it fails once, then works.
  return <Medicines {...e} prescriptions={PRESCRIPTIONS} reported={list} onAdd={(m, o) => { if (m.medicine.text === "Offline test" && !failed.current) { failed.current = true; return { error: "The clinic could not be reached. Your words are still here." } } setList((l) => [...l, { ...m, ...LATER, id: o.idempotencyKey }]); return { outcome: "pending_review" } }} onWithdraw={(m) => setList((l) => l.filter((x) => x !== m))} />
}
function BookScreen(e: Edges) {
  const lost = React.useRef(false)
  return <Booking {...e} onBack={() => e.go("summary")} today={TODAY} services={[{ id: "follow-up", name: "Follow-up", minutes: 30 }]} defaultDay="2027-01-12" marks={{ "2027-01-05": "visit booked", "2027-01-19": "visit booked" }} loadSlots={() => slots(lost.current)} onBook={({ slot }) => { if (slot.start.endsWith("13:30") && !lost.current) { lost.current = true; return { taken: true } } return { id: slot.id } }} onCancel={() => undefined} />
}
const IntakeScreen = (e: Edges) => <Intake {...e} defaultStep={1} defaultAnswers={{ phone: "555 0142", hasAllergies: "yes", allergicTo: "Shellfish" }} onSubmit={() => ({ outcome: "pending_review" })} />
const NoteScreen = (e: Edges) => <NoteEditor {...e} clinicians={[TEST, MOCK]} sections={[{ id: "says", label: "What the patient says" }, { id: "found", label: "What you found" }, { id: "plan", label: "Plan" }]} defaultText={{ says: "Feels well. ", found: "Blood pressure 136/82. Weight steady.", plan: "Repeat potassium test. " }} suggestion={{ id: "s1", section: "says", text: "Taking ibuprofen most days for knee pain since October. No swelling in the legs.", source: "From the visit recording, 9:04 AM." }} onSave={() => ({ outcome: "draft" })} onSend={() => ({ outcome: "pending_review" })} onTakeBack={() => undefined} />
const VitalsScreen = (e: Edges) => <VitalsEntry {...e} show={["systolic", "diastolic", "pulse", "oxygen", "temperature", "weight"]} ranges={RANGES} lastWeight={179.6} defaultValues={{ systolic: "136", diastolic: "82", pulse: "74", oxygen: "97", temperature: "98.1" }} onSave={() => ({ outcome: "applied" })} />
function GoalScreen(e: Edges) {
  const [list, setList] = React.useState<Goal[]>([{ id: "g1", text: "Get my sugar down", progress: { from: 8.9, now: 7.8, to: 7 }, detail: "HbA1c is 7.8, aiming for 7.0", due: "By June 2027" }, { id: "g2", text: "Walk with my sister most days", progress: { from: 0, now: 3, to: 5 }, detail: "3 of 5 days last week", due: "By March 2027" }, { id: "g3", text: "Take my medicines without help", detail: "Uses a weekly pill box", due: "Agreed 26 Nov", met: true }])
  return <Goals {...e} goals={list} onAdd={(g, o) => { setList((l) => [...l, { ...g, id: o.idempotencyKey }]); return { outcome: "applied" } }} onMet={(g, met) => setList((l) => l.map((x) => (x.id === g.id ? { ...x, met } : x)))} />
}
function ConsentScreen(e: Edges) {
  const [list, setList] = React.useState<ConsentItem[]>([{ id: "video", name: "Video visits", status: "agreed", detail: "Agreed 3 Feb 2026, version 2" }, { id: "share", name: "Sharing with a specialist", status: "undecided", detail: "Not decided yet" }, { id: "research", name: "Research", status: "withdrawn", detail: "Withdrawn 9 Jun 2026" }]), set = (id: string, change: Partial<ConsentItem>) => setList((l) => l.map((c) => (c.id === id ? { ...c, ...change } : c)))
  return <Consent {...e} items={list} defaultItem="share" signer="Rowan Sample" wordingFor={() => WORDING} onAnswer={(c, a) => { set(c.id, a.agree ? { status: "agreed", detail: `Agreed today, version ${a.wording.version}` } : { status: "declined", detail: `Said no today, version ${a.wording.version}` }); return { ok: true } }} onWithdraw={(c) => { set(c.id, { status: "withdrawn", detail: "Withdrawn today" }); return { ok: true } }} />
}
function ResultScreen(e: Edges) {
  const [panel, setPanel] = React.useState<LabPanel>({ id: "chem", name: "Blood chemistry", date: TODAY, taken: "Taken today, 7:40 AM", results: [{ id: "k", name: "Potassium", value: "6.2", unit: "mmol/L", range: { low: 3.5, high: 5.1 }, critical: true }] })
  return <LabResult {...e} onBack={() => e.go("summary")} today={TODAY} patientName="Rowan Sample" recordNumber="DEMO-0042" panel={panel} result={panel.results[0]} summary="Rising since August." earlier={[["2026-08-20", "4.4"], ["2026-09-24", "4.6"], ["2026-10-22", "4.9"], ["2026-11-26", "5.3"]].map(([date, value]) => ({ date, value }))} onAcknowledge={(p, note) => { setPanel({ ...p, acknowledged: { by: "Dr. Test", when: "today at 9:31 AM", note } }); return { ok: true } }} />
}
function VaccineScreen(e: Edges) {
  const [list, setList] = React.useState<Immunization[]>([{ id: "i1", vaccine: cvx("Flu, 2025 to 2026", "140"), status: "given", date: "2025-10-14", lot: "FX2201", arm: "left" }, { id: "i2", vaccine: cvx("Shingles, first dose", "187"), status: "pending", date: "June 2026", place: "Example Pharmacy" }, { id: "i3", vaccine: cvx("Hepatitis B", "43"), status: "not_given", date: "2026-02-03", reason: "Patient said no" }])
  return <Immunizations {...e} onBack={() => e.go("summary")} today={TODAY} vaccines={VACCINES} records={list} onAdd={(r, o) => { setList((l) => [{ ...r, id: o.idempotencyKey }, ...l]); return { outcome: r.status === "pending" ? "pending_review" : "applied" } }} />
}
function CareScreen(e: Edges) {
  const [list, setList] = React.useState<CareProblem[]>([{ id: "bp", name: "High blood pressure", aim: "Aim: below 130/80", tasks: [{ id: "t1", text: "Repeat potassium test", owner: "Dr. Test", due: "Today" }, { id: "t2", text: "Check blood pressure at home, twice a week", owner: "Rowan", due: "Until 5 Jan" }, { id: "t3", text: "Ask about ibuprofen use", due: "By 28 Dec" }] }, { id: "dm", name: "Type 2 diabetes", aim: "Aim: HbA1c 7.0", tasks: [{ id: "t4", text: "Book eye check", owner: "Nurse Demo", due: "18 Dec", overdue: true }, { id: "t5", text: "Foot check", owner: "Nurse Demo", due: "Done 26 Nov", done: true }] }]), set = (id: string, change: object) => setList((l) => l.map((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === id ? { ...t, ...change } : t)) })))
  return <CarePlan {...e} onBack={() => e.go("summary")} people={["Dr. Test", "Nurse Demo", "Rowan"]} problems={list} onDone={(t, done) => set(t.id, { done })} onOwner={(t, owner) => set(t.id, { owner })} />
}

// What patients do at home, one screen for each specialty.
const SENT = () => ({ outcome: "pending_review" as const })
function DentalScreen(e: Edges) {
  const [steps, setSteps] = React.useState<PatientStep[]>([{ id: "s1", when: "Today", title: "Filling, upper left back tooth", why: "Decay on the biting side and the front side. It hasn’t reached the nerve.", picture: <ToothPicture tooth={14} decay />, answer: "agreed" }, { id: "s2", when: "Next visit", title: "Filling, lower right back tooth", why: "A small spot of decay between two teeth. If you wait, it may grow.", answer: "waiting" }])
  return <TreatmentPlanScreen {...e} intro="From your exam today with Dr. Test. Nothing is booked until you agree." steps={steps} onAsk={() => {}} onAnswer={(x, agreed) => { setSteps((l) => l.map((y) => (y.id === x.id ? { ...y, answer: agreed ? "agreed" : "declined" } : y))); return { outcome: "applied" } }} />
}
const MentalScreen = (e: Edges) => <QuestionnaireScreen {...e} title="How you have been" reader="Dr. Test" form={PHQ9} defaultAnswers={[1, 2]} defaultQuestion={2} onBack={() => e.go("summary")} onHelp={() => e.go("summary")} onSubmit={SENT} />
const UrologyScreen = (e: Edges) => <DiaryEntryScreen {...e} when="Now, 2:40 AM" day="Day 2 of 3" entries={8} defaultUrge="some" onBack={() => e.go("summary")} onDrink={() => {}} onSave={() => ({ outcome: "applied" })} />
const PediatricsScreen = (e: Edges) => <MilestonesScreen {...e} title="Ada at 4 years" intro="Tell us what you see at home, and Dr. Test will talk it through with you." milestones={[{ id: "m1", text: "Talks in full sentences" }, { id: "m2", text: "Knows some colors" }, { id: "m3", text: "Draws a person with a head and legs" }, { id: "m4", text: "Catches a big ball" }]} defaultAnswers={{ m1: "yes", m2: "yes", m4: "not_yet" }} onBack={() => e.go("summary")} onSubmit={SENT} />
function SurgeryScreen(e: Edges) {
  const [tasks, setTasks] = React.useState<RecoveryTask[]>([{ id: "t1", text: "Walk for 5 minutes", detail: "3 times, inside is fine", done: true }, { id: "t2", text: "Keep the four small cuts dry", done: true }, { id: "t3", text: "Take a photo of the cuts", detail: "Your nurse looks at it today" }])
  return <RecoveryScreen {...e} title="Day 2 at home" defaultPain={3} tasks={tasks} warning="you have a fever, yellow skin or eyes, or belly pain that keeps getting worse." onBack={() => e.go("summary")} onTask={(t, done) => setTasks((l) => l.map((x) => (x.id === t.id ? { ...x, done } : x)))} onCall={() => {}} onSend={SENT} />
}
const InternalScreen = (e: Edges) => <MedicineCheckScreen {...e} note="before your visit on Monday" defaultMedicine={1} defaultAnswers={{ lisinopril: "as_written" }} medicines={[{ id: "lisinopril", name: "Lisinopril", dose: "20 mg, once a day", reason: "For blood pressure" }, { id: "metformin", name: "Metformin", dose: "500 mg, twice a day with food", reason: "For diabetes" }, { id: "atorvastatin", name: "Atorvastatin", dose: "40 mg, at night", reason: "For cholesterol" }, { id: "ibuprofen", name: "Ibuprofen", dose: "400 mg, as needed", reason: "For pain" }]} onBack={() => e.go("summary")} onAddMissing={() => e.go("meds")} onSubmit={SENT} />
const PregnancyScreen = (e: Edges) => <PregnancyHomeScreen {...e} title="Hello, Esme" due="2027-03-13" today="2026-12-22" movement="You said yes this morning" onMovement={() => {}} nextVisit="2027-01-05T10:30" onVisit={() => {}} warning="the baby moves less, you bleed, or you have a bad headache." onCall={() => {}}
  bar={<TabBar value="home" onValueChange={() => {}} bottomInset={e.bottom} items={[{ value: "home", label: "Home", icon: HomeIcon }, { value: "visits", label: "Visits", icon: CalendarIcon }, { value: "messages", label: "Messages", icon: MessageIcon }, { value: "me", label: "Me", icon: UserIcon }]} />} />
const GynecologyScreen = (e: Edges) => <CycleEntryScreen {...e} today="2026-12-10" cycle={{ start: "2026-12-09", days: [{ day: 1, flow: "medium" }] }} symptoms={[{ id: "cramps", label: "Cramps" }, { id: "clots", label: "Clots" }, { id: "tired", label: "Very tired" }, { id: "dizzy", label: "Dizzy" }]} defaultFlow="heavy" defaultSymptoms={["cramps"]} warning="you fill a pad every hour for two hours, or you feel faint." onBack={() => e.go("summary")} onCall={() => {}} onSave={() => ({ outcome: "applied" })} />

const SCREENS: Record<string, (e: Edges) => React.ReactNode> = { ...APPS, ...MAIN, ...BILLING, ...SIGN_IN, ...STAFF, ...DAILY, ...PATIENTS, summary: Summary, list: List, allergy: AllergyScreen, problems: ProblemScreen, meds: MedicineScreen, book: BookScreen, intake: IntakeScreen, note: NoteScreen, vitals: VitalsScreen, goals: GoalScreen, consent: ConsentScreen, result: ResultScreen, vaccines: VaccineScreen, care: CareScreen, dental: DentalScreen, mental: MentalScreen, urology: UrologyScreen, pediatrics: PediatricsScreen, surgery: SurgeryScreen, internal: InternalScreen, pregnancy: PregnancyScreen, gynecology: GynecologyScreen }

export function Screens({ screen, top, bottom }: { screen: string; top: number; bottom: number }) {
  const [at, setAt] = React.useState(screen), Now = SCREENS[at] ?? Summary
  React.useEffect(() => setAt(screen), [screen])
  // A browser has no clock or home bar, so leave the room a phone would.
  const edges = Platform.OS === "web" ? (at in MAIN ? { top: 45, bottom: 30 } : { top: 47, bottom: 34 }) : { top, bottom }
  return <Now key={at} {...edges} go={setAt} />
}
