// The pieces of the apps for patients, with made-up people. The docs take each example from here, from its name to the next one. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import { ScrollView, View } from "react-native"
import type { Edges } from "./Apps"
import { Picture } from "./src/native/motion/picture"
import { BodyPlaces } from "./src/native/patient/body-places"
import { CarePath } from "./src/native/patient/care-path"
import { DoctorCard } from "./src/native/patient/doctor-card"
import { DoseList } from "./src/native/patient/dose-list"
import { FeelingScale } from "./src/native/patient/feeling-scale"
import { FreeTimes } from "./src/native/patient/free-times"
import { GoalWalk } from "./src/native/patient/goal-walk"
import { IntroPage } from "./src/native/patient/intro-page"
import { PlainResult } from "./src/native/patient/plain-result"
import { Scene } from "./src/native/patient/scene"
import { VisitTicket } from "./src/native/patient/visit-ticket"
import { WhoPays } from "./src/native/patient/who-pays"
import { Button } from "./src/native/ui/button"
import { Text } from "./src/native/ui/text"
import { CLINIC, CLINIC_WIDE, WELCOME } from "./src/shared/art/clinic"
import { CLINICIAN, PEOPLE } from "./src/shared/art/people"
import { CalendarIcon, EditIcon, ImmunizationIcon, UserIcon } from "./src/shared/icons"
import { DropletIcon } from "./src/shared/app-icons"
import type { BodyPlace, Dose, PathStep } from "./src/shared/patient"

const open = (what: string) => { (globalThis as { lastSent?: string }).lastSent = what }
const Page = ({ top = 0, bottom = 0, children }: Edges & { children: React.ReactNode }) => <ScrollView className="flex-1 bg-background" contentContainerClassName="px-4" contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}><View className="w-full max-w-120 self-center">{children}</View></ScrollView>
const STEPS: PathStep[] = [{ id: "booked", label: "Booked", detail: "Jan 11", icon: CalendarIcon, state: "done" }, { id: "questions", label: "Questions", detail: "5 minutes", icon: EditIcon, state: "now", onPress: () => open("questions") }, { id: "visit", label: "Visit", detail: "Wed, 9:00 AM", icon: UserIcon, state: "later" }]
const PLACES: BodyPlace[] = [{ id: "heart", at: "heart", label: "Heart", detail: "129 over 82", hue: "rose", onPress: () => open("heart") }, { id: "blood", at: "blood", label: "Blood", detail: "1 new", icon: DropletIcon, hue: "amber", onPress: () => open("blood") }, { id: "vaccines", at: "arm", label: "Vaccines", detail: "1 due", icon: ImmunizationIcon, hue: "green", onPress: () => open("vaccines") }, { id: "medicines", at: "stomach", label: "Medicines", detail: "2 a day", hue: "blue", onPress: () => open("medicines") }]
const MORNING: Dose[] = [{ id: "1", name: "Metformin 500 mg", detail: "1 tablet, with food", taken: true }, { id: "2", name: "Lisinopril 10 mg", detail: "1 capsule", form: "capsule", taken: false }]

// scene
function Land(e: Edges) {
  return <View className="flex-1 bg-background"><Scene picture={CLINIC} wide={CLINIC_WIDE} height={e.top + 290}><View className="px-5" style={{ paddingTop: e.top + 20 }}><Text>Good morning, Rowan</Text><Text role="heading" className="text-3xl/9 font-semibold tracking-[-0.4px]">Find a doctor</Text></View></Scene></View>
}

// visit-ticket
function Ticket(e: Edges) {
  return <Page {...e}><VisitTicket when="Wed, Jan 20 at 9:00 AM" badge="In 9 days" name="Dr. Test" picture={<Picture picture={CLINICIAN} width={112} />} parts={[{ label: "Visit", value: "Check-up" }, { label: "Where", value: "Example Clinic" }, { label: "For", value: "Rowan Sample" }]}><View className="flex-row gap-2"><Button className="flex-1" onPress={() => open("ready")}>Get ready</Button><Button variant="secondary" className="flex-1" onPress={() => open("directions")}>Directions</Button></View></VisitTicket></Page>
}

// care-path
function Path(e: Edges) {
  return <Page {...e}><CarePath title="Your path to Wednesday" badge="In 2 days" steps={STEPS} /></Page>
}

// body-places
function Body(e: Edges) {
  return <Page {...e}><BodyPlaces places={PLACES} /></Page>
}

// free-times
function Times(e: Edges) {
  const [time, setTime] = React.useState<string | null>(null)
  return <Page {...e}><FreeTimes times={["09:00", "09:40", "10:20", "11:00", "13:20", "14:40", "17:00"]} value={time} onValueChange={setTime} /></Page>
}

// doctor-card
function Doctor(e: Edges) {
  return <Page {...e}><DoctorCard name="Dr. Test" picture={<Picture picture={CLINICIAN} width={58} />} detail="Family medicine, 0.8 mi" when="Free today" times={["15:00", "15:40", "16:20"]} onOpen={() => open("doctor")} onTime={open} /></Page>
}

// plain-result
function Result(e: Edges) {
  return <Page {...e}><PlainResult says="A little high" date="January 8, 2027" value={142} unit="mg/dL" high={130} from={40} to={220} /></Page>
}

// dose-list
function Doses(e: Edges) {
  const [doses, setDoses] = React.useState(MORNING)
  return <Page {...e}><DoseList title="This morning" doses={doses} onTaken={(id, taken) => setDoses((all) => all.map((d) => (d.id === id ? { ...d, taken } : d)))} /></Page>
}

// who-pays
function Cost(e: Edges) {
  return <Page {...e}><WhoPays label="You pay about" amount="$45.00" insurance={13500} you={4500} lines={[{ label: "The visit", amount: "$180.00" }, { label: "Insurance pays", amount: "$135.00" }]} note="This is an estimate. The bill may be different." /></Page>
}

// feeling-scale
function Feeling(e: Edges) {
  const [value, setValue] = React.useState<string | null>(null)
  return <Page {...e}><FeelingScale label="How do you feel today?" value={value} onValueChange={setValue} /></Page>
}

// goal-walk
function Walk(e: Edges) {
  return <Page {...e}><GoalWalk goal="Walk 20 minutes, 5 days a week" done={3} of={5} unit="done this week" face={<Picture picture={PEOPLE.rowan} width={46} />} /></Page>
}

// intro-page
function Intro(e: Edges) {
  return <IntroPage top={e.top} bottom={e.bottom} picture={WELCOME} step={{ at: 1, of: 5 }} title="A doctor, without the wait" next="Get started" onNext={() => open("next")} onSkip={() => open("skip")}>Find somebody near you, and book in a minute.</IntroPage>
}

export const PATIENTS: Record<string, (e: Edges) => React.ReactNode> = { scene: Land, visitticket: Ticket, carepath: Path, bodyplaces: Body, freetimes: Times, doctorcard: Doctor, plainresult: Result, doselist: Doses, whopays: Cost, feelingscale: Feeling, goalwalk: Walk, intropage: Intro }
