import { Redirect } from "expo-router"
import * as React from "react"
import { View } from "react-native"

import { BodyPlaces } from "@/components/opensal/patient/body-places"
import { GoalWalk } from "@/components/opensal/patient/goal-walk"
import { TrendLine } from "@/components/opensal/patient/trend-line"
import { WalkingIcon } from "@/components/opensal/shared/app-icons"
import { AllergyIcon, BloodPressureIcon, CapsuleIcon, CarePlanIcon, ChevronDownIcon, DownloadIcon, EyeIcon, FileIcon, GoalIcon, InjectionIcon, PlusIcon, ProblemListIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { DateOfBirth } from "@/components/opensal/ui/date-picker"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import type { Health, Measure, Reading } from "@/data/source"
import { useApp } from "@/lib/app"
import { daysFrom, monthDay, shortMonth } from "@/lib/days"
import { go } from "@/lib/go"
import { savePaper } from "@/lib/paper"
import { askAgain, useAsk } from "@/lib/use-ask"
import { Documents } from "./documents"
import { Medicines } from "./medicines"
import { Answer, Ask, Card, Chips, drawn, List, LOST, Note, Nothing, Over, Page, Pairs, Press, Round, Row, Section, Tag, TickCard, Two, useSize, Wrong } from "./parts"
import { Results } from "./results"

/** The record that is open now. */
export const useHealth = () => { const { person } = useApp(); return useAsk(`health ${person.id}`, () => source.health(person.id)) }
/** Saves one thing and asks the screens to look again. It gives back what went wrong. */
export const save = async (what: () => Promise<unknown>, said?: string) => { try { await what(); askAgain(); if (said) toast.success(said); return null } catch { return LOST } }
const quickly = async (what: () => Promise<unknown>, said?: string) => { const wrong = await save(what, said); if (wrong) toast.error(wrong) }
const steps = (h: Health) => ({ done: h.plan?.steps.filter((s) => s.done).length ?? 0, of: h.plan?.steps.length ?? 0 })
const reading = (r: Reading) => (r.values.length > 1 ? `${r.values[0]} over ${r.values[1]}` : `${r.values[0]} lb`)
const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`

export function HealthHome() {
  const { person } = useApp(), ask = useHealth(), first = person.name.split(" ")[0]
  return <Page root title={person.me ? "My health" : `${first}’s health`} narrow={person.me ? undefined : "read"}><Answer ask={ask}>{(h) => (person.me ? <Mine health={h} /> : <Child health={h} first={first} />)}</Answer></Page>
}
function Mine({ health: h }: { health: Health }) {
  const fresh = h.results.filter((r) => r.isNew).length, due = h.vaccines.filter((v) => v.due).length, last = h.readings.pressure[h.readings.pressure.length - 1], { done, of } = steps(h)
  return (
    <Two even side={<><List><Row icon={ProblemListIcon} hue="violet" title="Conditions" detail={h.conditions[0]?.title ?? "None"} onPress={() => go("/health/conditions")} /><Row icon={CarePlanIcon} title="Care plan" detail={`${done} of ${of} done this week`} onPress={() => go("/health/plan")} /><Row icon={FileIcon} hue="amber" title="Documents" detail={many(h.papers.length, "file", "files")} onPress={() => go("/health/documents")} /></List>
      <List><Row icon={DownloadIcon} hue="green" title="Get a copy of my record" onPress={() => go("/you/copy")} /><Row icon={EyeIcon} hue="teal" title="Who opened my record" onPress={() => go("/you/opened")} /></List></>}>
      <BodyPlaces aria-label="Press a place to open it" places={[
        { id: "heart", at: "heart", label: "Heart", detail: last ? reading(last) : "Nothing yet", icon: BloodPressureIcon, hue: "coral", onPress: () => go("/health/measurements") }, { id: "arm", at: "arm", label: "Vaccines", detail: due ? `${due} due` : "Up to date", icon: InjectionIcon, hue: "teal", onPress: () => go("/health/vaccines") },
        { id: "blood", at: "blood", label: "Blood", detail: fresh ? `${fresh} new` : many(h.results.length, "result", "results"), icon: TestTubeIcon, hue: "amber", onPress: () => go("/health/results") }, { id: "stomach", at: "stomach", label: "Medicines", detail: `${h.medicines.length} you take`, icon: CapsuleIcon, hue: "green", onPress: () => go("/health/medicines") },
        { id: "skin", at: "skin", label: "Allergies", detail: many(h.allergies.length, "allergy", "allergies"), icon: AllergyIcon, hue: "rose", onPress: () => go("/health/allergies") }, { id: "legs", at: "legs", label: "Moving", detail: `${done} of ${of} done`, icon: WalkingIcon, hue: "blue", onPress: () => go("/health/plan") },
      ]} />
    </Two>
  )
}
function Child({ health: h, first }: { health: Health; first: string }) {
  return <><Text className="text-muted-foreground">{`This is ${first}’s record. You see it because you are his parent.`}</Text>
    <Section title="Vaccines"><VaccineList health={h} all /></Section>{h.growth && <Section title="Growing"><Card><Pairs pairs={h.growth} /></Card></Section>}
    <List><Row icon={AllergyIcon} hue="rose" title={h.allergies.length ? h.allergies.map((a) => a.title).join(", ") : "No known allergies"} /><Row icon={CapsuleIcon} hue="green" title={h.medicines.length ? h.medicines.map((m) => m.name).join(", ") : "No medicines"} /><Row icon={DownloadIcon} title="Save the vaccine list" detail="For school or camp" onPress={() => vaccinePaper(h)} /></List></>
}

/** The pages behind Health. */
export function HealthPage({ page }: { page: string }) { const { person } = useApp(), Found = person.me && PAGES[page as keyof typeof PAGES]; return Found ? <Found /> : <Redirect href="/health" /> }

function Allergies() {
  const ask = useHealth(), [adding, setAdding] = React.useState(false)
  return <><Page title="Allergies" narrow="read" from="/health" footer={<Press icon={PlusIcon} onPress={() => setAdding(true)}>Add an allergy</Press>}><Answer ask={ask}>{(h) => <List>{h.allergies.length ? h.allergies.map((a) => <Row key={a.id} icon={AllergyIcon} hue="rose" title={a.title} detail={a.detail} end={<Tag tone={a.waiting ? "wait" : "good"}>{a.waiting ? "Waiting" : "Checked"}</Tag>} />) : <Row icon={AllergyIcon} hue="rose" title="No known allergies" />}</List>}</Answer><Text className="text-sm/5 text-muted-foreground">What you add shows here at once. Your care team checks it before it changes your record.</Text></Page><AddAllergy open={adding} onClose={() => setAdding(false)} /></>
}
export function AddAllergy({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = React.useState(""), [what, setWhat] = React.useState<string | null>(null), [wrong, setWrong] = React.useState<string | null>(null)
  const add = async () => { if (!name.trim() || !what) return setWrong("Say what it is and what happens."); const bad = await save(() => source.addAllergy(name.trim(), what), "Added. Your care team checks it"); if (bad) return setWrong(bad); setName(""); setWhat(null); onClose() }
  return <Over open={open} onClose={onClose} title="Add an allergy" footer={<Press onPress={add}>Add</Press>}><Ask label="What are you allergic to?" value={name} onChange={(t) => { setName(t); setWrong(null) }} placeholder="For example: peanuts" /><View className="gap-1.5"><Text className="font-medium">What happens?</Text><Chips one label="What happens" options={["Rash", "Swelling", "Trouble breathing", "Upset stomach", "I am not sure"]} on={(x) => x === what} onPress={(x) => { setWhat(x); setWrong(null) }} /></View><Wrong>{wrong}</Wrong></Over>
}
function Conditions() {
  const ask = useHealth(), [open, setOpen] = React.useState<string | null>("bp")
  return <Page title="Conditions" narrow="read" from="/health"><Answer ask={ask}>{(h) => <List>{h.conditions.map((c) => <Row key={c.id} icon={ProblemListIcon} hue="violet" title={c.title} detail={c.detail} open={open === c.id} says={open === c.id ? c.more : undefined} onPress={() => setOpen(open === c.id ? null : c.id)} end={<View style={{ transform: [{ rotate: open === c.id ? "180deg" : "0deg" }] }}><Icon icon={ChevronDownIcon} color="mutedForeground" /></View>}>{open === c.id && c.more && <Text>{c.more}</Text>}</Row>)}</List>}</Answer><Press tone="plain" onPress={() => go("/you/correct")}>Something is missing or wrong</Press></Page>
}

const VaccineList = ({ health, all }: { health: Health; all?: boolean }) => <List>{health.vaccines.filter((v) => all || !v.due).map((v) => <Row key={v.id} icon={InjectionIcon} hue="teal" title={v.name} detail={v.detail} end={<Tag tone={v.due ? "wait" : "good"}>{v.due ? "Due" : "Done"}</Tag>} />)}</List>
const vaccinePaper = (h: Health) => savePaper({ title: "Vaccines", lines: [CLINIC.name, ...h.vaccines.map((v) => [v.name, v.due ? "Due" : v.detail] as const)] })
function Vaccines() {
  const ask = useHealth(), h = ask.data, [adding, setAdding] = React.useState(false), [name, setName] = React.useState(""), [day, setDay] = React.useState<string | null>(null), [wrong, setWrong] = React.useState<string | null>(null), due = h?.vaccines.find((v) => v.due)
  const add = async () => { if (!name.trim() || !day) return setWrong("Fill in the vaccine and the date."); const bad = await save(() => source.addVaccine(name.trim(), day), "Sent. Your care team checks it"); if (bad) return setWrong(bad); setName(""); setDay(null); setAdding(false) }
  return <><Page title="Vaccines" narrow="read" from="/health" aside={h && <Round icon={DownloadIcon} label="Save a copy" onPress={() => vaccinePaper(h)} />} footer={<><Press tone="plain" onPress={() => setAdding(true)}>I had one elsewhere</Press>{due && <Press onPress={() => quickly(() => source.wantVaccine(!h!.vaccineAsked), h!.vaccineAsked ? "Taken off your visit" : "Added to your next visit")}>{h!.vaccineAsked ? "Asked for" : "Have it at my visit"}</Press>}</>}>
    <Answer ask={ask}>{(x) => <>{due && <Note icon={InjectionIcon} title={`${due.name} vaccine is due`}>{x.vaccineAsked ? "You asked to have it at your next visit." : "You can have it at your next visit."}</Note>}<VaccineList health={x} /></>}</Answer>
  </Page><Over open={adding} onClose={() => setAdding(false)} title="A vaccine you had" footer={<Press onPress={add}>Send to my care team</Press>}><Ask label="Which vaccine?" value={name} onChange={(t) => { setName(t); setWrong(null) }} /><DateOfBirth label="When?" labelClassName="font-medium" value={day} onValueChange={(d) => { setDay(d); setWrong(null) }} /><Wrong>{wrong}</Wrong></Over></>
}

const KIND: Record<Measure, { label: string; unit: string }> = { pressure: { label: "Blood pressure", unit: "mmHg" }, weight: { label: "Weight", unit: "lb" } }
function Measurements() {
  const ask = useHealth(), [kind, setKind] = React.useState<Measure>("pressure"), [adding, setAdding] = React.useState(false), label = (r: Reading) => (daysFrom(r.day) === 0 ? "Today" : kind === "weight" ? shortMonth(r.day) : monthDay(r.day))
  return <><Page title="Measurements" from="/health" footer={<Press icon={PlusIcon} onPress={() => setAdding(true)}>Add a measurement</Press>}><Answer ask={ask}>{(h) => {
    const all = h.readings[kind], last = all[all.length - 1], says = h.says[kind]
    return <Two side={<List>{[...all].reverse().map((r) => <Row key={r.id} title={reading(r)} detail={`${label(r)}, measured at home`} />)}</List>}>
      <Segmented size="lg" aria-label="Measurement" options={[{ value: "pressure", label: "Blood pressure" }, { value: "weight", label: "Weight" }]} value={kind} onValueChange={setKind} />
      {last ? <Card><View className="flex-row items-center justify-between gap-3"><Text className="text-3xl/9 font-semibold">{last.values.join("/")}<Text className="text-muted-foreground">{` ${KIND[kind].unit}`}</Text></Text><Tag tone={says.good ? "good" : "high"}>{says.text}</Tag></View><TrendLine key={kind} label={KIND[kind].label} points={all.map((r) => ({ label: label(r), value: r.values[0], words: reading(r) }))} /></Card> : <Nothing title="Nothing measured yet">Add your first one.</Nothing>}
    </Two>
  }}</Answer></Page>{adding && <AddReading kind={kind} onClose={() => setAdding(false)} />}</>
}
function AddReading({ kind, onClose }: { kind: Measure; onClose: () => void }) {
  const [a, setA] = React.useState(""), [b, setB] = React.useState(""), [wrong, setWrong] = React.useState<string | null>(null), bp = kind === "pressure", number = { inputMode: bp ? "numeric" as const : "decimal" as const, autoComplete: "off" as const }
  const add = async () => {
    const x = Number(a), y = Number(b); if (bp ? !(x > 50 && x < 300 && y > 30 && y < 200 && x > y) : !(x > 2 && x < 1000)) return setWrong(bp ? "Check the numbers. They look like 120 and 80." : "Check the number. It looks like 160.")
    const bad = await save(() => source.addReading(kind, bp ? [x, y] : [x])); if (bad) return setWrong(bad); onClose()
    if (bp && (x >= 180 || y >= 120)) toast.error("Saved. This is very high", { description: `Call us now on ${CLINIC.phone}, or ${CLINIC.emergency} if you feel unwell.` }); else toast.success("Saved")
  }
  return <Over open onClose={onClose} title={KIND[kind].label} footer={<Press onPress={add}>Save</Press>}>{bp ? <View className="flex-row gap-2.5"><View className="min-w-0 flex-1"><Ask label="Top number" value={a} onChange={(t) => { setA(t); setWrong(null) }} placeholder="120" {...number} /></View><View className="min-w-0 flex-1"><Ask label="Bottom number" value={b} onChange={(t) => { setB(t); setWrong(null) }} placeholder="80" {...number} /></View></View> : <Ask label="Weight in lb" value={a} onChange={(t) => { setA(t); setWrong(null) }} placeholder="160" {...number} />}<Text className="text-sm/5 text-muted-foreground">{bp ? `Sit still for 5 minutes first. If the top number is over 180, call us, or ${CLINIC.emergency} if you feel unwell.` : "Same time of day each time, if you can."}</Text><Wrong>{wrong}</Wrong></Over>
}

function Plan() {
  const ask = useHealth(), { person, setLetter } = useApp(), { desk } = useSize()
  return <Page title="Care plan" narrow="read" from="/health"><Answer ask={ask}>{(h) => { if (!h.plan) return <Nothing title="No care plan yet">Your care team can make one with you.</Nothing>; const { done, of } = steps(h); return <>
    <GoalWalk goal={h.plan.goal} done={done} of={of} unit="done this week" face={drawn(person, 46)} className={desk ? "self-start" : undefined} />
    <Section title="This week"><View className="gap-3">{h.plan.steps.map((s) => <TickCard key={s.id} title={s.title} on={s.done} onChange={(on) => quickly(() => source.tickStep(s.id, on))} />)}</View></Section>{done === of && <Note tone="good" icon={GoalIcon} title="You got there this week">Dr. Ada sees this before your visit.</Note>}
    <Section title="Your team"><List>{h.plan.team.map((t, i) => <Row key={t.id} who={t} title={t.name} detail={t.role} onPress={() => { setLetter({ to: i ? "nurse" : "doctor", text: "" }); go("/new-message") }} />)}</List></Section>
  </> }}</Answer></Page>
}
const PAGES = { results: Results, medicines: Medicines, allergies: Allergies, conditions: Conditions, vaccines: Vaccines, measurements: Measurements, plan: Plan, documents: Documents }
