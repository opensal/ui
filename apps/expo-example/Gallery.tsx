// Every phone component on a few screens, for looking at and for the tests. Open it with opensal://gallery/<screen>.
import * as React from "react"
import { ScrollView, View } from "react-native"
import { AreaChart } from "./src/native/charts/area-chart"
import { BarChart } from "./src/native/charts/bar-chart"
import { BloodPressure } from "./src/native/charts/blood-pressure"
import { DonutChart } from "./src/native/charts/donut-chart"
import { CDC_HEIGHT_GIRLS, GrowthChart } from "./src/native/charts/growth-chart"
import { LineChart } from "./src/native/charts/line-chart"
import { MedicationTimeline } from "./src/native/charts/medication-timeline"
import { MetricList } from "./src/native/charts/sparkline"
import { VitalsTrend } from "./src/native/charts/vitals-trend"
import { Accordion } from "./src/native/ui/accordion"
import { Alert } from "./src/native/ui/alert"
import { Avatar } from "./src/native/ui/avatar"
import { Button } from "./src/native/ui/button"
import { Calendar } from "./src/native/ui/calendar"
import { Card, CardTitle } from "./src/native/ui/card"
import { Checkbox } from "./src/native/ui/checkbox"
import { DateField, DateOfBirth, DatePicker } from "./src/native/ui/date-picker"
import { Dialog, Sheet } from "./src/native/ui/dialog"
import { EmptyState } from "./src/native/ui/empty-state"
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "./src/native/ui/field"
import { Icon } from "./src/native/ui/icon"
import { Menu } from "./src/native/ui/menu"
import { Progress } from "./src/native/ui/progress"
import { Radio, RadioGroup } from "./src/native/ui/radio-group"
import { Segmented } from "./src/native/ui/segmented"
import { Select } from "./src/native/ui/select"
import { Separator } from "./src/native/ui/separator"
import { Skeleton } from "./src/native/ui/skeleton"
import { Slider } from "./src/native/ui/slider"
import { Spinner } from "./src/native/ui/spinner"
import { Switch } from "./src/native/ui/switch"
import { TabBar } from "./src/native/ui/tab-bar"
import { Tabs } from "./src/native/ui/tabs"
import { Text } from "./src/native/ui/text"
import { Textarea } from "./src/native/ui/textarea"
import { TimePicker } from "./src/native/ui/time-picker"
import { Toggle } from "./src/native/ui/toggle"
import { Status } from "./src/native/clinical/status"
import { Tag } from "./src/native/clinical/tag"
import { toast, Toaster } from "./src/native/ui/toast"
import { AllergyIcon, CalendarIcon, CapsuleIcon, ChevronRightIcon, MailIcon, PlusIcon, EditIcon, HomeIcon, LabResultIcon, PrinterIcon, TrashIcon, UserIcon } from "./src/shared/icons"

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => <Card className="gap-3 p-4"><CardTitle>{title}</CardTitle>{children}</Card>
const SEVERITY = ["Mild", "Moderate", "Severe", "Unknown"].map((label) => ({ label, value: label.toLowerCase() }))

