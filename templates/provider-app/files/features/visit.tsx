import { useRouter } from "expo-router"
import * as React from "react"
import { View } from "react-native"

import { newKey } from "@/components/opensal/shared/blocks/use-entry"
import type { DictatedPart } from "@/components/opensal/shared/staff"
import { Dictation } from "@/components/opensal/staff/dictation"
import { PatientBar } from "@/components/opensal/staff/patient-bar"
import { VitalTiles } from "@/components/opensal/staff/vital-tiles"
import { Alert } from "@/components/opensal/ui/alert"
import { Button } from "@/components/opensal/ui/button"
import { Text } from "@/components/opensal/ui/text"
import { Textarea } from "@/components/opensal/ui/textarea"
import { toast } from "@/components/opensal/ui/toast"
import { connected, source } from "@/data"
import type { Chart, VisitNote } from "@/data/source"
import { draftOf, dropDraft, keepDraft } from "@/lib/drafts"
import { back } from "@/lib/go"
import { useOnline } from "@/lib/online"
import { useProof } from "@/lib/prove"
import { useSession } from "@/lib/session"
import { useListening } from "@/lib/speech"
import { useAsk } from "@/lib/use-ask"
import { Critical } from "./chart"
import { Answer, face, LOST, Page, useVeryWide, useWide } from "./parts"

/** A visit: listening, the note, and signing it. */
export function Visit({ id }: { id: string }) {
  const ask = useAsk(async () => { const [chart, note] = await Promise.all([source.chart(id), source.note(id)]); return { chart, note } }, `visit ${id}`)
  return <Answer ask={ask}>{({ chart, note }) => <Room key={id} chart={chart} note={note} />}</Answer>
}

function Room({ chart, note }: { chart: Chart; note: VisitNote }) {
  const router = useRouter(), wide = useWide(), split = useVeryWide(), online = useOnline(), { setBusy, setUnsaved } = useSession(), { withProof, sheet } = useProof(), first = chart.name.split(" ")[0]
  const [agreed, setAgreed] = React.useState(false), [parts, setParts] = React.useState<DictatedPart[]>(() => draftOf(chart.id) ?? note.parts), [signed, setSigned] = React.useState(note.signed), [error, setError] = React.useState<string>(), [saved, setSaved] = React.useState(!draftOf(chart.id)), [signing, setSigning] = React.useState(false), key = React.useRef(newKey())
  const change = (next: (all: DictatedPart[]) => DictatedPart[]) => { setParts((all) => { const now = next(all); keepDraft(chart.id, now); return now }); setSaved(false) }
  const ear = useListening({ patient: chart.id, parts, onParts: change }), listening = ear.state === "listening", { working } = ear
  React.useEffect(() => { setBusy(working); return () => setBusy(false) }, [working, setBusy])
  React.useEffect(() => { setUnsaved(saved ? null : `Your note for ${first}`); return () => setUnsaved(null) }, [saved, first, setUnsaved])
  // Saves a moment after the last word, and again when the connection is back.
  React.useEffect(() => {
    if (saved || signed) return
    let old = false
    const timer = setTimeout(() => { source.saveNote(chart.id, parts).then(() => { if (!old) { dropDraft(chart.id); setSaved(true) } }, () => undefined) }, 800)
    return () => { old = true; clearTimeout(timer) }
  }, [parts, saved, signed, chart.id, online])
  const unread = parts.some((p) => p.written && p.text.trim()), empty = !parts.some((p) => p.text.trim())
  const sign = async () => {
    setSigning(true); setError(undefined)
    try { const said = await withProof(`One more check before you sign the note for ${chart.name}.`, () => source.signNote(chart.id, parts, { idempotencyKey: key.current })); if (said) { dropDraft(chart.id); setSaved(true); setSigned(said); toast.success("Note signed") } } catch { setError(`The note isn’t signed. ${LOST}`) }
    setSigning(false)
  }
  const agree = async () => { try { await source.agreed(chart.id); setAgreed(true); setError(undefined) } catch { setError(`Their yes couldn’t be saved, so nothing can start. ${LOST}`) } }
  const bar = <PatientBar name={chart.name} age={chart.age} recordNumber={chart.recordNumber} allergies={chart.allergies} picture={face(chart.face, 48)} onBack={() => back(router)} />
  const also = !!note.beside?.length && <View className="gap-2.5"><Text className="px-1 text-sm/5 font-semibold text-muted-foreground">Written on a computer, and signed with it</Text>{note.beside.map((p, i) => <View key={i} className="gap-1 rounded-card border border-border bg-card px-4 py-3.5"><Text className="text-sm/5 font-semibold text-muted-foreground">{p.title}</Text><Text>{p.text}</Text></View>)}</View>
  const typed = <View className="gap-4">{parts.map((p) => <View key={p.id} className="gap-2"><Text className="px-1 font-semibold">{p.title}</Text><Textarea aria-label={p.title} value={p.text} onChangeText={(text) => change((all) => all.map((x) => (x.id === p.id ? { ...x, text } : x)))} /></View>)}</View>
  const work = signed ? <View className="gap-4"><Alert variant="success">{signed}</Alert>{parts.filter((p) => p.text.trim()).map((p) => <View key={p.id} className="gap-1 rounded-card border border-border bg-card px-4 py-3.5"><Text className="text-sm/5 font-semibold text-muted-foreground">{p.title}</Text><Text>{p.text}</Text></View>)}</View>
    : connected && !note.listens ? typed : <Dictation name={first} state={ear.state} agreed={agreed} onAgree={agree} levels={ear.levels} time={ear.time} heard={ear.heard} error={ear.error} parts={parts} into={ear.into} onInto={ear.choose} onStart={ear.start} onPause={ear.pause} onStop={ear.stop} onChange={(part, text) => change((all) => all.map((p) => (p.id === part ? { ...p, text } : p)))} onRead={(part) => change((all) => all.map((p) => (p.id === part ? { ...p, written: false } : p)))} />
  const footer = signed ? undefined : <View className="gap-2">{error && <Alert variant="destructive">{error}</Alert>}<Button size="lg" personOnly disabled={working || unread || empty || signing} onPress={sign} className={wide ? "self-end px-10" : undefined}>Sign the note</Button><Text className={`text-sm/5 text-muted-foreground ${wide ? "text-right" : "text-center"}`}>{listening ? "Stop listening first, then read it." : working ? "Writing the last words." : unread ? "Read every part the software wrote first." : empty ? "Write something first." : saved ? "Saved as a draft." : online ? "Saving your note" : "Not saved yet. It saves when there is a connection."}</Text></View>
  const vitals = chart.vitals.length > 0 && <VitalTiles vitals={chart.vitals} />, side = <><Critical chart={chart} />{vitals}</>
  return <><Page footer={footer} className="gap-4">{bar}{split ? <View className="flex-row items-start gap-5"><View className="min-w-0 flex-[1.35] gap-4">{work}{also}</View><View className="min-w-0 flex-1 gap-4">{side}</View></View> : <><Critical chart={chart} />{work}{also}{vitals}</>}</Page>{sheet}</>
}
