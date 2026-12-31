import { useRouter } from "expo-router"
import { Linking, View } from "react-native"

import { LabTrend } from "@/components/opensal/charts/lab-trend"
import { Status } from "@/components/opensal/clinical/status"
import { CapsuleIcon, FileIcon, LabResultIcon, MessageIcon, PhoneIcon, ProblemListIcon, VisitIcon } from "@/components/opensal/shared/icons"
import { MenuList } from "@/components/opensal/staff/menu-list"
import { PatientBar } from "@/components/opensal/staff/patient-bar"
import { VitalTiles } from "@/components/opensal/staff/vital-tiles"
import { Button } from "@/components/opensal/ui/button"
import { Card, CardTitle } from "@/components/opensal/ui/card"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { source } from "@/data"
import { PARTS, type Chart as ChartData, type PartName } from "@/data/source"
import { back } from "@/lib/go"
import { useAsk } from "@/lib/use-ask"
import { Answer, CLINIC, Columns, face, Head, Page, useWide } from "./parts"

const LOOKS = { problems: { icon: ProblemListIcon, hue: "blue" }, medicines: { icon: CapsuleIcon, hue: "teal" }, results: { icon: LabResultIcon, hue: "violet" }, visits: { icon: VisitIcon, hue: "green" }, documents: { icon: FileIcon, hue: "amber" } } as const
const NAMES = Object.keys(PARTS) as PartName[]

/** A critical result nobody has acknowledged. It stays on top of the chart until a person has. */
export function Critical({ chart, button = true }: { chart: ChartData; button?: boolean }) {
  const router = useRouter(), a = chart.alert
  if (!a) return null
  return <View className="gap-2 rounded-card bg-destructive-surface px-4.5 py-4"><View className="flex-row items-center justify-between gap-2"><Text role="heading" className="shrink text-lg/6 font-semibold">{a.title}</Text><Status kind="critical" className="self-center" /></View><Text>{a.detail}</Text>{button && <Button className="mt-1 h-11 self-start bg-status-critical-surface active:bg-status-critical-surface/90" onPress={() => router.push(`/patient/${chart.id}/result/${a.result}`)}><Text className="text-status-critical">Review it</Text></Button>}</View>
}
const Facts = ({ chart, part, few }: { chart: ChartData; part: PartName; few?: boolean }) => {
  const router = useRouter(), { facts } = chart.parts[part]
  return <MenuList title={few ? PARTS[part] : undefined} empty="Nothing recorded" items={(few ? facts.slice(0, 4) : facts).map((f) => ({ ...f, ...(part === "results" && { onPress: () => router.push(`/patient/${chart.id}/result/${f.id}`) }) }))} />
}

/** The result to keep an eye on, over time. */
const Trend = ({ chart }: { chart: ChartData }) => {
  const router = useRouter(), t = chart.trend
  return t && <Card className="gap-2.5 px-4 pt-3.5 pb-2"><View className="flex-row items-center justify-between gap-2"><CardTitle className="min-w-0 flex-1">{t.title}</CardTitle><Button variant="ghost" className="-my-1 -mr-3 h-11" aria-label={`Open ${t.name}`} onPress={() => router.push(`/patient/${chart.id}/result/${t.result}`)}>Open</Button></View><LabTrend name={t.name} unit={t.unit} range={t.range} points={t.points} spacing="even" /></Card>
}

/** One chart. `beside` is true when a list of patients stands next to it. */
export function Chart({ id, beside }: { id: string; beside?: boolean }) {
  const ask = useAsk(() => source.chart(id), `chart ${id}`), router = useRouter(), wide = useWide()
  return (
    <Answer ask={ask}>{(c) => {
      const call = () => { Linking.openURL(`tel:${CLINIC.phone.replace(/\D/g, "")}`).catch(() => undefined) }, write = () => router.navigate({ pathname: "/inbox", params: { patient: id } }), start = () => router.push(`/patient/${id}/visit`)
      // On a phone they stand at the bottom, where a thumb is.
      const actions = <View className="flex-row items-center gap-2.5"><Button variant="secondary" size="icon" className="size-13" aria-label={`Call ${c.name}`} onPress={call}><Icon icon={PhoneIcon} size={22} /></Button><Button variant="secondary" size="icon" className="size-13" aria-label={`Write to ${c.name}`} onPress={write}><Icon icon={MessageIcon} size={22} /></Button><Button size="lg" className="flex-1" agentConfirm={`Start the visit with ${c.name}`} onPress={start}>Start visit</Button></View>
      const bar = <PatientBar name={c.name} age={c.age} recordNumber={c.recordNumber} allergies={c.allergies} picture={face(c.face, 48)} onBack={beside ? undefined : () => back(router)} {...(wide && { onCall: call, onMessage: write, onStart: start })} />
      const vitals = c.vitals.length > 0 && <VitalTiles vitals={c.vitals} />, menu = (names: PartName[]) => <MenuList aria-label="Parts of the chart" items={names.map((p) => ({ id: p, title: PARTS[p], detail: c.parts[p].line, ...LOOKS[p], onPress: () => router.push(`/patient/${id}/${p}`) }))} />
      return <Page inTabs={beside} footer={wide ? undefined : actions} className="gap-4">{bar}{wide ? <Columns left={<><Critical chart={c} />{vitals}<Trend chart={c} />{menu(["results", "visits", "documents"])}</>} right={<><Facts chart={c} part="problems" few /><Facts chart={c} part="medicines" few /></>} /> : <><Critical chart={c} />{vitals}{menu(NAMES)}</>}</Page>
    }}</Answer>
  )
}

/** One part of a chart, with whose it is on top. */
export function ChartPart({ id, part }: { id: string; part: PartName }) {
  const ask = useAsk(() => source.chart(id), `chart ${id}`), router = useRouter()
  return <Answer ask={ask}>{(c) => <Page><Head title={PARTS[part]} detail={`${c.name}, ${c.recordNumber}`} onBack={() => back(router)} /><Facts chart={c} part={part} /></Page>}</Answer>
}
