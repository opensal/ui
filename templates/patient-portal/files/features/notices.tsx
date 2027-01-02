import { InjectionIcon, CalendarIcon, MessageIcon, SettingsIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import type { News } from "@/data/source"
import { useApp } from "@/lib/app"
import { go, toRoot } from "@/lib/go"
import { askAgain, useAsk } from "@/lib/use-ask"
import { Answer, List, LOST, Nothing, Page, Press, Row, Tag } from "./parts"

const LOOK = { result: [TestTubeIcon, "amber"], message: [MessageIcon, "violet"], visit: [CalendarIcon, "blue"], vaccine: [InjectionIcon, "teal"] } as const
export const NewsList = ({ news }: { news: News[] }) => <List>{news.map((n) => <Row key={n.id} icon={LOOK[n.kind][0]} hue={LOOK[n.kind][1]} title={n.title} detail={n.detail} end={<Tag tone={n.isNew ? "new" : "quiet"}>{n.isNew ? "New" : "Read"}</Tag>} says={n.isNew ? "New" : "Read"} onPress={() => (n.to === "/health" ? toRoot(n.to) : go(n.to))} />)}</List>
export function Notices() {
  const { person } = useApp(), ask = useAsk(`news ${person.id}`, () => source.news(person.id)), read = async () => { try { await source.readNews(); askAgain(); toast.success("All read") } catch { toast.error(LOST) } }
  return <Page title="Notifications" narrow="read" aside={<Press small tone="quiet" onPress={read}>Mark all read</Press>}><Answer ask={ask}>{(all) => (all.length ? <NewsList news={all} /> : <Nothing title="Nothing new">We tell you here about your care.</Nothing>)}</Answer><Press tone="quiet" icon={SettingsIcon} onPress={() => go("/you/notifications")}>Choose what you hear about</Press></Page>
}