function Controls() {
  const [pain, setPain] = React.useState(4), [agreed, setAgreed] = React.useState(false)
  return (
    <>
      <Part title="Button"><View className="flex-row flex-wrap gap-2"><Button>Save note</Button><Button variant="secondary">Cancel</Button><Button variant="ghost">Skip</Button><Button variant="destructive">Withdraw</Button><Button disabled>Saving</Button><Button variant="secondary" size="sm">Table</Button></View></Part>
      <Part title="Fields">
        <Field><FieldLabel>Dose</FieldLabel><Input placeholder="500 mg" /><FieldDescription>As written on the box</FieldDescription></Field>
        <Field invalid><FieldLabel>Reaction</FieldLabel><Textarea defaultValue="Hives" /><FieldError>Say when it happened</FieldError></Field>
        <Field><FieldLabel>Severity</FieldLabel><Select options={SEVERITY} defaultValue="moderate" /></Field>
      </Part>
      <Part title="Choices">
        <RadioGroup aria-label="Smoking" defaultValue="former"><Radio value="never">Never</Radio><Radio value="former">Used to</Radio><Radio value="now">Every day</Radio></RadioGroup>
        <Separator />
        <Switch defaultChecked>Text me reminders</Switch><Switch>Compact rows</Switch><Switch disabled>Share with family</Switch>
        <View className="flex-row items-center gap-3"><Checkbox aria-label="I have read this" checked={agreed} onCheckedChange={setAgreed} /><Text>I have read this</Text></View>
      </Part>
      <Part title="Slider"><Slider aria-label="Pain now" min={0} max={10} value={pain} onValueChange={setPain} format={(v) => `${v} out of 10`} /><Text testID="pain" className="text-muted-foreground">{pain} out of 10</Text></Part>
      <Part title="People"><View className="flex-row items-center gap-3"><Avatar name="Rowan Sample" size="sm" /><Avatar name="Dr. Test Mock" tone="accent" /><Avatar /><Avatar name="Ada Example" size="lg" /></View></Part>
      <Part title="Waiting"><View className="flex-row items-center gap-3"><Spinner /><Text>Loading results</Text></View><Skeleton className="w-3/4" /><Skeleton tone="soft" /><Progress label="Uploading referral letter" value={64} /></Part>
      <Alert title="Sent for review.">A clinician at the clinic decides whether this allergy joins the record.</Alert>
      <Alert variant="destructive" title="Not saved.">Check your connection and try again.</Alert>
      <EmptyState icon={AllergyIcon} title="No allergies recorded" description="This does not mean there are none. Ask, then record the answer."><Button variant="secondary">Record an allergy</Button></EmptyState>
    </>
  )
}
function Overlays() {
  const [open, setOpen] = React.useState<string | null>(null), set = (name: string) => (on: boolean) => setOpen(on ? name : null), [log, setLog] = React.useState("nothing yet")
  return (
    <>
      <Part title="Over the page"><View className="flex-row flex-wrap gap-2">{["Dialog", "Sheet", "Menu"].map((n) => <Button key={n} variant="secondary" onPress={() => setOpen(n)}>{`Open ${n.toLowerCase()}`}</Button>)}<Button variant="secondary" onPress={() => toast.success("Draft saved", { description: "A clinician still has to sign it", action: { label: "Undo", onAction: () => setLog("undo") } })}>Save draft</Button></View><Text testID="log" className="text-muted-foreground">{log}</Text></Part>
      <Dialog open={open === "Dialog"} onOpenChange={set("Dialog")} title="Leave without saving?" description="Your changes to this note will be lost." footer={<><Button variant="destructive" onPress={() => { setOpen(null); setLog("left") }}>Leave</Button><Button onPress={() => setOpen(null)}>Keep writing</Button></>} />
      <Sheet open={open === "Sheet"} onOpenChange={set("Sheet")} title="Record allergy" bottomInset={20} footer={<Button size="lg" onPress={() => { setOpen(null); setLog("sent") }}>Send for review</Button>}><Field><FieldLabel>Allergic to</FieldLabel><Input /></Field><Field><FieldLabel>Reaction</FieldLabel><Textarea /></Field></Sheet>
      <Menu open={open === "Menu"} onOpenChange={set("Menu")} title="Visit note, 24 Dec" bottomInset={20} actions={[{ label: "Edit draft", icon: EditIcon, onSelect: () => setLog("edit") }, { label: "Print", icon: PrinterIcon, disabled: true, onSelect: () => setLog("print") }, { label: "Discard draft", icon: TrashIcon, destructive: true, onSelect: () => setLog("discard") }]} />
      <Part title="Tabs"><Tabs aria-label="Chart" defaultValue="results" tabs={[{ value: "summary", label: "Summary", content: <Text>Two problems, four medicines.</Text> }, { value: "results", label: "Results", content: <Text>One critical result needs review.</Text> }, { value: "medicines", label: "Medicines", content: <Text>Metformin was raised in September.</Text> }, { value: "notes", label: "Notes", content: <Text>One draft.</Text> }]} /></Part>
      <Part title="Segmented"><Segmented aria-label="Filter" options={[{ value: "all", label: "All", count: 9 }, { value: "results", label: "Results", count: 5 }, { value: "drafts", label: "Drafts", count: 2 }]} /></Part>
      <Part title="Accordion"><Accordion defaultValue="why" items={[{ value: "why", title: "Why is this result critical?", content: "It is far enough outside its range that someone at the clinic must act on it now." }, { value: "who", title: "Who can acknowledge it?", content: "A clinician at this clinic." }]} /></Part>
    </>
  )
}
function Dates() {
  const [day, setDay] = React.useState("2026-12-17"), [visit, setVisit] = React.useState("2027-01-05"), [born, setBorn] = React.useState<string | null>("1968-03-14"), [starts, setStarts] = React.useState<string | null>("2025-01-01"), [time, setTime] = React.useState("10:30"), today = "2026-12-24"
  return (
    <>
      <Part title="Calendar"><Calendar today={today} value={day} onValueChange={setDay} marks={{ "2026-12-03": "visit booked", "2026-12-24": "visit booked" }} /></Part>
      <Part title="Dates"><DatePicker label="Next visit" description="Shown as 5 Jan 2027, so day and month never swap" today={today} min={today} value={visit} onValueChange={setVisit} bottomInset={20} /><DateOfBirth value={born} onValueChange={setBorn} today={today} bottomInset={20} /><DateField label="Plan starts" value={starts} onValueChange={setStarts} today={today} bottomInset={20} /></Part>
      <Part title="Time picker"><TimePicker note="30 minutes, Eastern Time" value={time} onValueChange={setTime} slots={["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00"].map((t) => ({ time: t, taken: t === "09:30" || t === "14:00" }))} /></Part>
    </>
  )
}
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), TIMES = Array.from({ length: 13 }, (_, i) => new Date(2026, 11, 23, 8 + i * 2))
function Charts() {
  return (
    <>
      <VitalsTrend title="Vitals trend" summary="Fever peaked at 102.4 °F at 4 PM yesterday. All three are back in range." times={TIMES} now={TIMES[12]} vitals={[{ name: "Pulse", unit: "bpm", values: [92, 96, 101, 108, 112, 106, 98, 94, 90, 88, 84, 82, 80], range: { low: 60, high: 100 }, scale: [50, 120] }, { name: "Breathing", unit: "a minute", values: [18, 19, 22, 24, 23, 21, 19, 18, 17, 16, 16, 16, 15], range: { low: 12, high: 20 }, scale: [9, 26] }, { name: "Temperature", unit: "°F", short: "Temp. °F", values: [99.1, 99.9, 101.2, 102, 102.4, 101.5, 100.6, 99.8, 99.3, 98.9, 98.7, 98.6, 98.4], range: { low: 97, high: 99.5 }, scale: [96, 103] }]} />
      <BloodPressure title="Blood pressure" summary="Falling since May. Now 136/82, still above the 130/80 target." spacing="even" target={{ systolic: 130, diastolic: 80 }} readings={[[152, 94], [148, 92], [150, 91], [144, 88], [141, 86], [138, 84], [142, 88], [136, 82]].map(([systolic, diastolic], i) => ({ at: new Date(2026, 4 + i, 14), systolic, diastolic }))} />
      <MedicationTimeline title="Medication timeline" summary="Metformin was raised in September." start={new Date(2026, 6, 1)} now={new Date(2026, 11, 24, 20)} medicines={[{ name: "Metformin", how: "twice a day", courses: [{ to: new Date(2026, 8, 16), dose: "500 mg", amount: 500, when: "Since before July" }, { from: new Date(2026, 8, 16), dose: "1,000 mg", amount: 1000, when: "Raised 16 Sep" }] }, { name: "Naproxen", how: "as needed", ended: "Stopped", courses: [{ to: new Date(2026, 8, 28), dose: "250 mg", when: "Stopped 28 Sep" }] }, { name: "Vitamin D", how: "reported by patient", pending: true, courses: [{ from: new Date(2026, 8, 1), when: "Reported from 1 Sep" }] }]} />
      <GrowthChart title="Growth chart" summary="Juno Sample has stayed between the 33rd and 37th percentiles for height since age 2." reference={CDC_HEIGHT_GIRLS} points={[83.6, 92.3, 99.2, 105.9, 113, 119.4, 125.3, 130.2].map((value, i) => ({ months: 24 + i * 12, value }))} />
      <LineChart title="Line" summary="Telehealth more than doubled this year, from 64 to 148 visits a month." labelName="Month" labels={MONTHS} fullLabels={MONTHS.map((m) => `${m} 2026`)} series={[{ name: "In person", values: [212, 205, 231, 224, 238, 229, 216, 221, 240, 246, 238, 219] }, { name: "Telehealth", values: [64, 70, 82, 88, 97, 104, 110, 118, 126, 133, 141, 148] }, { name: "Phone", values: [48, 45, 51, 44, 42, 39, 37, 35, 36, 32, 30, 28] }]} />
      <BarChart title="Bar" summary="Cardiology took 38 of 98 referrals this quarter." labelName="Clinic" noun="referrals" items={[{ label: "Cardiology", value: 38 }, { label: "Kidney clinic", value: 31 }, { label: "Physiotherapy", value: 20 }, { label: "Other", value: 9, rest: true }]} />
      <AreaChart title="Area" summary="5 results wait for review, down from a peak of 16 on 15 December." labelName="Day" noun="waiting" points={[9, 11, 10, 14, 16, 15, 12, 8, 7, 9, 6, 5, 7, 5].map((value, i) => ({ value, label: i === 13 ? "Today" : `${11 + i} Dec` }))} />
      <DonutChart title="Pie and donut" summary="29 of 540 visits were missed in December." labelName="Outcome" noun="visits" items={[{ label: "Attended", value: 412 }, { label: "Moved", value: 58 }, { label: "Cancelled", value: 41 }, { label: "Missed", value: 29 }]} />
      <Card className="gap-3 p-4"><CardTitle>Sparkline</CardTitle><MetricList items={[{ label: "Wait to be seen", unit: "min", values: [24, 25, 23, 24, 22, 21, 22, 20, 20, 19, 18, 18], since: "in January" }, { label: "Missed visits", unit: "%", values: [9.1, 8.8, 9.4, 8.6, 8.1, 7.7, 7.9, 7, 6.6, 6.1, 5.8, 5.4], since: "in January" }]} /></Card>
    </>
  )
}

