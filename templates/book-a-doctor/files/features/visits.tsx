import * as React from "react"
import { Pressable, View } from "react-native"

import { VisitList } from "@/components/opensal/patient/visit-list"
import { BillIcon, HeartPulseIcon, LocationIcon } from "@/components/opensal/shared/app-icons"
import { AlertCircleIcon, CalendarIcon, CapsuleIcon, DownloadIcon, MessageIcon, NoteIcon, ShareIcon, VideoIcon, type IconShape } from "@/components/opensal/shared/icons"
import { CheckSquareIcon } from "@/components/opensal/shared/main-icons"
import type { Hue } from "@/components/opensal/shared/main/hue"
import { TINT } from "@/components/opensal/staff/parts"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { cn } from "@/components/opensal/lib/utils"
import { source } from "@/data"
import type { Visit } from "@/data/source"
import { emptyDraft, useApp } from "@/lib/app"
import { daysFrom, formatTime, monthDay, shortMonth, whenWords } from "@/lib/days"
import { back, go, toRoot } from "@/lib/go"
import { savePaper } from "@/lib/paper"
import { askAgain, useAsk } from "@/lib/use-ask"
import { Ticket } from "./home"
import { Answer, Ask, Card, Cards, Chips, hueOf, List, LOST, Note, Nothing, Over, Page, Pairs, Press, Round, Row, Section, SwitchRow, Two, Wrong } from "./parts"
import { CallClinic, ShareThis, ToCalendar } from "./sheets"
import { AskToSignIn } from "./sign-in"

