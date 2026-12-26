// The health apps with made-up people. The docs take each app's example from here, from its name to the next one. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import { useReducedMotion } from "react-native-reanimated"
import { ClassesHomeScreen } from "./src/native/apps/classes/home"
import { ClassesPlanScreen } from "./src/native/apps/classes/plan"
import { ClassesPlayScreen } from "./src/native/apps/classes/play"
import { ClinicCheckInScreen } from "./src/native/apps/clinic/check-in"
import { ClinicHomeScreen } from "./src/native/apps/clinic/home"
import { ClinicVideoScreen } from "./src/native/apps/clinic/video"
import { CompanionBreatheScreen } from "./src/native/apps/companion/breathe"
import { CompanionHomeScreen } from "./src/native/apps/companion/home"
import { CompanionMoodScreen } from "./src/native/apps/companion/mood"
import { CycleCalendarScreen, type CalendarDay } from "./src/native/apps/cycle/calendar"
import { CycleLogScreen } from "./src/native/apps/cycle/log"
import { CycleTodayScreen } from "./src/native/apps/cycle/today"
import { FoodPhotoScreen } from "./src/native/apps/food/photo"
import { FoodTodayScreen } from "./src/native/apps/food/today"
import { FoodWeekScreen } from "./src/native/apps/food/week"
import { GymSetScreen } from "./src/native/apps/gym/set"
import { GymTodayScreen } from "./src/native/apps/gym/today"
import { GymWeekScreen } from "./src/native/apps/gym/week"
import { HealthConnectScreen } from "./src/native/apps/health/connect"
import { HealthSleepScreen, type NightStage } from "./src/native/apps/health/sleep"
import { HealthTodayScreen } from "./src/native/apps/health/today"
import { MeditationHomeScreen } from "./src/native/apps/meditation/home"
import { MeditationSessionScreen, type SessionSound } from "./src/native/apps/meditation/session"
import { MeditationSleepScreen } from "./src/native/apps/meditation/sleep"
import { AppBar } from "./src/native/apps/parts"
import { PharmacyHomeScreen } from "./src/native/apps/pharmacy/home"
import { PharmacyPickupScreen } from "./src/native/apps/pharmacy/pickup"
import { PharmacyRefillScreen } from "./src/native/apps/pharmacy/refill"
import { StepsGoalScreen } from "./src/native/apps/steps/goal"
import { StepsTodayScreen } from "./src/native/apps/steps/today"
import { StepsWalkScreen } from "./src/native/apps/steps/walk"
import { TrailsFindScreen, type Trail } from "./src/native/apps/trails/find"
import { TrailsInfoScreen } from "./src/native/apps/trails/info"
import { TrailsWalkScreen, type TrailTurn } from "./src/native/apps/trails/walk"
import { WeeklyMedicineLogScreen } from "./src/native/apps/weekly-medicine/log"
import { WeeklyMedicineProgressScreen, type HowMuch } from "./src/native/apps/weekly-medicine/progress"
import { WeeklyMedicineTodayScreen } from "./src/native/apps/weekly-medicine/today"
import { YogaBuildScreen } from "./src/native/apps/yoga/build"
import { YogaClassScreen } from "./src/native/apps/yoga/class"
import { YogaHomeScreen } from "./src/native/apps/yoga/home"
import { useTick } from "./src/native/motion/motion"
import type { PoseName } from "./src/shared/art/moves"
import { APPLE, OATS, PLATE_SMALL } from "./src/shared/art/food"
import { LAKE, WOOD } from "./src/shared/art/scenery"
import { AddToListIcon, BagIcon, BarsIcon, BillIcon, BookmarkIcon, CameraIcon, CompassIcon, DayIcon, DropletIcon, DumbbellIcon, EnergyIcon, HeartAddIcon, LeafIcon, MedalIcon, MedicinesIcon, MountainIcon, NavigateIcon, NightIcon, ProgressIcon, RainIcon, RouteIcon, RunningShoesIcon, SmartphoneIcon, SmileIcon, TimerIcon, WatchIcon, WavesIcon, WheelchairIcon, YogaIcon } from "./src/shared/app-icons"
import { CalendarIcon, CapsuleIcon, ClockIcon, FileIcon, HomeIcon, ImmunizationIcon, LabResultIcon, LinkIcon, MessageIcon, PlusIcon, UserIcon, VideoIcon, WeightIcon } from "./src/shared/icons"

export type Edges = { top: number; bottom: number; go: (screen: string) => void }