/** Every component that can be a pill. */
function Pills() {
  const [show, setShow] = React.useState("all"), [on, setOn] = React.useState<string[]>(["Unread", "Hives"]), [day, setDay] = React.useState<string | null>("2027-01-05"), [time, setTime] = React.useState<string | null>("10:30"), [people, setPeople] = React.useState(["Dr. Test"])
  const flip = (n: string) => (now: boolean) => setOn((l) => (now ? [...l, n] : l.filter((x) => x !== n)))
  return (
    <>
      <Part title="Button">
        <View className="flex-row flex-wrap gap-2"><Button>Save note</Button><Button variant="secondary">Cancel</Button><Button variant="ghost">Skip</Button><Button variant="destructive">Withdraw</Button><Button variant="secondary" disabled>Disabled</Button></View>
        <View className="flex-row flex-wrap items-center gap-2"><Button variant="secondary"><Icon icon={PlusIcon} />Add allergy</Button><Button variant="secondary">Next<Icon icon={ChevronRightIcon} /></Button><Button variant="secondary" size="icon" aria-label="Print chart"><Icon icon={PrinterIcon} /></Button></View>
        <Button size="lg">Acknowledge result</Button>
      </Part>
      <Part title="Fields">
        <Field><FieldLabel>Reaction</FieldLabel><Input placeholder="For example, hives" /></Field>
        <Field><FieldLabel>Severity</FieldLabel><Select options={SEVERITY} defaultValue="moderate" /></Field>
        <DatePicker label="Next visit" value={day} onValueChange={setDay} today="2026-12-24" />
      </Part>
      <Part title="Switchers">
        <Segmented aria-label="Show" options={[{ value: "all", label: "All" }, { value: "out", label: "Outside range" }]} value={show} onValueChange={setShow} />
        <Tabs aria-label="Chart section" defaultValue="results" tabs={[{ value: "overview", label: "Overview", content: null }, { value: "results", label: "Results", count: 3, content: null }, { value: "visits", label: "Visits", content: null }]} />
        <View className="flex-row flex-wrap gap-2"><Toggle icon={MailIcon} pressed={on.includes("Unread")} onPressedChange={flip("Unread")}>Unread</Toggle><Toggle icon={UserIcon} pressed={on.includes("Mine")} onPressedChange={flip("Mine")}>Mine</Toggle></View>
        <View className="flex-row flex-wrap gap-2">{["Hives", "Swelling", "Nausea"].map((n) => <Toggle key={n} tick pressed={on.includes(n)} onPressedChange={flip(n)}>{n}</Toggle>)}</View>
      </Part>
      <Part title="Tags and statuses">
        <View className="flex-row flex-wrap gap-2"><Tag>New</Tag><Tag tone="neutral">Telehealth</Tag><Tag tone="outline">In person</Tag>{people.map((n) => <Tag key={n} tone="neutral" onRemove={() => setPeople([])}>{n}</Tag>)}</View>
        <View className="flex-row flex-wrap gap-2">{(["critical", "high", "low", "normal", "pending", "draft"] as const).map((k) => <Status key={k} kind={k} />)}</View>
      </Part>
      <Part title="Times"><TimePicker slots={[{ time: "09:00" }, { time: "09:30", taken: true }, { time: "10:30" }]} value={time} onValueChange={setTime} note="30 minutes, Eastern Time" /></Part>
      <Part title="Calendar"><Calendar value={day} onValueChange={setDay} today="2026-12-24" /></Part>
    </>
  )
}

