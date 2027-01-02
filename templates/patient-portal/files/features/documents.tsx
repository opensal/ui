import * as React from "react"
import { View } from "react-native"

import { DownloadIcon, FileIcon, NoteIcon, PlusIcon, PrinterIcon, ShareIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { SignatureIcon } from "@/components/opensal/shared/main-icons"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import type { Paper } from "@/data/source"
import { longDay, monthDay } from "@/lib/days"
import { go } from "@/lib/go"
import { printPaper, savePaper } from "@/lib/paper"
import { save, useHealth } from "./health"
import { Answer, Card, Chips, List, Nothing, Page, Press, Round, Row } from "./parts"
import { Attach, SharePaper } from "./sheets"

const LOOK = { Visits: [NoteIcon, "violet"], Letters: [FileIcon, "blue"], Results: [TestTubeIcon, "amber"], Signed: [SignatureIcon, "green"] } as const, KINDS = ["All", "Visits", "Letters", "Results", "Signed"] as const, dated = (p: Paper) => `${monthDay(p.day)}, ${p.day.slice(0, 4)}`
export function Documents() {
  const ask = useHealth(), [kind, setKind] = React.useState<(typeof KINDS)[number]>("All"), [sending, setSending] = React.useState(false)
  return <><Page title="Documents" narrow="read" from="/health" footer={<Press icon={PlusIcon} onPress={() => setSending(true)}>Send the clinic a document</Press>}><Chips line one label="Which documents" options={KINDS} on={(k) => k === kind} onPress={setKind} /><Answer ask={ask}>{(h) => { const list = h.papers.filter((p) => kind === "All" || p.kind === kind); return <List>{list.length ? list.map((p) => <Row key={p.id} icon={LOOK[p.kind][0]} hue={LOOK[p.kind][1]} title={p.title} detail={dated(p)} onPress={() => go(`/document/${p.id}`)} />) : <Row icon={SignatureIcon} hue="green" title={kind === "Signed" ? "Nothing signed yet" : "Nothing here yet"} detail={kind === "Signed" ? "See forms to sign" : undefined} onPress={kind === "Signed" ? () => go("/forms") : undefined} />}</List> }}</Answer></Page>
    <Attach open={sending} onClose={() => setSending(false)} onFile={async (name) => { const bad = await save(() => source.sendFile(name), "Sent to your care team"); if (bad) toast.error(bad) }} /></>
}
export function OneDocument({ id }: { id: string }) {
  const ask = useHealth(), p = ask.data?.papers.find((x) => x.id === id), [sharing, setSharing] = React.useState(false)
  if (!p) return <Page title="Document" from="/health/documents">{ask.data ? <Nothing title="There is nothing here">It may be in another record.</Nothing> : <Answer ask={ask}>{() => null}</Answer>}</Page>
  const paper = { title: p.title, lines: [CLINIC.name, longDay(p.day), p.text, `Signed by ${p.signedBy} on ${longDay(p.day)}.`] }
  return <><Page title={p.title} narrow="read" from="/health/documents" aside={<Round icon={PrinterIcon} label="Print" onPress={() => printPaper(paper)} />} footer={<><Press tone="plain" icon={ShareIcon} onPress={() => setSharing(true)}>Share</Press><Press icon={DownloadIcon} onPress={() => savePaper(paper)}>Save a copy</Press></>}>
    <Card className="min-h-95"><View className="flex-row justify-between gap-3"><Text className="shrink font-semibold">{CLINIC.name}</Text><Text className="text-sm/5 text-muted-foreground">{dated(p)}</Text></View><Text role="heading" className="text-xl/7 font-semibold">{p.title}</Text><Text>{p.text}</Text><View className="mt-auto"><Text className="text-[32px]/11 italic">{p.signedBy}</Text><Text className="text-sm/5 text-muted-foreground">{`Signed on ${dated(p)}`}</Text></View></Card>
  </Page><SharePaper open={sharing} onClose={() => setSharing(false)} paper={paper} /></>
}