// health-app
const HealthBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue={value === "healthsleep" ? "violet" : "blue"} value={value} onValueChange={go} bottom={bottom} items={[{ value: "healthtoday", label: "Today", icon: DayIcon }, { value: "healthsleep", label: "Sleep", icon: NightIcon }, { value: "healthconnect", label: "My data", icon: LinkIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
function HealthToday(e: Edges) {
  const [glasses, setGlasses] = React.useState(5), [taken, onTake] = React.useState(false)
  return <HealthTodayScreen {...e} greeting="Good afternoon, Ada" date="Saturday 26 December" now={17.1} bar={<HealthBar {...e} value="healthtoday" />} onAlerts={() => {}} onOpen={(what) => e.go(what === "steps" ? "stepstoday" : "healthsleep")}
    events={[{ kind: "sleep", start: 0, hours: 6.85 }, { kind: "walk", start: 7.3, hours: 1.1 }, { kind: "meal", start: 8.7, hours: 0.95 }, { kind: "medicine", start: 10, hours: 0.95 }, { kind: "meal", start: 12.7, hours: 0.95 }, { kind: "walk", start: 14, hours: 1.7 }, { kind: "meal", start: 16, hours: 0.95 }]}
    summary={{ all: "A steady day so far. You slept well and walked twice.", sleep: "You slept 7 h 20 min, close to your usual.", walk: "Two walks: 20 minutes this morning, 35 after lunch.", meal: "Breakfast, lunch and a snack. Dinner is still ahead." }}
    steps={{ count: 6420, week: [0.62, 0.8, 0.45, 0.92, 0.7, 0.55, 0.8] }} sleep={{ minutes: 440, stages: ([["light", 2], ["deep", 3], ["light", 2], ["dream", 1.5], ["light", 2], ["deep", 1.6], ["dream", 2], ["light", 2.4], ["dream", 2]] as const).map(([stage, share]) => ({ stage, share })) }} restingHeart={62}
    water={{ glasses, goal: 8 }} onWater={setGlasses} medicine={{ name: "Vitamin D", detail: taken ? "Taken at 5:10 pm" : "With dinner, one tablet", taken, onTake }} />
}
const NIGHT = ([["awake", 1], ["light", 3], ["deep", 4], ["light", 2], ["dream", 1], ["light", 3], ["deep", 2], ["light", 2], ["dream", 2], ["light", 2], ["awake", 1], ["light", 2], ["dream", 2], ["light", 2], ["dream", 2], ["light", 1]] as const).flatMap(([s, n]) => Array<NightStage>(n).fill(s))
const HealthSleep = (e: Edges) => <HealthSleepScreen {...e} night="Friday to Saturday" minutesAsleep={440} bed="11:14 pm" up="6:52 am" stages={NIGHT} totals={{ awake: 18, dream: 110, light: 245, deep: 85 }} usual="Usual bedtime 11:30 pm" onShare={() => {}} bar={<HealthBar {...e} value="healthsleep" />}
  week={[["Sun", 23.9, 31.1], ["Mon", 23.2, 30.6], ["Tue", 24.3, 30.7], ["Wed", 23, 30.9], ["Thu", 23.4, 31], ["Fri", 24.6, 32.1], ["Today", 23.23, 30.87]].map(([day, bed, up]) => ({ day: String(day), bed: Number(bed), up: Number(up) }))} />
const HealthConnect = (e: Edges) => <HealthConnectScreen {...e} onBack={() => e.go("healthtoday")} onConnect={() => e.go("healthtoday")} defaultOn={["steps", "heart", "sleep"]} sources={[{ id: "steps", title: "Steps and walks", from: "From your watch", icon: WatchIcon, hue: "green" }, { id: "heart", title: "Heart rate", from: "From your phone", icon: SmartphoneIcon, hue: "blue" }, { id: "weight", title: "Weight", from: "From your scale", icon: WeightIcon, hue: "teal" }, { id: "sleep", title: "Sleep", from: "From your ring", icon: NightIcon, hue: "violet" }]} />

// steps-app
const StepsBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="green" value={value} onValueChange={go} bottom={bottom} items={[{ value: "stepstoday", label: "Today", icon: RunningShoesIcon }, { value: "stepswalk", label: "Walk", icon: RouteIcon }, { value: "stepsgoal", label: "Goals", icon: MedalIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const HOURS = [[0,0,0,0,0,0,205,850,460,111,230,238,629,384,166,206,385,948,1322,430,308,248,90,0],[0,0,0,0,0,0,167,486,595,228,268,281,1404,729,345,225,345,790,1305,642,298,212,110,0],[0,0,0,0,0,0,177,400,282,90,206,196,640,599,154,129,334,393,519,371,380,203,47,0],[0,0,0,0,0,0,231,1211,269,154,405,475,1050,1065,316,245,310,687,1265,512,425,404,81,0],[0,0,0,0,0,0,221,646,284,93,139,216,1071,422,136,153,238,1114,712,632,480,212,111,0],[0,0,0,0,0,0,210,725,233,126,186,238,734,861,164,96,447,855,1629,589,549,276,102,0],[0,0,0,0,0,0,176,1058,654,232,397,422,1409,962,245,284,581,0,0,0,0,0,0,0]]
const StepsToday = (e: Edges) => <StepsTodayScreen {...e} goal={8000} onShare={() => {}} onWalk={() => e.go("stepswalk")} bar={<StepsBar {...e} value="stepstoday" />} days={HOURS.map((hours, i) => { const n = hours.reduce((a, b) => a + b, 0), name = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Today"][i]; return { short: i < 6 ? name.slice(0, 3) : name, title: i < 6 ? name : "Steps today", date: i < 6 ? `${20 + i} December` : "Saturday 26 December", hours, km: n * 0.00072, minutes: n / 123, floors: [5, 8, 3, 11, 6, 9, 7][i] } })} />
const RIVERSIDE = "M70 392C64 340 96 318 92 270S40 214 74 168S170 150 196 118S262 60 306 96S322 190 282 222S226 262 238 312S300 356 288 402"
function StepsWalk(e: Edges) {
  const [seconds, setSeconds] = React.useState(1446), [walking, setWalking] = React.useState(true), more = seconds - 1446, steps = 2660 + Math.round(more * 1.9)
  useTick(() => setSeconds((s) => s + 1), walking)
  return <StepsWalkScreen {...e} title="Riverside walk" seconds={seconds} km={1.92 + more / 750} steps={steps} heartRate={walking ? 108 + [0, 1, 3, 2, 1, 2][seconds % 6] : 96} stepsToday={steps + 3760} goal={8000} walking={walking} onWalkingChange={setWalking} onFinish={() => e.go("stepsgoal")} onBack={() => e.go("stepstoday")} onCenter={() => {}} route={RIVERSIDE} part={Math.min(1, 0.72 + (more / 900) * 0.28)} />
}
const StepsGoal = (e: Edges) => <StepsGoalScreen {...e} steps={8000} message="A walk by the river got you there. That's four days this week." week={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({ day, met: [1, 3, 5, 6].includes(i) }))} onClose={() => e.go("stepstoday")} onDay={() => e.go("stepstoday")} onChangeGoal={() => {}} />

// cycle-app
const CycleBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="rose" value={value} onValueChange={go} bottom={bottom} items={[{ value: "cycletoday", label: "Today", icon: DayIcon }, { value: "cyclelog", label: "Log", icon: PlusIcon }, { value: "cyclecalendar", label: "Calendar", icon: CalendarIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const CycleToday = (e: Edges) => <CycleTodayScreen {...e} greeting="Hello, Ada" date="Saturday 26 December" today={9} cycle={{ length: 29, period: 5, fertile: [12, 17], next: 28 }} message="Next period in about 3 weeks" dateOf={(d) => (d < 15 ? `${d + 17} December` : `${d - 14} January`)} past={[28, 29, 31, 28, 27, 29]} onLog={() => e.go("cyclelog")} onCalendar={() => e.go("cyclecalendar")} bar={<CycleBar {...e} value="cycletoday" />}
  shortcuts={[{ id: "period", label: "Period", icon: DropletIcon, hue: "rose" }, { id: "mood", label: "Mood", icon: SmileIcon, hue: "amber" }, { id: "energy", label: "Energy", icon: EnergyIcon, hue: "green" }, { id: "cramps", label: "Cramps", icon: WavesIcon, hue: "violet" }, { id: "sleep", label: "Sleep", icon: NightIcon, hue: "blue" }]} />
const CycleLog = (e: Edges) => <CycleLogScreen {...e} subtitle="Day 9 of your cycle" week={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({ day, date: 20 + i, period: i < 3 }))} symptoms={["Cramps", "Headache", "Bloated", "Tired", "Sore breasts", "Spots", "Good sleep", "Hungry"]} defaultLog={{ flow: "None", mood: "Good", body: ["Tired"] }} onSave={() => {}} onBack={() => e.go("cycletoday")} />
const CYCLE_DAYS: Record<string, CalendarDay> = {
  ...Object.fromEntries([2, 6, 9, 13, 24].map((d) => [`2026-12-${String(d).padStart(2, "0")}`, { logged: [{ label: "Good mood", hue: "amber" }, { label: "Good sleep", hue: "violet" }] }])),
  ...Object.fromEntries(["Medium", "Heavy", "Heavy", "Medium", "Light"].map((flow, i) => [`2026-12-${18 + i}`, { kind: "period", logged: [{ label: `${flow} bleeding`, hue: "rose" }, { label: i < 3 ? "Cramps" : "Tired", hue: "violet" }, { label: i < 2 ? "Low mood" : "Okay mood", hue: "amber" }], note: "Your period lasted 5 days." }])),
  ...Object.fromEntries(["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"].map((d) => [d, { kind: "fertile", note: "Based on your last 6 cycles. The real days can be earlier or later." }])),
  "2026-12-26": { note: "Your next period may start between 14 and 18 January." },
}
const CycleCalendar = (e: Edges) => <CycleCalendarScreen {...e} month="2026-12" today="2026-12-26" starts={["2026-11-19", "2026-12-18"]} days={CYCLE_DAYS} onMonthChange={() => {}} onLog={() => e.go("cyclelog")} bar={<CycleBar {...e} value="cyclecalendar" />} />

// weekly-medicine-app
const DoseBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="teal" value={value} onValueChange={go} bottom={bottom} items={[{ value: "dosetoday", label: "Today", icon: DayIcon }, { value: "doselog", label: "Log", icon: PlusIcon }, { value: "doseprogress", label: "Progress", icon: ProgressIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
function DoseToday(e: Edges) {
  const [asked, setAsked] = React.useState(false)
  return <WeeklyMedicineTodayScreen {...e} date="Saturday 26 December" days={["Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"]} day={4} lastDose="Wednesday 23 December" nextDose="Wednesday 30 December" dose="5 mg, once a week" pens="1 pen left" pensDetail="Covers Wednesday's dose" asked={asked} onAskRefill={setAsked} onFeel={() => {}} onReminders={() => {}} onCall={() => {}} bar={<DoseBar {...e} value="dosetoday" />} />
}
const DoseLog = (e: Edges) => <WeeklyMedicineLogScreen {...e} date="Wednesday 30 December" time="9:12 am" dose="5 mg" nextDose="Wednesday 6 January" used={["left_belly", "right_thigh", "right_belly"]} defaultSite="left_thigh" onLog={() => {}} onUndo={() => {}} onDone={() => e.go("dosetoday")} onBack={() => e.go("dosetoday")} />
const felt = (weeks: string) => [...weeks].map((w): HowMuch => (w === "2" ? "lot" : w === "1" ? "little" : "none"))
function DoseProgress(e: Edges) {
  const [shared, setShared] = React.useState(false)
  return <WeeklyMedicineProgressScreen {...e} weights={[92.2, 91.9, 91.4, 91.5, 90.9, 90.3, 90.1, 89.6, 89.7, 89.2, 88.8, 88.4]} doses={[{ label: "2.5 mg", weeks: 4 }, { label: "5 mg", weeks: 8 }]} effects={[{ name: "Sick", weeks: felt("100001100000") }, { name: "Tired", weeks: felt("011000110010") }, { name: "Low appetite", weeks: felt("011011121111") }]} visit={{ who: "Dr. Sample", when: "Tuesday 5 January" }} shared={shared} onShareForVisit={setShared} onShare={() => {}} bar={<DoseBar {...e} value="doseprogress" />} />
}

// food-app
const FoodBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="amber" value={value} onValueChange={go} bottom={bottom} items={[{ value: "foodtoday", label: "Today", icon: DayIcon }, { value: "foodphoto", label: "Add", icon: CameraIcon }, { value: "foodweek", label: "Week", icon: BarsIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const FoodToday = (e: Edges) => <FoodTodayScreen {...e} date="Saturday 26 December" kcal={1240} grams={{ protein: 62, carbs: 149, fat: 44 }} meals={[{ id: "m1", name: "Oats and berries", when: "Breakfast, 8:40 am", kcal: 420, picture: OATS }, { id: "m2", name: "Salmon and rice", when: "Lunch, 12:45 pm", kcal: 540, picture: PLATE_SMALL }, { id: "m3", name: "Apple and nuts", when: "Snack, 4:10 pm", kcal: 280, picture: APPLE }]} plants={{ count: 5, aim: 5 }} onFind={() => {}} onMeal={() => {}} onAdd={() => e.go("foodphoto")} bar={<FoodBar {...e} value="foodtoday" />} />
function FoodPhoto(e: Edges) {
  const calm = useReducedMotion(), [round, setRound] = React.useState(0), [found, setFound] = React.useState(calm)
  React.useEffect(() => { if (calm) return; setFound(false); const t = setTimeout(() => setFound(true), 2300); return () => clearTimeout(t) }, [round, calm])
  return <FoodPhotoScreen {...e} meal={found ? { name: "Salmon and rice", foods: [{ id: "salmon", name: "Salmon", kcal: 240, amount: 120, unit: "g", step: 30, color: "bg-salmon", at: [226, 132] }, { id: "rice", name: "Rice", kcal: 205, amount: 160, unit: "g", step: 40, color: "bg-lemon", at: [92, 284] }, { id: "broccoli", name: "Broccoli", kcal: 45, amount: 130, unit: "g", step: 32.5, color: "bg-broccoli-light", at: [246, 276] }, { id: "dressing", name: "Dressing", kcal: 50, amount: 2, unit: "tsp", step: 0.5, color: "bg-hair-brown", at: [150, 350] }] } : undefined} onBack={() => e.go("foodtoday")} onScanAgain={() => setRound(round + 1)} onAddFood={() => {}} onConfirm={() => e.go("foodtoday")} />
}
const FoodWeek = (e: Edges) => <FoodWeekScreen {...e} dates="20 to 26 December" plants={{ count: 17, detail: "Broccoli, oats, berries and 14 more" }} onShare={() => {}} bar={<FoodBar {...e} value="foodweek" />}
  days={[[82, 232, 71, 24], [74, 218, 64, 31], [92, 246, 76, 27], [79, 224, 68, 22], [86, 211, 80, 33], [77, 258, 72, 29], [62, 149, 44, 18]].map(([protein, carbs, fat, fiber], i) => { const name = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Today"][i]; return { short: i < 6 ? name.slice(0, 3) : name, name, protein, carbs, fat, fiber } })} />

// gym-app
const GymBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="coral" value={value} onValueChange={go} bottom={bottom} items={[{ value: "gymtoday", label: "Today", icon: DumbbellIcon }, { value: "gymset", label: "Lift", icon: TimerIcon }, { value: "gymweek", label: "Week", icon: BarsIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
function GymToday(e: Edges) {
  const [done, setDone] = React.useState<string[]>([])
  return <GymTodayScreen {...e} title="Full body" subtitle="Saturday, week 3" exercises={[{ id: "press", name: "Shoulder press", detail: "3 sets of 8, 10 kg", move: "press" }, { id: "curl", name: "Biceps curl", detail: "3 sets of 10, 8 kg", move: "curl" }, { id: "squat", name: "Squat", detail: "3 sets of 10", move: "squat" }, { id: "bridge", name: "Hip bridge", detail: "3 sets of 12", move: "bridge" }, { id: "fold", name: "Forward stretch", detail: "2 times, 30 seconds", move: "fold" }]} done={done} onDone={setDone} minutes={40 - done.length * 8} onStart={() => e.go("gymset")} onChange={() => {}} bar={<GymBar {...e} value="gymtoday" />} />
}
const GymSet = (e: Edges) => <GymSetScreen {...e} name="Shoulder press" move="press" sets={3} defaultSet={2} defaultWeight={10} defaultReps={8} tip="Keep your back tall and press straight up. Stop if anything hurts sharply." next="Biceps curl" onSet={() => {}} onDone={() => e.go("gymweek")} onNext={() => e.go("gymweek")} onBack={() => e.go("gymtoday")} />
const GymWeek = (e: Edges) => <GymWeekScreen {...e} subtitle="3 workouts, 2 hours" sets={{ shoulders: 6, chest: 3, arms: 6, core: 4, legs: 9 }} days={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({ day, lifted: [1, 3, 6].includes(i) }))} offer={{ name: "Shoulder press", reason: "You finished every rep three times in a row.", now: 10, next: 11 }} onOffer={() => {}} onShare={() => {}} bar={<GymBar {...e} value="gymweek" />} />

// classes-app
const ClassesBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="violet" value={value} onValueChange={go} bottom={bottom} items={[{ value: "classeshome", label: "Move", icon: YogaIcon }, { value: "classesplan", label: "Plan", icon: CalendarIcon }, { value: "saved", label: "Saved", icon: BookmarkIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const TIMES = [5, 10, 20, 30], COUNT = { strength: [4, 9, 12, 8], stretch: [6, 11, 7, 3], core: [5, 8, 6, 2], balance: [3, 5, 4, 2] }, STRETCHES = ["Stretch at your desk", "Wake up and stretch", "Slow and steady", "A long, full stretch"]
const CLASSES = { strength: ["Quick leg wake-up", "Strong legs", "Strong all over", "Full strength class"], stretch: STRETCHES, core: ["Five minute core", "Core and hips", "Core on the mat", "Deep core"], balance: ["Stand tall", "Steady feet", "Balance and flow", "Balance, long class"] }
const ClassesHome = (e: Edges) => <ClassesHomeScreen {...e} minutes={TIMES} defaultMinutes={10} count={(k, m) => COUNT[k][TIMES.indexOf(m)]} pick={(k, m) => { const title = CLASSES[k ?? "stretch"][TIMES.indexOf(m)]; return { id: title, title } }} onStart={() => e.go("classesplay")} onSearch={() => {}} bar={<ClassesBar {...e} value="classeshome" />} />
function ClassesPlay(e: Edges) {
  const [voice, setVoice] = React.useState(true)
  return <ClassesPlayScreen {...e} voice={voice} onVoiceChange={setVoice} onLeave={() => e.go("classeshome")} onFinish={() => e.go("classesplan")} moves={[{ name: "Squat", tip: "Sit back, then stand up tall", move: "squat", easier: { name: "Sit and stand", tip: "Use a chair. Take your time", move: "chair" } }, { name: "Balance", tip: "Hold a wall if you like", move: "balance", easier: { tip: "Keep both hands on a wall" } }, { name: "Hip bridge", tip: "Lift, hold, lower slowly", move: "bridge", easier: { tip: "A small lift is enough" } }, { name: "Forward stretch", tip: "Go only as far as feels good", move: "fold", easier: { tip: "Hands on your knees is fine" } }]} />
}
function ClassesPlan(e: Edges) {
  const [days, setDays] = React.useState([1, 3, 6])
  return <ClassesPlanScreen {...e} title="Strong and steady" subtitle="A gentle 3 week start" done={4} today={{ title: "Strong legs", detail: "20 minutes, beginner", move: "squat" }} days={days} onDaysChange={setDays} onStart={() => e.go("classesplay")} onShare={() => {}} bar={<ClassesBar {...e} value="classesplan" />} />
}

// trails-app
const TrailsBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="green" value={value} onValueChange={go} bottom={bottom} items={[{ value: "trailsfind", label: "Explore", icon: CompassIcon }, { value: "trailswalk", label: "Walk", icon: NavigateIcon }, { value: "saved", label: "Saved", icon: BookmarkIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const TRAILS: (Trail & { is: string[] })[] = [{ id: "lake", title: "Mirror Lake loop", place: "Sample Valley, 12 minutes away", picture: LAKE, facts: [{ icon: RouteIcon, text: "6.2 km" }, { icon: MountainIcon, text: "240 m up" }, { icon: ClockIcon, text: "2 h 10" }], is: ["near", "dogs", "views"] }, { id: "wood", title: "Fern Wood path", place: "Placeholder Park, 5 minutes away", picture: WOOD, pictureHeight: 118, facts: [{ icon: RouteIcon, text: "2.1 km" }, { icon: WheelchairIcon, text: "Step-free" }, { icon: ClockIcon, text: "40 min" }], is: ["near", "dogs", "free"] }]
function TrailsFind(e: Edges) {
  const [saved, setSaved] = React.useState(["lake"])
  return <TrailsFindScreen {...e} subtitle="Sunset at 4:36 pm" filters={[{ value: "near", label: "Near me", grow: 1.1 }, { value: "free", label: "Step-free", grow: 1.1 }, { value: "dogs", label: "Dogs", grow: 0.8 }, { value: "views", label: "Big views", grow: 1.1 }]} find={(f, words) => TRAILS.filter((t) => t.is.includes(f) && t.title.toLowerCase().includes(words.toLowerCase()))} saved={saved} onSavedChange={setSaved} onOpen={() => e.go("trailsinfo")} onMap={() => {}} bar={<TrailsBar {...e} value="trailsfind" />} />
}
const HEIGHTS = [420,455,462,471,497,516,500,469,464,497,538,556,564,591,632,650,625,585,571,581,585,570,565,594,636,648,620,587,574,565,532,485,462,480,508,509,486,472,474,460,410]
function TrailsInfo(e: Edges) {
  const [offline, setOffline] = React.useState(0)
  useTick(() => setOffline((n) => Math.min(100, n + 7)), offline > 0 && offline < 100, 90)
  return <TrailsInfoScreen {...e} title="Mirror Lake loop" ground="Moderate. Some steep, loose ground." picture={LAKE} km={6.2} climb={240} time="2 h 10" heights={HEIGHTS} defaultPoint={14} notice={{ lead: "Start by 2 pm", rest: "to be back before sunset at 4:36." }} offline={offline} onOffline={() => setOffline(offline >= 100 ? 0 : 1)} onStart={() => e.go("trailswalk")} onShare={() => {}} onBack={() => e.go("trailsfind")} />
}
const TURNS: (TrailTurn & { part: number; left: number; back: string; light: string })[] = [{ way: "right", title: "Turn right at the bridge", detail: "In 120 meters", part: 0.38, left: 3.8, back: "3:12 pm", light: "1 h 24" }, { way: "left", title: "Keep left by the big rock", detail: "In 300 meters", part: 0.56, left: 2.7, back: "3:10 pm", light: "1 h 26" }, { way: "right", title: "Turn right up the steps", detail: "In 80 meters", part: 0.78, left: 1.4, back: "3:14 pm", light: "1 h 22" }, { way: "back", title: "You made it back", detail: "Well walked", part: 1, left: 0, back: "3:14 pm", light: "1 h 22" }]
function TrailsWalk(e: Edges) {
  const [i, setI] = React.useState(0), [sharing, setSharing] = React.useState(false), t = TURNS[i]
  return <TrailsWalkScreen {...e} turn={t} onNextTurn={() => setI((i + 1) % 4)} kmLeft={t.left} backAt={t.back} daylight={t.light} sharing={sharing} sharingWith="Maya can see you until you finish" onSharingChange={setSharing} onHelp={() => {}} route="M196 520C188 470 250 452 246 402S150 372 152 316S236 276 228 222S120 186 142 122S250 84 300 60" part={t.part} />
}

// companion-app
const CompanionBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="green" value={value} onValueChange={go} bottom={bottom} items={[{ value: "companionhome", label: "Home", icon: HomeIcon }, { value: "companionbreathe", label: "Breathe", icon: LeafIcon }, { value: "companionmood", label: "Check in", icon: HeartAddIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
function CompanionHome(e: Edges) {
  const [done, setDone] = React.useState(["water"])
  return <CompanionHomeScreen {...e} greeting="Hello, Ada" friend="Moss" things={[{ id: "water", label: "Drink some water", icon: DropletIcon, hue: "blue" }, { id: "outside", label: "Step outside", icon: DayIcon, hue: "amber" }, { id: "text", label: "Text someone you like", icon: MessageIcon, hue: "green" }, { id: "rest", label: "Rest for ten minutes", icon: NightIcon, hue: "violet" }]} done={done} onDone={setDone} onDress={() => {}} bar={<CompanionBar {...e} value="companionhome" />} />
}
const CompanionBreathe = (e: Edges) => <CompanionBreatheScreen {...e} friend="Moss" onBack={() => e.go("companionhome")} />
const CompanionMood = (e: Edges) => <CompanionMoodScreen {...e} friend="Moss" about={["Work", "Sleep", "Family", "Health", "Money", "Friends", "Not sure"]} onSave={() => {}} help={{ title: "Talk to a person now", detail: "Free help, day or night" }} onHelp={() => {}} onBack={() => e.go("companionhome")} />

// meditation-app
const MeditationBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="teal" night={value === "meditationsleep"} value={value} onValueChange={go} bottom={bottom} items={[{ value: "meditationhome", label: "Today", icon: DayIcon }, { value: "meditationsleep", label: "Sleep", icon: NightIcon }, { value: "saved", label: "Saved", icon: BookmarkIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const MeditationHome = (e: Edges) => <MeditationHomeScreen {...e} greeting="Good morning, Ada" sessions={{ calm: { title: "Let the water settle", detail: "Slow your body down" }, focus: { title: "One ripple at a time", detail: "Bring your mind back gently" }, sleep: { title: "Down to the deep end", detail: "Let the day go" }, lift: { title: "Light on the water", detail: "A small lift for a flat day" } }} onStart={() => e.go("meditationsession")} onSounds={() => {}} bar={<MeditationBar {...e} value="meditationhome" />} />
const LINES = ["Watch one ripple reach the edge.", "Notice where your body touches the seat.", "A thought came by. Let it swim past.", "Breathe out a little longer."]
function MeditationSession(e: Edges) {
  const [at, setAt] = React.useState(132), [playing, setPlaying] = React.useState(true), [sound, setSound] = React.useState<SessionSound>("waves")
  useTick(() => setAt((s) => Math.min(600, s + 1)), playing)
  return <MeditationSessionScreen {...e} title="Let the water settle" subtitle="Calm, 10 minutes" length={600} at={at} onSeek={setAt} playing={playing} onPlayingChange={setPlaying} caption={LINES[Math.floor(at / 9) % 4]} sound={sound} onSoundChange={setSound} onLeave={() => e.go("meditationhome")} />
}
function MeditationSleep(e: Edges) {
  const [playing, setPlaying] = React.useState<string | null>("ferry"), [fade, setFade] = React.useState(30), end = 640 + fade
  return <MeditationSleepScreen {...e} playing={playing} onPlayingChange={setPlaying} fade={fade} onFadeChange={setFade} quiet={fade ? `Quiet by ${Math.floor(end / 60)}:${String(end % 60).padStart(2, "0")} pm` : "Plays until you stop it"} sounds={[{ id: "ferry", title: "The night ferry", detail: "A slow story, 28 minutes", icon: WavesIcon, color: "bg-night-mist" }, { id: "rain", title: "Rain on a tin roof", detail: "Sound, plays all night", icon: RainIcon, color: "bg-pond-mist" }, { id: "unwind", title: "Unwind your shoulders", detail: "Guided, 12 minutes", icon: LeafIcon, color: "bg-gold" }]} bar={<MeditationBar {...e} value="meditationsleep" />} />
}

// yoga-app
const POSE: Record<PoseName, string> = { mountain: "Mountain", forwardFold: "Forward fold", plank: "Plank", cobra: "Cobra", downwardDog: "Downward dog", warrior: "Warrior", child: "Child’s pose", tree: "Tree" }
const YogaBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="rose" value={value} onValueChange={go} bottom={bottom} items={[{ value: "yogahome", label: "Practice", icon: YogaIcon }, { value: "yogabuild", label: "Build", icon: AddToListIcon }, { value: "saved", label: "Saved", icon: BookmarkIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
const YogaHome = (e: Edges) => <YogaHomeScreen {...e} date="Saturday 26 December" flow={{ title: "Morning flow, 12 minutes", poses: (["mountain", "forwardFold", "plank", "cobra", "downwardDog", "warrior", "tree"] as const).map((pose) => ({ pose, name: POSE[pose] })) }} classes={[{ id: "back", title: "Sore back", detail: "8 min, on the floor", hue: "teal", pose: "child", skin: "skin3" }, { id: "chair", title: "From a chair", detail: "10 min, seated", hue: "amber", move: "chair", skin: "skin2" }]} onStart={() => e.go("yogaclass")} onOpen={() => e.go("yogaclass")} onSearch={() => {}} bar={<YogaBar {...e} value="yogahome" />} />
const YogaClass = (e: Edges) => <YogaClassScreen {...e} onLeave={() => e.go("yogahome")} onFinish={() => e.go("yogahome")} steps={([["mountain", 3, "Reach up, shoulders soft"], ["forwardFold", 4, "Bend your knees as much as you like"], ["plank", 3, "Knees down is just as good"], ["cobra", 4, "Lift from your back, not your hands"], ["downwardDog", 5, "Press the floor away"], ["warrior", 5, "Look over your front hand"], ["tree", 4, "Fingertips on a wall if you wobble"], ["child", 6, "Rest here as long as you need"]] as const).map(([pose, breaths, tip]) => ({ pose, name: POSE[pose], breaths, tip }))} />
function YogaBuild(e: Edges) {
  const [flow, setFlow] = React.useState<PoseName[]>(["mountain", "downwardDog", "warrior"])
  return <YogaBuildScreen {...e} poses={([["mountain", 1], ["downwardDog", 2], ["warrior", 2], ["tree", 1], ["cobra", 1], ["child", 3]] as const).map(([pose, minutes]) => ({ pose, name: POSE[pose], minutes }))} flow={flow} onFlowChange={setFlow} onStart={() => e.go("yogaclass")} onBack={() => e.go("yogahome")} />
}

// pharmacy-app
const PharmacyBar = ({ value, go, bottom }: Edges & { value: string }) => <AppBar hue="amber" value={value} onValueChange={go} bottom={bottom} items={[{ value: "pharmacyhome", label: "Today", icon: HomeIcon }, { value: "pharmacyrefill", label: "Refill", icon: MedicinesIcon }, { value: "pharmacypickup", label: "Pickup", icon: BagIcon }, { value: "me", label: "Me", icon: UserIcon }]} />
function PharmacyHome(e: Edges) {
  const [asked, setAsked] = React.useState(false)
  return <PharmacyHomeScreen {...e} subtitle="Sample Street, open until 9 pm" onRefill={() => setAsked(!asked)} onPickup={() => e.go("pharmacypickup")} onAsk={() => {}} onCall={() => {}} bar={<PharmacyBar {...e} value="pharmacyhome" />} people={[
    { id: "ada", name: "Ada", color: "bg-sunshine", pickup: "1 medicine is ready", pickupAction: "Get my pickup code", medicines: [{ id: "lisinopril", name: "Lisinopril", directions: "10 mg, one each morning", daysLeft: 9, left: 0.3, low: true, asked }, { id: "metformin", name: "Metformin", directions: "500 mg, with breakfast and dinner", daysLeft: 21, left: 0.7 }, { id: "vitamin-d", name: "Vitamin D", directions: "1,000 IU, once a day", daysLeft: 44, left: 44 / 60 }] },
    { id: "theo", name: "Theo", color: "bg-pond-mist", pickup: "Nothing to pick up", pickupAction: "See past pickups", why: "You manage Theo's medicines because you are his parent.", medicines: [{ id: "amoxicillin", name: "Amoxicillin liquid", directions: "250 mg, three times a day", daysLeft: 6, left: 0.6 }] },
  ]} />
}
function PharmacyRefill(e: Edges) {
  const [ordered, setOrdered] = React.useState(false), [monthly, setMonthly] = React.useState(false)
  return <PharmacyRefillScreen {...e} name="Lisinopril" strength="10 mg" directions="One tablet each morning" left={9} full={30} runsOut="Monday 4 January" ways={{ pickup: { when: "Ready today, 4 pm", ordered: "Pick up from 4 pm today" }, delivery: { when: "Tomorrow, before noon", ordered: "At your door tomorrow" } }} refillsLeft={2} monthly={monthly} onMonthlyChange={setMonthly} ordered={ordered} onOrder={() => setOrdered(true)} onCancelOrder={() => setOrdered(false)} onBack={() => e.go("pharmacyhome")} />
}
function PharmacyPickup(e: Edges) {
  const [collected, setCollected] = React.useState(false)
  return <PharmacyPickupScreen {...e} place="Sample Street pharmacy" code="472" name="Ada Sample" toPay="$4.00" steps={[{ title: "Prescription received", detail: "Thursday, from Dr. Sample" }, { title: "Checked by a pharmacist", detail: "Friday, 2:10 pm" }, { title: "Ready on the shelf", detail: "Today, 9:05 am" }]} keptUntil="5 January" collected={collected} onCollectedChange={setCollected} onDirections={() => {}} onBack={() => e.go("pharmacyhome")} />
}

// clinic-app
const ClinicHome = (e: Edges) => <ClinicHomeScreen {...e} clinic="Sample Family Clinic" onShortcut={(id) => { if (id === "video") e.go("clinicvideo") }} onVisit={() => e.go("cliniccheckin")} onResult={() => {}}
  people={[{ id: "ada", name: "Ada", hello: "Hello, Ada", visit: { day: "Monday 28 December", time: "10:30 am", who: "Dr. Sample", where: "Yearly check, in person", action: "Check in now, save 10 minutes" }, result: { title: "Cholesterol", from: "New today, from Dr. Sample", note: "This looks good. We can talk about it on Monday." } }, { id: "theo", name: "Theo", hello: "Theo, age 6", child: true, visit: { day: "Friday 8 January", time: "3:15 pm", who: "Dr. Sample", where: "Well-child visit, room 2", action: "Fill in his forms" }, result: { title: "Hearing test", from: "From 12 November", note: "All fine. See you in January." } }]}
  shortcuts={[{ id: "book", label: "Book", icon: CalendarIcon, hue: "blue" }, { id: "results", label: "Results", icon: LabResultIcon, hue: "violet", count: 1 }, { id: "medicines", label: "Medicines", icon: CapsuleIcon, hue: "teal" }, { id: "messages", label: "Messages", icon: MessageIcon, hue: "green" }, { id: "vaccines", label: "Vaccines", icon: ImmunizationIcon, hue: "rose" }, { id: "video", label: "Video visit", icon: VideoIcon, hue: "blue" }, { id: "bills", label: "Bills", icon: BillIcon, hue: "amber" }, { id: "records", label: "Records", icon: FileIcon, hue: "green" }]}
  bar={<AppBar hue="blue" value="clinichome" onValueChange={e.go} bottom={e.bottom} items={[{ value: "clinichome", label: "Home", icon: HomeIcon }, { value: "cliniccheckin", label: "Visits", icon: CalendarIcon }, { value: "messages", label: "Messages", icon: MessageIcon }, { value: "me", label: "Me", icon: UserIcon }]} />} />
const ClinicCheckIn = (e: Edges) => <ClinicCheckInScreen {...e} when="Monday 28 December, 10:30 am" clinician="Dr. Sample" details={[{ name: "Name", value: "Ada Sample" }, { name: "Born", value: "14 March 1990" }, { name: "Phone", value: "555 0142" }, { name: "Address", value: "12 Placeholder Road" }]} health={[{ name: "Allergies", value: "Penicillin" }, { name: "Medicines", value: "Lisinopril, metformin" }, { name: "Insurance", value: "Example Health" }]} topics={["A new pain", "Sleep", "My mood", "Medicines", "Test results", "Something private"]} arrive="No clipboard on Monday. Come straight to the waiting room at 10:20." place={{ name: "Sample Family Clinic", detail: "Step-free door on the left side" }} onSend={() => {}} onChangeDetails={() => {}} onUpdateHealth={() => {}} onWriteTopic={() => {}} onDone={() => e.go("clinichome")} onBack={() => e.go("clinichome")} />
function ClinicVideo(e: Edges) {
  const [live, setLive] = React.useState(false), [seconds, setSeconds] = React.useState(0), [microphone, setMicrophone] = React.useState(true), [camera, setCamera] = React.useState(true), [captions, setCaptions] = React.useState(true)
  useTick(() => setSeconds((s) => s + 1), live)
  return <ClinicVideoScreen {...e} clinician="Dr. Sample" wait="You are next. About 3 minutes." live={live} seconds={seconds} onReady={() => { setSeconds(0); setLive(true) }} onEnd={() => setLive(false)} onLeave={() => e.go("clinichome")} microphone={microphone} onMicrophoneChange={setMicrophone} camera={camera} onCameraChange={setCamera} captions={captions} onCaptionsChange={setCaptions} caption="Good morning, Ada. How have you been since we last spoke?" />
}

export const APPS: Record<string, (e: Edges) => React.ReactNode> = {
  healthtoday: HealthToday, healthsleep: HealthSleep, healthconnect: HealthConnect,
  stepstoday: StepsToday, stepswalk: StepsWalk, stepsgoal: StepsGoal,
  cycletoday: CycleToday, cyclelog: CycleLog, cyclecalendar: CycleCalendar,
  dosetoday: DoseToday, doselog: DoseLog, doseprogress: DoseProgress,
  foodtoday: FoodToday, foodphoto: FoodPhoto, foodweek: FoodWeek,
  gymtoday: GymToday, gymset: GymSet, gymweek: GymWeek,
  classeshome: ClassesHome, classesplay: ClassesPlay, classesplan: ClassesPlan,
  trailsfind: TrailsFind, trailsinfo: TrailsInfo, trailswalk: TrailsWalk,
  companionhome: CompanionHome, companionbreathe: CompanionBreathe, companionmood: CompanionMood,
  meditationhome: MeditationHome, meditationsession: MeditationSession, meditationsleep: MeditationSleep,
  yogahome: YogaHome, yogaclass: YogaClass, yogabuild: YogaBuild,
  pharmacyhome: PharmacyHome, pharmacyrefill: PharmacyRefill, pharmacypickup: PharmacyPickup,
  clinichome: ClinicHome, cliniccheckin: ClinicCheckIn, clinicvideo: ClinicVideo,
}
