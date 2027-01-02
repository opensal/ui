import * as React from "react"
import { View } from "react-native"

import { StoreIcon } from "@/components/opensal/shared/app-icons"
import { ClockIcon, DownloadIcon, EditIcon, FileIcon, InfoIcon, SearchIcon } from "@/components/opensal/shared/icons"
import { ImageAddIcon, MailSendIcon } from "@/components/opensal/shared/main-icons"
import { Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import { Refused, type Desk, type Thread } from "@/data/source"
import { newKey, useApp } from "@/lib/app"
import { go, toRoot } from "@/lib/go"
import { savePaper } from "@/lib/paper"
import { askAgain, useAsk } from "@/lib/use-ask"
import { Conversation } from "./conversation"
import { Answer, Ask, List, LOST, Note, Nothing, type Option, Over, Page, Press, RadioCards, Round, Row, Section, Tag, Wrong } from "./parts"
import { Attach, Urgent } from "./sheets"

const short = (t: string) => (t.length > 54 ? `${t.slice(0, 52).trimEnd()}…` : t)
export function Messages() {
  const { setLetter } = useApp(), ask = useAsk("threads", source.threads), [find, setFind] = React.useState(""), write = () => { setLetter({ to: "doctor", text: "" }); go("/new-message") }, has = (t: Thread) => `${t.name} ${t.about} ${t.messages.map((m) => m.text).join(" ")}`.toLowerCase().includes(find.trim().toLowerCase())
  return (
    <Page root title="Messages" narrow="read" aside={<Round icon={EditIcon} label="New message" onPress={write} />}>
      <View className="justify-center"><Input role="searchbox" aria-label="Search messages" placeholder="Search messages" value={find} onChangeText={setFind} className="rounded-full pl-11.5" /><View pointerEvents="none" className="absolute left-4"><Icon icon={SearchIcon} size={22} color="mutedForeground" /></View></View>
      <Answer ask={ask}>{(all) => { const list = all.filter(has); return list.length ? <List>{list.map((t) => { const word = t.isNew ? "New" : t.closed ? "Closed" : "Read"; return <Row key={t.id} {...(t.face ? { who: t } : { icon: StoreIcon, hue: "teal" as const })} title={t.name} detail={short(t.messages[t.messages.length - 1]?.text ?? t.about)} end={<Tag tone={t.isNew ? "new" : "quiet"}>{word}</Tag>} says={word} onPress={() => go(`/thread/${t.id}`)} /> })}</List> : <Nothing title={find ? "Nothing found" : "No messages yet"} action={find ? <Press small tone="plain" onPress={() => setFind("")}>Clear search</Press> : undefined}>{find ? "Try another word." : "Write to your care team and the answer shows here."}</Nothing> }}</Answer>
      <Press icon={EditIcon} onPress={write}>New message</Press>
    </Page>
  )
}
export function OneThread({ id }: { id: string }) {
  const ask = useAsk("threads", source.threads), [over, setOver] = React.useState<"about" | "attach" | null>(null), t = ask.data?.find((x) => x.id === id), isNew = t?.isNew, close = () => setOver(null)
  React.useEffect(() => { if (isNew) source.readThread(id).then(askAgain, () => undefined) }, [id, isNew])
  if (!t) return <Page title="Conversation" from="/messages">{ask.data ? <Nothing title="There is nothing here">It may be gone, or the link is old.</Nothing> : <Answer ask={ask}>{() => null}</Answer>}</Page>
  const say = async (text: string, key: string, file?: string) => { try { await source.say(id, text, key, file); askAgain() } catch (e) { return { error: e instanceof Refused ? "Sign in again first." : "Check your connection." } } }
  return <><Conversation title={t.name} detail={t.about} from="/messages" aside={<Round icon={InfoIcon} label="About this conversation" onPress={() => setOver("about")} />} messages={t.messages.map((m) => ({ ...m, files: m.file ? [{ name: m.file }] : undefined }))} onSend={(text, { idempotencyKey }) => say(text, idempotencyKey)} onAttach={() => setOver("attach")} closed={t.closed ? "This conversation is closed. You can still read it." : undefined} />
    <Attach open={over === "attach"} onClose={close} onFile={async (name) => { const r = await say("I added a file.", newKey(), name); if (r) toast.error(`Not sent. ${r.error}`) }} />
    <Over open={over === "about"} onClose={close} title="About this conversation" footer={<><Press tone="plain" icon={DownloadIcon} onPress={() => { close(); return savePaper({ title: `Messages with ${t.name}`, lines: t.messages.map((m) => [`${m.mine ? "You" : t.name}, ${m.at}`, m.text] as const) }) }}>Save a copy</Press>{!t.closed && <Press tone="bad" onPress={async () => { try { await source.closeThread(id); close(); askAgain(); toRoot("/messages"); toast.success("Conversation closed. You can still read it") } catch { toast.error(LOST) } }}>Close it</Press>}</>}><List><Row icon={ClockIcon} title="Answers within 1 working day" /><Row icon={FileIcon} hue="violet" title="Part of your record" detail="Your care team can read it" /></List></Over></>
}
const TO: Option<Desk>[] = [{ value: "doctor", label: "My doctor", detail: "A health question, for Dr. Ada Test" }, { value: "nurse", label: "A nurse", detail: "Medicines, side effects, looking after a wound" }, { value: "desk", label: "Front desk", detail: "Visits, forms, letters" }, { value: "billing", label: "Billing", detail: "A bill or your insurance" }]
export function NewMessage() {
  const { letter, setLetter } = useApp(), [file, setFile] = React.useState<string | null>(null), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), [over, setOver] = React.useState<"urgent" | "attach" | null>(null), key = React.useRef(newKey()), close = () => setOver(null)
  const send = async () => { if (!letter.text.trim()) return setWrong("Write your question first."); setBusy(true); try { const id = await source.write(letter.to, letter.text.trim(), key.current, file ?? undefined); setLetter({ to: "doctor", text: "" }); askAgain(); toRoot("/messages"); go(`/thread/${id}`); toast.success("Sent") } catch { setWrong(`${LOST} Your words are still here.`) } finally { setBusy(false) } }
  return <><Page title="New message" narrow="read" from="/messages" footer={<Press icon={MailSendIcon} disabled={busy} onPress={send}>Send</Press>}>
    <Note tone="care" title="Not for emergencies" onPress={() => setOver("urgent")}>{`We answer within 1 working day. In an emergency, call ${CLINIC.emergency}.`}</Note>
    <Section title="Who can help?"><RadioCards label="Who can help" options={TO} value={letter.to} onChange={(to) => setLetter({ to })} /></Section><Ask long label="Your question" value={letter.text} onChange={(text) => { setLetter({ text }); setWrong(null) }} placeholder="What would you like to know?" />
    {file && <List><Row icon={FileIcon} hue="violet" title={file} detail="Added to your message" /></List>}<Press tone="plain" icon={ImageAddIcon} onPress={() => setOver("attach")}>Add a photo or file</Press><Wrong>{wrong}</Wrong>
  </Page><Urgent open={over === "urgent"} onClose={close} /><Attach open={over === "attach"} onClose={close} onFile={setFile} /></>
}
