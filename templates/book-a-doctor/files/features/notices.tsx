import * as React from "react"

import { ClockIcon, NoteIcon, SettingsIcon, VideoIcon } from "@/components/opensal/shared/icons"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import type { News } from "@/data/source"
import { useApp } from "@/lib/app"
import { go } from "@/lib/go"
import { askAgain, useAsk } from "@/lib/use-ask"
import { EarlierSheet } from "./earlier"
import { Answer, List, LOST, Nothing, Page, Press, Row, Tag } from "./parts"
import { AskToSignIn } from "./sign-in"

const LOOK = { earlier: [ClockIcon, "green"], today: [VideoIcon, "teal"], summary: [NoteIcon, "violet"] } as const
export function Notices() {
  const { signedIn } = useApp(), ask = useAsk("news", source.news), offer = useAsk("offer", async () => (signedIn ? source.offer() : null)), [earlier, setEarlier] = React.useState(false)
  if (!signedIn) return <Page title="Notifications"><AskToSignIn what="what is new" to="/notices" /></Page>
  const open = (n: News) => (n.kind === "earlier" ? (offer.data ? setEarlier(true) : toast.info("That time is gone")) : go(n.kind === "summary" ? `/visit/${n.visit}/summary` : `/visit/${n.visit}`))
  const read = async () => { try { await source.readNews(); askAgain(); toast.success("All read") } catch { toast.error(LOST) } }
  return <><Page title="Notifications" narrow="read" aside={ask.data?.some((n) => n.isNew) && <Press small tone="quiet" onPress={read}>Mark all read</Press>}>
    <Answer ask={ask}>{(all) => all.length ? <List>{all.map((n) => <Row key={n.id} icon={LOOK[n.kind][0]} hue={LOOK[n.kind][1]} title={n.title} detail={n.detail} end={<Tag tone={n.isNew ? "new" : "quiet"}>{n.isNew ? "New" : "Read"}</Tag>} says={n.isNew ? "New" : "Read"} onPress={() => open(n)} />)}</List> : <Nothing title="Nothing new">We tell you here about your visits.</Nothing>}</Answer>
    <Press tone="quiet" icon={SettingsIcon} onPress={() => go("/account/notifications")}>Choose what you hear about</Press>
  </Page>{offer.data && <EarlierSheet offer={offer.data} open={earlier} onClose={() => setEarlier(false)} />}</>
}