const SCREENS = { controls: Controls, overlays: Overlays, dates: Dates, charts: Charts, pill: Pills }
export function Gallery({ screen = "controls", top = 0, bottom = 0, offset = 0 }: { screen?: string; top?: number; bottom?: number; offset?: number }) {
  const [at, setAt] = React.useState(screen in SCREENS ? (screen as keyof typeof SCREENS) : "controls"), Screen = SCREENS[at], scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null)
  React.useEffect(() => { if (screen in SCREENS) setAt(screen as keyof typeof SCREENS) }, [screen])
  React.useEffect(() => { if (offset) { const t = setTimeout(() => scroll.current?.scrollTo({ y: offset, animated: false }), 400); return () => clearTimeout(t) } }, [offset, at])
  const page = (
    <View testID="gallery" className="flex-1 bg-background">
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3.5 p-4" contentContainerStyle={{ paddingTop: top + 12 }}><Screen key={at} /></ScrollView>
      <TabBar value={at} onValueChange={(v) => setAt(v as keyof typeof SCREENS)} bottomInset={bottom} items={[{ value: "controls", label: "Controls", icon: HomeIcon }, { value: "overlays", label: "Overlays", icon: UserIcon, count: 2 }, { value: "dates", label: "Dates", icon: CalendarIcon }, { value: "charts", label: "Charts", icon: LabResultIcon }, { value: "pill", label: "Pills", icon: CapsuleIcon }]} />
      <Toaster bottom={bottom + 76} />
    </View>
  )
  return page
}
