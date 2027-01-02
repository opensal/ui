import { source } from "@/data"
import type { FoundDoctor } from "@/data/source"
import { useApp } from "@/lib/app"
import { dayWords, daysFrom, formatTime } from "@/lib/days"
import { go, toRoot } from "@/lib/go"
import { useAsk } from "@/lib/use-ask"
import { Text } from "@/components/opensal/ui/text"
import { Answer, List, Nothing, Page, Press, Row } from "./parts"

const nextWords = ({ next }: FoundDoctor) => (next ? `Next: ${daysFrom(next.day) === 0 ? "today" : dayWords(next.day)}, ${formatTime(next.times[0])}` : "No free times yet")

export function Saved() {
  const { profile } = useApp(), ask = useAsk("soonest", () => source.find({}))
  return (
    <Page root title="Saved doctors" narrow="read"><Answer ask={ask}>{(all) => {
      const kept = all.filter((d) => profile.saved.includes(d.id))
      return kept.length ? <List>{kept.map((d) => <Row key={d.id} who={d} title={d.name} detail={`${d.specialty}, ${d.miles === null ? "by video" : `${d.miles} mi`}`} says={nextWords(d)} onPress={() => go(`/doctor/${d.id}`)}><Text className="text-sm/5 font-medium text-accent-foreground">{nextWords(d)}</Text></Row>)}</List> : <Nothing title="Nobody saved yet" action={<Press small onPress={() => toRoot("/find")}>Find a doctor</Press>}>Press the bookmark on a doctor to keep them here.</Nothing>
    }}</Answer></Page>
  )
}
