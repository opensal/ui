import { Redirect } from "expo-router"
import * as React from "react"
import { Pressable, View } from "react-native"

import { BillIcon, SmartphoneIcon, StoreIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { AlertCircleIcon, ArrowRightIcon, BellIcon, ChevronDownIcon, ChevronRightIcon, DownloadIcon, EditIcon, EyeIcon, InfoIcon, LockIcon, MessageIcon, MoonIcon, PhoneIcon, PlusIcon, ShareIcon, UsersIcon } from "@/components/opensal/shared/icons"
import { BrowserIcon, CheckCircleIcon, CheckSquareIcon, CreditCardIcon, LanguageIcon, MailSendIcon } from "@/components/opensal/shared/main-icons"
import { IconSpot } from "@/components/opensal/staff/parts"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import type { Notices, Opening } from "@/data/source"
import { useApp } from "@/lib/app"
import { monthDay, whenWords } from "@/lib/days"
import { back, go, toRoot } from "@/lib/go"
import { LOOKS, useLook } from "@/lib/look"
import { savePaper } from "@/lib/paper"
import type { Paper } from "@/lib/paper-page"
import { saveFile } from "@/lib/save-file"
import { useAsk } from "@/lib/use-ask"
import { Family } from "./family"
import { save } from "./health"
import { Answer, Ask, Chips, Face, List, looksLikeEmail, LOST, Note, Over, Page, Pairs, Card, Press, RadioCards, Row, Section, SwitchRow, Tag, TickCard, useSize, Wrong } from "./parts"
import { CallClinic, Urgent } from "./sheets"
import { REACH } from "./start"

export function You() {
  const { profile, signOut } = useApp(), { look } = useLook(), { desk } = useSize(), money = useAsk("money", source.money), [leaving, setLeaving] = React.useState(false), me = profile.records.find((r) => r.me)!, others = profile.records.filter((r) => !r.me).map((r) => r.name.split(" ")[0]), on = profile.shares.filter((s) => s.on).length
  return <><Page root title="You" narrow="read">
    <Pressable role="button" aria-label={`${profile.name}, your details`} onPress={() => go("/you/details")} className="min-h-15 flex-row items-center gap-3 rounded-inset border border-border bg-card px-3.5 py-3 active:bg-muted"><Face who={me} size={52} /><View className="min-w-0 flex-1"><Text className="font-semibold">{profile.name}</Text><Text className="text-sm/5 text-muted-foreground">{`Patient number ${profile.number}`}</Text></View><Icon icon={ChevronRightIcon} color="mutedForeground" /></Pressable>
    {!desk && <List><Row icon={BillIcon} hue="green" title="Bills" detail={money.data ? `${money.data.owed} to pay` : undefined} onPress={() => go("/bills")} /><Row icon={CheckSquareIcon} hue="amber" title="Forms" onPress={() => go("/forms")} /><Row icon={CreditCardIcon} title="Insurance card" onPress={() => go("/insurance")} /></List>}
    <Section title="My record"><List><Row icon={UsersIcon} hue="violet" title="Family" detail={others.length ? `You also see ${others.join(" and ")}’s record` : "Only you"} onPress={() => go("/you/family")} /><Row icon={EyeIcon} hue="teal" title="Who opened my record" onPress={() => go("/you/opened")} /><Row icon={ShareIcon} hue="green" title="Sharing" detail={`${on} turned on`} onPress={() => go("/you/sharing")} /><Row icon={DownloadIcon} title="Get a copy of my record" onPress={() => go("/you/copy")} /><Row icon={EditIcon} hue="amber" title="Ask for a correction" onPress={() => go("/you/correct")} /></List></Section>
    <Section title="This app"><List><Row icon={BellIcon} hue="rose" title="Notifications" onPress={() => go("/you/notifications")} /><Row icon={LockIcon} hue="green" title="Signing in and devices" onPress={() => go("/you/devices")} /><Row icon={MoonIcon} title="Look" detail={LOOKS.find((l) => l.value === look)!.label} onPress={() => go("/you/look")} /><Row icon={LanguageIcon} hue="teal" title="Language" detail={profile.language} onPress={() => go("/you/language")} /><Row icon={InfoIcon} hue="violet" title="Help" onPress={() => go("/you/help")} /></List></Section>
    <Press tone="plain" icon={ArrowRightIcon} onPress={() => setLeaving(true)}>Sign out</Press>
  </Page><Over open={leaving} onClose={() => setLeaving(false)} title="Sign out?" footer={<><Press tone="plain" onPress={() => setLeaving(false)}>Stay</Press><Press onPress={async () => { setLeaving(false); await signOut(); toRoot("/intro"); toast.success("You are signed out") }}>Sign out</Press></>}><Text className="text-muted-foreground">You need your email or passkey to come back.</Text></Over></>
}
/** The pages behind You. */
export function YouPage({ page }: { page: string }) { const Found = PAGES[page as keyof typeof PAGES]; return Found ? <Found /> : <Redirect href="/you" /> }

function Details() {
  const { profile, change } = useApp(), [nick, setNick] = React.useState(profile.nick), [phone, setPhone] = React.useState(profile.phone), [email, setEmail] = React.useState(profile.email), [address, setAddress] = React.useState(profile.address), [reach, setReach] = React.useState(profile.reach), [wrong, setWrong] = React.useState<string | null>(null), ok = (set: (t: string) => void) => (t: string) => { set(t); setWrong(null) }
  const done = () => { if (!nick.trim() || !phone.trim()) return setWrong("Your name and phone cannot be empty."); if (!looksLikeEmail(email)) return setWrong("Enter your email, like you@example.com."); change({ nick: nick.trim(), phone: phone.trim(), email: email.trim(), address: address.trim(), reach }); toast.success("Saved"); back("/you") }
  return <Page title="Your details" narrow="read" from="/you" footer={<Press onPress={done}>Save</Press>}><Ask label="Name you like to be called" value={nick} onChange={ok(setNick)} autoComplete="given-name" /><Ask label="Phone" value={phone} onChange={ok(setPhone)} inputMode="tel" autoComplete="tel" /><Ask label="Email" value={email} onChange={ok(setEmail)} inputMode="email" autoComplete="email" autoCapitalize="none" /><Ask label="Address" value={address} onChange={ok(setAddress)} autoComplete="street-address" /><View className="gap-1.5"><Text className="font-medium">Best way to reach me</Text><Chips one label="Best way to reach me" options={REACH} on={(r) => r === reach} onPress={setReach} /></View><Text className="text-sm/5 text-muted-foreground">To change your legal name or date of birth, show the clinic an ID.</Text><Wrong>{wrong}</Wrong></Page>
}
const WHO = { person: [UserCircleIcon, "blue"], nurse: [UserCircleIcon, "violet"], pharmacy: [StoreIcon, "green"], you: [SmartphoneIcon, "teal"] } as const
function Opened() {
  const ask = useAsk("openings", source.openings), [one, setOne] = React.useState<Opening | null>(null), all = ask.data
  const report = async () => { const bad = await save(() => source.reportOpening(one!.id), "Reported. The privacy officer writes to you"); if (bad) return toast.error(bad); setOne(null) }
  return <><Page title="Who opened my record" narrow="read" from="/you" footer={all && <Press tone="plain" icon={DownloadIcon} onPress={() => savePaper({ title: "Who opened my record", lines: [CLINIC.name, ...all.map((o) => [`${o.who}, ${o.when}`, `${o.saw}. ${o.why}`] as const)] })}>Save this list</Press>}>
    <Answer ask={ask}>{(list) => <View className="overflow-hidden rounded-card border border-border bg-card"><View aria-hidden className="absolute top-8 bottom-8 left-8.5 w-0.5 bg-border" />{list.map((o) => <Pressable key={o.id} role="button" aria-label={`${o.who}, ${o.saw}, ${o.when}`} onPress={() => setOne(o)} className="min-h-15 flex-row items-center gap-3 px-3.5 py-2.75 active:opacity-70"><IconSpot icon={WHO[o.kind][0]} hue={WHO[o.kind][1]} size={42} /><View className="min-w-0 flex-1"><Text className="font-semibold">{o.who}</Text><Text className="text-sm/5 text-muted-foreground">{`${o.saw}, ${o.when}`}</Text></View><Icon icon={ChevronRightIcon} size={18} color="mutedForeground" /></Pressable>)}</View>}</Answer>
  </Page>{one && <Over open onClose={() => setOne(null)} title={one.who} footer={<><Press tone="bad" onPress={report}>Report this</Press><Press onPress={() => setOne(null)}>That is fine</Press></>}><Card><Pairs pairs={[["When", one.when], ["What they saw", one.saw], ["Why", one.why]]} /></Card></Over>}</>
}
const APPS = [{ id: "monitor", name: "Blood pressure monitor", detail: "Sends us your readings" }, { id: "family-app", name: "A family health app", detail: "Gets a copy of your record" }]
function Sharing() {
  const { profile, change } = useApp(), [adding, setAdding] = React.useState(false), left = APPS.filter((a) => !profile.shares.some((s) => s.id === a.id))
  return <><Page title="Sharing" narrow="read" from="/you"><Text className="text-muted-foreground">You decide who gets a copy. Turn one off and it stops today.</Text><List>{profile.shares.map((s) => <SwitchRow key={s.id} title={s.name} detail={s.detail} on={s.on} onChange={(on) => change({ shares: profile.shares.map((x) => (x.id === s.id ? { ...x, on } : x)) })} />)}</List><List><Row icon={PlusIcon} title="Connect another app" onPress={() => setAdding(true)} /></List></Page>
    <Over open={adding} onClose={() => setAdding(false)} title="Connect an app">{left.length ? <List>{left.map((a) => <Row key={a.id} icon={SmartphoneIcon} hue="teal" title={a.name} detail={a.detail} onPress={() => { change({ shares: [...profile.shares, { ...a, on: true }] }); setAdding(false); toast.success(`${a.name} is connected`) }} />)}</List> : <Note title="Nothing more to connect">Every app the clinic works with is already here.</Note>}<Text className="text-sm/5 text-muted-foreground">In your app the other side asks them to sign in here. They see what it asks for, and can say no to any part.</Text></Over></>
}
const WHAT = [["visits", "Visits and summaries"], ["results", "Test results"], ["medicines", "Medicines, allergies and vaccines"], ["messages", "Messages"]] as const
function Copy() {
  const { profile } = useApp(), me = profile.records.find((r) => r.me)!, [parts, setParts] = React.useState<string[]>(["visits", "results", "medicines"]), [as, setAs] = React.useState<"pdf" | "app">("pdf"), [made, setMade] = React.useState<{ paper: Paper } | { file: string } | null>(null), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), change = () => { setMade(null); setWrong(null) }
  const make = async () => {
    if (made) return "paper" in made ? savePaper(made.paper) : saveFile("my-record.json", made.file, "application/fhir+json"); if (!parts.length) return setWrong("Tick at least one part.")
    setBusy(true)
    try {
      if (as === "app") return setMade({ file: await source.copyForApps(parts) })
      const [visits, h, threads] = await Promise.all([source.visits(me.id), source.health(me.id), source.threads()]), has = (p: string) => parts.includes(p)
      setMade({ paper: { title: `The record of ${profile.name}`, lines: [CLINIC.name, ...(has("visits") ? ["Visits", ...visits.map((v) => [whenWords(v.day, v.time), `${v.kind}, ${v.with.name}. ${v.summary?.short ?? v.short ?? ""}`] as const)] : []), ...(has("results") ? ["Test results", ...h.results.map((r) => [`${r.name}, ${monthDay(r.day)}`, `${r.value} ${r.unit}. ${r.says}`] as const)] : []), ...(has("medicines") ? ["Medicines", ...h.medicines.map((m) => [m.name, m.how] as const), "Allergies", ...h.allergies.map((a) => [a.title, a.detail] as const), "Vaccines", ...h.vaccines.map((v) => [v.name, v.detail] as const)] : []), ...(has("messages") ? ["Messages", ...threads.flatMap((t) => t.messages.map((m) => [`${m.mine ? "You" : t.name}, ${m.at}`, m.text] as const))] : [])] } })
    } catch { setWrong(LOST) } finally { setBusy(false) }
  }
  return <Page title="Get a copy" narrow="read" from="/you" footer={<Press icon={DownloadIcon} disabled={busy} onPress={make}>{made ? "Save" : "Make my copy"}</Press>}><Text>This is your record. You can take all of it with you, for free.</Text><Section title="What"><View className="gap-3">{WHAT.map(([id, title]) => <TickCard key={id} title={title} on={parts.includes(id)} onChange={(on) => { setParts(on ? [...parts, id] : parts.filter((p) => p !== id)); change() }} />)}</View></Section><Section title="As"><RadioCards label="File type" options={[{ value: "pdf", label: "PDF", detail: "To read or print" }, { value: "app", label: "For another app", detail: "A standard health file (FHIR)" }]} value={as} onChange={(v) => { setAs(v); change() }} /></Section>{made && <Note tone="good" icon={CheckCircleIcon} title="Your copy is ready">Press Save to keep it.</Note>}<Wrong>{wrong}</Wrong></Page>
}
function Correct() {
  const [what, setWhat] = React.useState<string | null>(null), [text, setText] = React.useState(""), [sent, setSent] = React.useState(false), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false)
  const send = async () => { if (!what || !text.trim()) return setWrong("Pick what is wrong and say what it should be."); setBusy(true); const bad = await save(() => source.askCorrection(what, text.trim()), "Sent"); setBusy(false); if (bad) return setWrong(bad); setText(""); setWhat(null); setSent(true) }
  return <Page title="Ask for a correction" narrow="read" from="/you" footer={<Press icon={MailSendIcon} disabled={busy} onPress={send}>Send</Press>}><Text className="text-muted-foreground">If something in your record is wrong, tell us. A person answers within 60 days, usually much sooner.</Text><Section title="What is wrong?"><Chips one label="What is wrong" options={["A visit summary", "A condition", "A medicine", "My details"]} on={(x) => x === what} onPress={(x) => { setWhat(x); setWrong(null) }} /></Section><Ask long label="What should it say?" value={text} onChange={(t) => { setText(t); setWrong(null) }} placeholder="For example: I stopped smoking in 2019" /><Wrong>{wrong}</Wrong>{sent && <Note tone="good" icon={CheckCircleIcon} title="We got your request" onPress={() => toRoot("/messages")}>You can follow it in Messages.</Note>}</Page>
}
function NotificationsPage() {
  const { profile: { notices }, change } = useApp(), one = (key: keyof Notices, title: string, detail?: string) => <SwitchRow title={title} detail={detail} on={notices[key]} onChange={(on) => change({ notices: { ...notices, [key]: on } })} />
  return <Page title="Notifications" narrow="read" from="/you"><Section title="Tell me about"><List>{one("visits", "Visits", "The day before and one hour before")}{one("results", "New test results")}{one("messages", "Messages")}{one("bills", "Bills")}{one("medicines", "Medicines")}</List></Section><Section title="How"><List>{one("phone", "On this phone")}{one("email", "Email")}</List></Section><Text className="text-sm/5 text-muted-foreground">Notifications never show health details. They say “You have something new”.</Text></Page>
}
function Devices() {
  const { profile, change } = useApp(), passkey = async (on: boolean) => { if (on) { const bad = await save(() => source.addPasskey()); if (bad) return toast.error(bad) } change({ passkey: on }) }
  return <Page title="Signing in and devices" narrow="read" from="/you"><List><SwitchRow title="Passkey" detail="Face or finger on this phone" on={profile.passkey} onChange={passkey} /><SwitchRow title="Lock after 5 minutes" on={profile.locks} onChange={(locks) => change({ locks })} /></List><Section title="Signed in on"><List>{profile.devices.map((d) => <Row key={d.id} icon={d.kind === "phone" ? SmartphoneIcon : BrowserIcon} hue={d.here ? "blue" : "violet"} title={d.name} detail={d.detail} end={d.here ? <Tag tone="good">You</Tag> : <Text className="text-sm/5 font-medium text-destructive">Sign out</Text>} says={d.here ? "You" : "Sign out"} onPress={d.here ? undefined : () => { change({ devices: profile.devices.filter((x) => x.id !== d.id) }); toast.success(`${d.name} is signed out`) }} />)}</List></Section></Page>
}
function LookPage() { const { look, setLook } = useLook(); return <Page title="Look" narrow="read" from="/you"><RadioCards label="Look" options={LOOKS} value={look} onChange={setLook} /></Page> }
const LANGUAGES = ["English", "Español", "Français"].map((l) => ({ value: l, label: l }))
function LanguagePage() { const { profile, change } = useApp(); return <Page title="Language" narrow="read" from="/you"><RadioCards label="Language" options={LANGUAGES} value={profile.language} onChange={(language) => { change({ language }); toast.success(`${language} chosen`) }} /><List><SwitchRow title="I need an interpreter at visits" detail="Free, and the clinic arranges it" on={profile.interpreter} onChange={(interpreter) => change({ interpreter })} /></List></Page> }
const ANSWERS = [["When do I see my results?", "As soon as the lab sends them. Your doctor adds a note when they have looked."], ["Who can see my record?", "You, your care team, and people you choose. Look in Who opened my record."], ["Can I see my child’s record?", "Yes. Press your name on Home and pick your child."], ["Is this for emergencies?", `No. Call ${CLINIC.emergency}.`]]
function Help() {
  const { setLetter } = useApp(), [open, setOpen] = React.useState<number | null>(0), [over, setOver] = React.useState<"call" | "urgent" | null>(null), close = () => setOver(null)
  return <><Page title="Help" narrow="read" from="/you"><List>{ANSWERS.map(([q, a], i) => <Row key={q} title={q} open={open === i} onPress={() => setOpen(open === i ? null : i)} end={<View style={{ transform: [{ rotate: open === i ? "180deg" : "0deg" }] }}><Icon icon={ChevronDownIcon} color="mutedForeground" /></View>} says={open === i ? a : undefined}>{open === i && <Text className="text-muted-foreground">{a}</Text>}</Row>)}</List><List><Row icon={PhoneIcon} title="Call the clinic" detail={CLINIC.phone} onPress={() => setOver("call")} /><Row icon={MessageIcon} hue="violet" title="Write to the front desk" onPress={() => { setLetter({ to: "desk", text: "" }); go("/new-message") }} /><Row icon={AlertCircleIcon} hue="rose" title="Emergency" onPress={() => setOver("urgent")} /></List></Page><CallClinic open={over === "call"} onClose={close} /><Urgent open={over === "urgent"} onClose={close} /></>
}
const PAGES = { details: Details, family: Family, opened: Opened, sharing: Sharing, copy: Copy, correct: Correct, notifications: NotificationsPage, devices: Devices, look: LookPage, language: LanguagePage, help: Help }
