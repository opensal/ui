import * as React from "react"
import { View } from "react-native"

import { PlainResult } from "@/components/opensal/patient/plain-result"
import { TrendLine } from "@/components/opensal/patient/trend-line"
import { ChatIcon } from "@/components/opensal/shared/app-icons"
import { ShareIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { usualWords } from "@/components/opensal/shared/patient"
import { Text } from "@/components/opensal/ui/text"
import { CLINIC, source } from "@/data"
import type { Result } from "@/data/source"
import { useApp } from "@/lib/app"
import { longDay, monthDay } from "@/lib/days"
import { go } from "@/lib/go"
import { askAgain } from "@/lib/use-ask"
import { useHealth } from "./health"
import { Answer, Card, Chips, Face, List, Nothing, Page, Press, Round, Row, Section, Tag, Two } from "./parts"
import { SharePaper } from "./sheets"

const TONE = { Normal: "good", High: "high", Low: "low" } as const, dated = (r: Result) => `${monthDay(r.day)}, ${r.day.slice(0, 4)}`
export function Results() {
  const ask = useHealth(), [which, setWhich] = React.useState<"All" | "New" | "Outside range">("All")
  return <Page title="Test results" narrow="read" from="/health"><Chips line one label="Which results" options={["All", "New", "Outside range"]} on={(w) => w === which} onPress={setWhich} /><Answer ask={ask}>{(h) => { const list = h.results.filter((r) => which === "All" || (which === "New" ? r.isNew : r.flag !== "Normal")); return list.length ? <List>{list.map((r) => <Row key={r.id} icon={TestTubeIcon} hue="amber" title={r.name} detail={`${dated(r)}, ${r.value} ${r.unit}`} end={<Tag tone={r.isNew ? "new" : TONE[r.flag]}>{r.isNew ? "New" : r.flag}</Tag>} says={r.isNew ? "New" : r.flag} onPress={() => go(`/result/${r.id}`)} />)}</List> : <Nothing title="Nothing here">{which === "New" ? "You have read them all." : "No results like this."}</Nothing> }}</Answer></Page>
}
export function OneResult({ id }: { id: string }) {
  const ask = useHealth(), { setLetter } = useApp(), [sharing, setSharing] = React.useState(false), r = ask.data?.results.find((x) => x.id === id), isNew = r?.isNew
  React.useEffect(() => { if (isNew) source.sawResult(id).then(askAgain, () => undefined) }, [id, isNew])
  if (!r) return <Page title="Test result" from="/health/results">{ask.data ? <Nothing title="There is nothing here">It may be in another record.</Nothing> : <Answer ask={ask}>{() => null}</Answer>}</Page>
  return <><Page title={r.name} from="/health/results" aside={<Round icon={ShareIcon} label="Share" onPress={() => setSharing(true)} />} footer={<Press icon={ChatIcon} onPress={() => { setLetter({ to: "doctor", text: `About my ${r.name} result: ` }); go("/new-message") }}>Ask about this</Press>}>
    <Two side={<><Section title="Over time"><Card><TrendLine label={r.name} points={r.before.map((b) => ({ label: b.label, value: b.value, words: `${b.value} ${r.unit}` }))} /></Card></Section><Section title="What is this test?"><Text>{r.about}</Text></Section></>}>
      <PlainResult says={r.says} date={dated(r)} value={r.value} unit={r.unit} low={r.low} high={r.high} to={r.to} />
      {r.note && <View className="flex-row items-start gap-3"><Face who={r.note.from} size={42} /><View className="min-w-0 flex-1 rounded-[20px] border border-border bg-card px-3.75 py-2.75"><Text className="font-semibold">{r.note.from.name}</Text><Text>{r.note.text}</Text><Text className="text-sm/5 text-muted-foreground">{monthDay(r.note.on)}</Text></View></View>}
    </Two>
  </Page><SharePaper open={sharing} onClose={() => setSharing(false)} paper={{ title: r.name, lines: [CLINIC.name, longDay(r.day), ["Result", `${r.value} ${r.unit}`], ["Usual range", usualWords(r.low, r.high, r.unit)], ...(r.note ? [[r.note.from.name, r.note.text] as const] : [])] }} /></>
}