const STATE = { booked: ["Booked", "good"], finished: ["Finished", "quiet"], cancelled: ["Cancelled", "bad"] } as const
export function Visits() {
  const { signedIn } = useApp(), [when, setWhen] = React.useState<"up" | "past">("up"), ask = useAsk("visits", source.visits)
  if (!signedIn) return <Page root title="My visits"><AskToSignIn what="your visits" to="/visits" /></Page>
  return (
    <Page root title="My visits" narrow="read"><Segmented size="lg" aria-label="Which visits" options={[{ value: "up", label: "Coming up" }, { value: "past", label: "Past" }]} value={when} onValueChange={setWhen} />
      <Answer ask={ask}>{(all) => {
        const list = all.filter((v) => (v.state === "booked") === (when === "up")).sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`) * (when === "up" ? 1 : -1))
        return list.length ? <VisitList visits={list.map((v) => ({ id: v.id, month: shortMonth(v.day), day: String(Number(v.day.slice(8))), title: v.kind, detail: `${v.doctor.name}, ${v.way === "video" ? "by video" : v.doctor.clinic}`, time: formatTime(v.time), hue: hueOf(v.doctor), status: STATE[v.state][0], tone: STATE[v.state][1] }))} onOpen={(v) => go(`/visit/${v.id}`)} /> : <Nothing title={when === "up" ? "No visits coming up" : "No visits yet"} action={<Press small onPress={() => toRoot("/find")}>Find a doctor</Press>}>{when === "up" ? "Book one and it shows here." : "After a visit, its summary is here."}</Nothing>
      }}</Answer></Page>
  )
}

function Tile({ icon, hue, title, detail, onPress }: { icon: IconShape; hue: Hue; title: string; detail: string; onPress: () => unknown }) {
  const h = TINT[hue]
  return <Pressable role="button" aria-label={`${title}, ${detail}`} onPress={() => void onPress()} className={cn("min-h-27 justify-between gap-3 rounded-card p-3.5 active:opacity-75", h.surface)}><Icon icon={icon} size={28} color={h.icon} /><View><Text className="font-semibold">{title}</Text><Text className="text-sm/5">{detail}</Text></View></Pressable>
}
export function OneVisit({ id }: { id: string }) {
  const { signedIn, setDraft, profile, change } = useApp(), ask = useAsk(`visit ${id}`, () => source.visit(id)), [over, setOver] = React.useState<"share" | "calendar" | "cancel" | null>(null), v = ask.data, up = v?.state === "booked"
  if (!signedIn) return <Page title="Visit" from="/visits"><AskToSignIn what="your visit" to={`/visit/${id}`} /></Page>
  const again = (x: Visit) => { setDraft({ ...emptyDraft(x.doctor.id), way: x.way, kind: "follow" }); go("/book/time") }, move = (x: Visit) => { setDraft({ ...emptyDraft(x.doctor.id), way: x.way, kind: "follow", moving: x.id, day: x.day, week: daysFrom(x.day) > 6 ? 1 : 0 }); go("/book/time") }
  return <>
    <Page title="Visit" from="/visits" aside={<Round icon={ShareIcon} label="Share" onPress={() => setOver("share")} />} footer={v && (up ? <><Press tone="bad" onPress={() => setOver("cancel")}>Cancel</Press><Press onPress={() => move(v)}>Change time</Press></> : <Press onPress={() => again(v)}>Book again</Press>)}>
      <Answer ask={ask}>{(x) => <Two side={<>
        <List><Row who={x.doctor} title={x.doctor.name} detail={x.doctor.specialty} onPress={() => go(`/doctor/${x.doctor.id}`)} />{x.summary && <Row icon={NoteIcon} hue="violet" title="What the doctor wrote" detail="Your summary and next steps" onPress={() => go(`/visit/${id}/summary`)} />}{x.receipt && <Row icon={BillIcon} hue="green" title="Receipt" detail={`${x.receipt.paid}, paid`} onPress={() => go(`/visit/${id}/receipt`)} />}</List>
        {up && <List><SwitchRow title="Offer me an earlier time" detail="If somebody cancels before then" on={profile.notices.earlier} onChange={(earlier) => change({ notices: { ...profile.notices, earlier } })} /></List>}
      </>}>
        {x.state === "cancelled" && <Note title="This visit is cancelled">Nothing to pay. You can book a new time whenever you like.</Note>}<Ticket visit={x} />
        {up && <Cards most={2} least={2} gap={10}>
          {x.way === "video" ? <Tile icon={VideoIcon} hue="teal" title="Join by video" detail="Opens 15 minutes before" onPress={() => go(`/visit/${id}/camera`)} /> : <Tile icon={LocationIcon} hue="rose" title="Get there" detail={x.doctor.clinic} onPress={() => go(`/way/${x.doctor.id}`)} />}
          <Tile icon={CheckSquareIcon} hue="amber" title="Before you go" detail={x.answered ? "Sent, thank you" : "3 questions"} onPress={() => (x.answered ? toast.info("Your doctor has your answers") : go(`/visit/${id}/questions`))} /><Tile icon={CalendarIcon} hue="blue" title="My calendar" detail="Add this visit" onPress={() => setOver("calendar")} /><Tile icon={MessageIcon} hue="violet" title="Ask the clinic" detail="Answers the same day" onPress={() => go("/ask")} />
        </Cards>}
      </Two>}</Answer>
    </Page>
    {v && <><ShareThis open={over === "share"} onClose={() => setOver(null)} text={`${v.doctor.name}, ${v.doctor.specialty}, ${v.doctor.clinic}`} /><ToCalendar open={over === "calendar"} onClose={() => setOver(null)} entry={v} /><CancelSheet visit={v} open={over === "cancel"} onClose={() => setOver(null)} /></>}
  </>
}
function CancelSheet({ visit, open, onClose }: { visit: Visit; open: boolean; onClose: () => void }) {
  const [why, setWhy] = React.useState<string | null>(null), [wrong, setWrong] = React.useState<string | null>(null), cancel = async () => { try { await source.cancel(visit.id, why); onClose(); askAgain(); toast.success("Visit cancelled. We emailed you") } catch { setWrong(LOST) } }
  return <Over open={open} onClose={onClose} title="Cancel this visit?" footer={<><Press tone="plain" onPress={onClose}>Keep visit</Press><Press tone="bad" onPress={cancel}>Cancel visit</Press></>}><Text className="text-muted-foreground">{`${whenWords(visit.day, visit.time)} with ${visit.doctor.name}. It is free to cancel until 24 hours before.`}</Text><View className="gap-1.5"><Text className="font-medium">Why? You can skip this.</Text><Chips one label="Why" options={["I feel better", "The time does not work", "I found another doctor", "Something else"]} on={(v) => v === why} onPress={(v) => setWhy(v === why ? null : v)} /></View><Wrong>{wrong}</Wrong></Over>
}

const TODO = { rest: [HeartPulseIcon, "rose"], medicine: [CapsuleIcon, "blue"], call: [AlertCircleIcon, "amber"] } as const
export function Summary({ id }: { id: string }) {
  const { setDraft } = useApp(), ask = useAsk(`visit ${id}`, () => source.visit(id)), [calling, setCalling] = React.useState(false), v = ask.data
  return <><Page title="Visit summary" narrow="read" from={`/visit/${id}`} aside={v?.summary && <Round icon={DownloadIcon} label="Save a copy" onPress={() => savePaper({ title: "Visit summary", lines: [whenWords(v.day, v.time), v.doctor.name, v.summary!.short, ...v.summary!.todo.map((t) => [t.title, t.detail ?? ""] as const)] })} />} footer={v && <Press onPress={() => { setDraft({ ...emptyDraft(v.doctor.id), kind: "follow", way: v.way }); go("/book/time") }}>Book a follow-up</Press>}>
    <Answer ask={ask}>{(x) => <><View><Text className="text-xl/7 font-semibold">{whenWords(x.day, x.time)}</Text><Text className="text-muted-foreground">{`${x.doctor.name}, ${x.doctor.specialty}`}</Text></View>{x.summary ? <><Section title="In short"><Text>{x.summary.short}</Text></Section><Section title="What to do"><List>{x.summary.todo.map((t) => <Row key={t.title} icon={TODO[t.icon][0]} hue={TODO[t.icon][1]} title={t.title} detail={t.detail} onPress={t.icon === "call" ? () => setCalling(true) : undefined} />)}</List></Section></> : <Note title="Not written yet">We tell you when it is ready.</Note>}</>}</Answer>
  </Page><CallClinic open={calling} onClose={() => setCalling(false)} /></>
}
export function Receipt({ id }: { id: string }) {
  const ask = useAsk(`visit ${id}`, () => source.visit(id)), v = ask.data, r = v?.receipt, save = () => v && r && savePaper({ title: `Receipt ${r.number}`, lines: [v.doctor.clinic, v.doctor.name, ...r.lines, ["Paid", `${r.paid} on ${monthDay(r.on)}`]] })
  return <Page title="Receipt" narrow="read" from={`/visit/${id}`} aside={r && <Round icon={DownloadIcon} label="Save a copy" onPress={save} />} footer={r && <Press tone="plain" icon={DownloadIcon} onPress={save}>Save a copy</Press>}><Answer ask={ask}>{(x) => x.receipt ? <><View><Text className="text-3xl/9 font-semibold">{x.receipt.paid}</Text><Text className="text-muted-foreground">{`Paid ${monthDay(x.receipt.on)} with ${x.receipt.card}`}</Text></View><Card><Pairs pairs={x.receipt.lines} total={["You paid", x.receipt.paid]} /></Card><Card><Pairs pairs={[["Receipt number", x.receipt.number], ["Clinic", x.doctor.clinic], ["Doctor", x.doctor.name]]} /></Card></> : <Note title="No receipt for this visit" />}</Answer></Page>
}

/** Three questions the doctor reads before the visit. */
export function Questions({ id }: { id: string }) {
  const [a, setA] = React.useState<Record<string, string>>({}), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), set = (k: string) => (v: string) => { setA({ ...a, [k]: v }); setWrong(null) }
  const send = async () => { if (!a.medicines || !a.allergies || !a.week) return setWrong("Answer all 3 questions."); setBusy(true); try { await source.sendAnswers(id, a); askAgain(); toast.success("Answers sent to your doctor"); back(`/visit/${id}`) } catch { setWrong(LOST) } finally { setBusy(false) } }
  return (
    <Page title="Before your visit" narrow="read" from={`/visit/${id}`} footer={<Press disabled={busy} onPress={send}>Send answers</Press>}><Text className="text-muted-foreground">3 short questions. Your doctor reads them first.</Text>
      <Section title="Do you take any medicines?"><Chips one label="Medicines" options={["No", "Yes", "Not sure"]} on={(v) => a.medicines === v} onPress={set("medicines")} /></Section>{a.medicines === "Yes" && <Ask label="Which ones?" value={a.which ?? ""} onChange={set("which")} placeholder="Name and how often" />}
      <Section title="Are you allergic to anything?"><Chips one label="Allergies" options={["No", "Yes", "Not sure"]} on={(v) => a.allergies === v} onPress={set("allergies")} /></Section>{a.allergies === "Yes" && <Ask label="What happens?" value={a.happens ?? ""} onChange={set("happens")} placeholder="For example: peanuts, my lips swell" />}
      <Section title="How have you been this week?"><Chips one label="This week" options={["Good", "Okay", "Not good"]} on={(v) => a.week === v} onPress={set("week")} /></Section><Wrong>{wrong}</Wrong>
    </Page>
  )
}
