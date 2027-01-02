import * as React from "react"
import { View } from "react-native"

import { Picture } from "@/components/opensal/motion/picture"
import { DoseList } from "@/components/opensal/patient/dose-list"
import { RefreshIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { BAG } from "@/components/opensal/shared/art/pharmacy"
import { CalendarIcon, CapsuleIcon, PlusIcon } from "@/components/opensal/shared/icons"
import { CheckCircleIcon } from "@/components/opensal/shared/main-icons"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import type { Medicine } from "@/data/source"
import { useApp } from "@/lib/app"
import { back, go } from "@/lib/go"
import { useAsk } from "@/lib/use-ask"
import { save, useHealth } from "./health"
import { Answer, Ask, Chips, List, Note, Nothing, Over, Page, Press, RadioCards, Row, Section, SwitchRow, Tag, Wrong } from "./parts"

const label = (m: Medicine) => (m.asked ? "Refill asked" : m.waiting ? "Waiting" : `Until ${m.until}`)
export function Medicines() {
  const ask = useHealth(), [adding, setAdding] = React.useState(false), [name, setName] = React.useState(""), [how, setHow] = React.useState(""), [wrong, setWrong] = React.useState<string | null>(null)
  const add = async () => { if (!name.trim() || !how.trim()) return setWrong("Fill in the name and how you take it."); const bad = await save(() => source.addMedicine(name.trim(), how.trim()), "Added. Your care team checks it"); if (bad) return setWrong(bad); setName(""); setHow(""); setAdding(false) }
  return <><Page title="Medicines" narrow="read" from="/health"><Answer ask={ask}>{(h) => <>
    {!!h.today.length && <DoseList title="This morning" doses={h.today} onTaken={async (id, taken) => { const bad = await save(() => source.tookDose(id, taken)); if (bad) toast.error(bad) }} />}
    <Section title="All my medicines"><List>{h.medicines.map((m) => <Row key={m.id} icon={CapsuleIcon} hue="green" title={m.name} detail={m.how} end={<Tag tone={m.asked || m.waiting ? "wait" : "quiet"}>{label(m)}</Tag>} says={label(m)} onPress={() => go(`/medicine/${m.id}`)} />)}</List></Section>
    {!!h.stopped.length && <Section title="Before"><List>{h.stopped.map((s) => <Row key={s.id} icon={CapsuleIcon} title={s.title} detail={s.detail} />)}</List></Section>}
  </>}</Answer><Press tone="plain" icon={PlusIcon} onPress={() => setAdding(true)}>Tell us about another medicine</Press></Page>
  <Over open={adding} onClose={() => setAdding(false)} title="Another medicine" footer={<Press onPress={add}>Add</Press>}><Ask label="Name" value={name} onChange={(t) => { setName(t); setWrong(null) }} placeholder="It is on the box" /><Ask label="How you take it" value={how} onChange={(t) => { setHow(t); setWrong(null) }} placeholder="For example: 1 tablet each night" /><Wrong>{wrong}</Wrong></Over></>
}
const Strong = ({ children }: { children: string }) => <Text className="shrink text-right font-semibold">{children}</Text>
const WRONGS = [{ value: "stop", label: "I stopped taking it" }, { value: "side", label: "It makes me feel unwell" }, { value: "dose", label: "I take it differently" }] as const, BEGIN = { stop: "I stopped taking it because ", side: "It makes me feel unwell. I get ", dose: "I take it differently: " }
const useMedicine = (id: string) => { const ask = useHealth(); return { ask, medicine: ask.data?.medicines.find((m) => m.id === id) } }
const Missing = ({ ask }: { ask: ReturnType<typeof useHealth> }) => <Page title="Medicine" from="/health/medicines">{ask.data ? <Nothing title="There is nothing here">It may be in another record.</Nothing> : <Answer ask={ask}>{() => null}</Answer>}</Page>
export function OneMedicine({ id }: { id: string }) {
  const { ask, medicine: m } = useMedicine(id), { profile, change, setLetter } = useApp(), [over, setOver] = React.useState(false), [wrong, setWrong] = React.useState<keyof typeof BEGIN>("stop")
  if (!m) return <Missing ask={ask} />
  return <><Page title={m.name} narrow="read" from="/health/medicines" footer={<><Press tone="plain" onPress={() => setOver(true)}>Not right?</Press>{m.canRefill && !m.asked && <Press onPress={() => go(`/medicine/${id}/refill`)}>Ask for a refill</Press>}</>}>
    <View className="flex-row items-center gap-3 rounded-panel bg-green-surface p-4.5"><View className="size-10.5 items-center justify-center"><Icon icon={CapsuleIcon} size={22} color="greenForeground" /></View><View className="min-w-0 flex-1"><Text className="text-xl/7 font-semibold">{m.how}</Text><Text>{m.why}</Text></View></View>
    <List><Row icon={RefreshIcon} hue="green" title="Refills left" end={<Strong>{m.refills}</Strong>} /><Row icon={CalendarIcon} title="You have enough until" end={<Strong>{m.until}</Strong>} /><Row icon={UserCircleIcon} hue="violet" title="Prescribed by" end={<Strong>{m.by}</Strong>} /></List>
    <List><SwitchRow title="Remind me to take it" detail="Every day at 8:00 AM" on={profile.notices.medicines} onChange={(medicines) => change({ notices: { ...profile.notices, medicines } })} /></List><Section title="Good to know"><Text>{m.tip}</Text></Section>
    {m.asked && <Note tone="good" icon={CheckCircleIcon} title="Refill asked for">The pharmacy tells you when it is ready. Usually 1 to 2 days.</Note>}
  </Page><Over open={over} onClose={() => setOver(false)} title="What is wrong?" footer={<Press onPress={() => { setOver(false); setLetter({ to: "nurse", text: `About ${m.name}: ${BEGIN[wrong]}` }); go("/new-message") }}>Tell my care team</Press>}><RadioCards label="What is wrong" options={[...WRONGS]} value={wrong} onChange={setWrong} /><Text className="text-sm/5 text-muted-foreground">Do not stop a medicine by yourself. Talk to us first if you can.</Text></Over></>
}
export function Refill({ id }: { id: string }) {
  const { ask, medicine: m } = useMedicine(id), places = useAsk("pharmacies", source.pharmacies), [place, setPlace] = React.useState("example"), [changed, setChanged] = React.useState(false), [what, setWhat] = React.useState(""), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false)
  if (!m) return <Missing ask={ask} />
  const send = async () => { if (changed && !what.trim()) return setWrong("Say what changed."); setBusy(true); const bad = await save(() => source.askRefill(id, place, changed ? what.trim() : null), "Refill asked for"); setBusy(false); if (bad) return setWrong(bad); back(`/medicine/${id}`) }
  return (
    <Page title="Ask for a refill" narrow="read" from={`/medicine/${id}`} footer={<Press disabled={busy} onPress={send}>Ask for refill</Press>}>
      <View className="flex-row items-center gap-3.5 rounded-panel bg-green-surface p-4.5"><Picture picture={BAG} width={84} /><View className="min-w-0 flex-1"><Text className="text-xl/7 font-semibold">{m.name}</Text><Text>{m.how}</Text></View></View>
      <Section title="Pick it up at"><Answer ask={places}>{(all) => <RadioCards label="Pharmacy" options={all.map((p) => ({ value: p.id, label: p.name, detail: p.detail }))} value={place} onChange={setPlace} />}</Answer></Section>
      <Section title="Any change since last time?"><Chips one label="Any change" options={["No change", "Something changed"]} on={(x) => (x === "Something changed") === changed} onPress={(x) => { setChanged(x === "Something changed"); setWrong(null) }} /></Section>{changed && <Ask long label="What changed?" value={what} onChange={(t) => { setWhat(t); setWrong(null) }} placeholder="For example: it makes me dizzy" />}<Wrong>{wrong}</Wrong>
    </Page>
  )
}
