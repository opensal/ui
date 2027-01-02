import { Redirect } from "expo-router"
import * as React from "react"
import { Pressable, View } from "react-native"

import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { InsuranceCard } from "@/components/opensal/patient/insurance-card"
import { CLINIC as CLINIC_ART, CLINIC_WIDE } from "@/components/opensal/shared/art/clinic"
import { ArrowRightIcon, BellIcon, ChevronDownIcon, ChevronRightIcon, DownloadIcon, EditIcon, EyeIcon, InfoIcon, LockIcon, MessageIcon, MoonIcon, PhoneIcon, SearchIcon, TrashIcon, UsersIcon } from "@/components/opensal/shared/icons"
import { CreditCardIcon, LanguageIcon, UserAddIcon } from "@/components/opensal/shared/main-icons"
import { DateOfBirth } from "@/components/opensal/ui/date-picker"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import type { Notices, PersonILookAfter } from "@/data/source"
import { useApp } from "@/lib/app"
import { back, go, toRoot } from "@/lib/go"
import { LOOKS, useLook } from "@/lib/look"
import { savePaper } from "@/lib/paper"
import { whenWords } from "@/lib/days"
import { InsuranceSheet } from "./insurance-sheet"
import { Ask, Face, List, looksLikeEmail, LOST, Over, Page, Press, RadioCards, Row, Section, SwitchRow, TickCard, useSize, Wrong } from "./parts"
import { AddPerson, OnePerson } from "./people-sheets"
import { CallClinic } from "./sheets"
import { AskToSignIn } from "./sign-in"

const LANGUAGES = [{ value: "English", label: "English" }, { value: "Español", label: "Español" }, { value: "Français", label: "Français" }]
export function Account() {
  const { signedIn, profile, signOut } = useApp(), { look } = useLook(), [leaving, setLeaving] = React.useState(false), me = profile.people.find((p) => p.me) ?? { name: profile.name }
  if (!signedIn) return <Page root title="Account"><AskToSignIn what="your account" to="/account" /></Page>
  return <><Page root title="Account" narrow="read">
    <Pressable role="button" aria-label={`${profile.name}, your details`} onPress={() => go("/account/details")} className="min-h-15 flex-row items-center gap-3 rounded-inset border border-border bg-card px-3.5 py-3 active:bg-muted"><Face who={me} size={52} /><View className="min-w-0 flex-1"><Text className="font-semibold">{profile.name}</Text><Text className="text-sm/5 text-muted-foreground">{profile.email}</Text></View><Icon icon={ChevronRightIcon} color="mutedForeground" /></Pressable>
    <List><Row icon={UsersIcon} hue="violet" title="People you book for" detail={`${profile.people.length} ${profile.people.length === 1 ? "person" : "people"}`} onPress={() => go("/account/people")} /><Row icon={CreditCardIcon} hue="amber" title="Insurance" detail={profile.insurer} onPress={() => go("/account/insurance")} /><Row icon={BellIcon} hue="rose" title="Notifications" onPress={() => go("/account/notifications")} /></List>
    <List><Row icon={MoonIcon} title="Look" detail={LOOKS.find((l) => l.value === look)!.label} onPress={() => go("/account/look")} /><Row icon={LanguageIcon} hue="teal" title="Language" detail={profile.language} onPress={() => go("/account/language")} /><Row icon={LockIcon} hue="green" title="Your data" onPress={() => go("/account/data")} /><Row icon={InfoIcon} title="Help" onPress={() => go("/account/help")} /></List>
    <Press tone="plain" icon={ArrowRightIcon} onPress={() => setLeaving(true)}>Sign out</Press>
  </Page><Over open={leaving} onClose={() => setLeaving(false)} title="Sign out?" footer={<><Press tone="plain" onPress={() => setLeaving(false)}>Stay</Press><Press onPress={async () => { setLeaving(false); await signOut(); toRoot("/"); toast.success("You are signed out") }}>Sign out</Press></>}><Text className="text-muted-foreground">Your visits stay booked.</Text></Over></>
}

/** The pages behind Account. */
export function AccountPage({ page }: { page: string }) {
  const { signedIn } = useApp(), Found = PAGES[page as keyof typeof PAGES]
  if (!Found) return <Redirect href="/account" />
  return signedIn || page === "look" || page === "help" || page === "language" ? <Found /> : <Page title="Account" from="/account"><AskToSignIn what="your account" to={`/account/${page}`} /></Page>
}
function Details() {
  const { profile, change } = useApp(), [name, setName] = React.useState(profile.name), [birth, setBirth] = React.useState<string | null>(profile.birthDate), [phone, setPhone] = React.useState(profile.phone), [email, setEmail] = React.useState(profile.email), [wrong, setWrong] = React.useState<string | null>(null)
  const save = () => { if (!name.trim() || !looksLikeEmail(email)) return setWrong("Your name and email cannot be empty."); change({ name: name.trim(), birthDate: birth ?? profile.birthDate, phone: phone.trim(), email: email.trim(), people: profile.people.map((p) => (p.me ? { ...p, name: name.trim() } : p)) }); toast.success("Saved"); back("/account") }
  return <Page title="Your details" narrow="read" from="/account" footer={<Press onPress={save}>Save</Press>}><Ask label="Full name" value={name} onChange={(t) => { setName(t); setWrong(null) }} autoComplete="name" /><DateOfBirth labelClassName="font-medium" value={birth} onValueChange={setBirth} /><Ask label="Phone" value={phone} onChange={setPhone} inputMode="tel" autoComplete="tel" /><Ask label="Email" value={email} onChange={(t) => { setEmail(t); setWrong(null) }} inputMode="email" autoComplete="email" autoCapitalize="none" /><Wrong>{wrong}</Wrong></Page>
}
function People() {
  const { profile, setDraft } = useApp(), [one, setOne] = React.useState<PersonILookAfter | null>(null), [adding, setAdding] = React.useState(false)
  return <><Page title="People you book for" narrow="read" from="/account" footer={<Press icon={UserAddIcon} onPress={() => setAdding(true)}>Add someone</Press>}><List>{profile.people.map((p) => <Row key={p.id} who={p} title={p.me ? `Me, ${p.name}` : p.name} detail={p.detail} onPress={() => setOne(p)} />)}</List><Text className="text-sm/5 text-muted-foreground">You can book for a child, or for an adult who asked you to.</Text></Page><OnePerson person={one} onClose={() => setOne(null)} onBook={(who) => { setDraft({ who }); toRoot("/find") }} /><AddPerson open={adding} onClose={() => setAdding(false)} /></>
}
function Insurance() {
  const { profile, setSearch } = useApp(), [edit, setEdit] = React.useState(false)
  return <><Page title="Insurance" narrow="read" from="/account"><InsuranceCard look="soft" company={profile.insurer} name={profile.name} member={profile.member} /><List><Row icon={EditIcon} title="Change insurance" onPress={() => setEdit(true)} /><Row icon={SearchIcon} hue="green" title="Doctors who take it" onPress={() => { setSearch({ insurance: profile.insurer }); toRoot("/find") }} /></List></Page>{edit && <InsuranceSheet open onClose={() => setEdit(false)} />}</>
}
function NotificationsPage() {
  const { profile: { notices }, change } = useApp(), one = (key: keyof Notices, title: string) => <SwitchRow title={title} on={notices[key]} onChange={(on) => change({ notices: { ...notices, [key]: on } })} />
  return <Page title="Notifications" narrow="read" from="/account"><Section title="About your visits"><List>{one("dayBefore", "The day before")}{one("hourBefore", "One hour before")}{one("earlier", "When an earlier time opens")}{one("clinicWrote", "When the clinic writes to you")}</List></Section><Section title="How"><List>{one("phone", "On this phone")}{one("email", "Email")}</List></Section><Text className="text-sm/5 text-muted-foreground">Messages never say why you are going, so nobody can read it over your shoulder.</Text></Page>
}
function LookPage() { const { look, setLook } = useLook(); return <Page title="Look" narrow="read" from="/account"><RadioCards label="Look" options={LOOKS} value={look} onChange={setLook} /></Page> }
function LanguagePage() {
  const { profile, change } = useApp()
  return <Page title="Language" narrow="read" from="/account"><RadioCards label="Language" options={LANGUAGES} value={profile.language} onChange={(language) => { change({ language }); toast.success(`${language} chosen`) }} /><List><SwitchRow title="I need an interpreter at visits" detail="Free, and the clinic arranges it" on={profile.interpreter} onChange={(interpreter) => change({ interpreter })} /></List></Page>
}
function Data() {
  const { profile, remove } = useApp(), [over, setOver] = React.useState<"sees" | "remove" | null>(null), [sure, setSure] = React.useState(false), [wrong, setWrong] = React.useState<string | null>(null), close = () => { setOver(null); setSure(false); setWrong(null) }, me = profile.people.find((p) => p.me)
  const copy = async () => { try { const visits = await source.visits(); await savePaper({ title: "What we hold about you", lines: [["Name", profile.name], ["Date of birth", profile.birthDate], ["Phone", profile.phone], ["Email", profile.email], ["Insurance", `${profile.insurer}, member ${profile.member}`], ["People you book for", profile.people.map((p) => p.name).join(", ")], ...visits.map((v) => [whenWords(v.day, v.time), `${v.kind}, ${v.doctor.name}, for ${v.who}`] as const)] }) } catch { toast.error(LOST) } }
  const gone = async () => { if (!sure) return setWrong("Tick the box first."); try { await remove(); close(); toRoot("/goodbye") } catch { setWrong(LOST) } }
  return <><Page title="Your data" narrow="read" from="/account"><Text>We keep your name, contact details, visits and what you tell us before a visit. Only you and your care team can see them. We never sell them.</Text><List><Row icon={DownloadIcon} hue="green" title="Get a copy" detail="Everything we hold, as a file" onPress={copy} /><Row icon={EyeIcon} hue="violet" title="Who can see my visits" onPress={() => setOver("sees")} /><Row icon={TrashIcon} hue="rose" title="Delete my account" onPress={() => setOver("remove")} /></List></Page>
    <Over open={over === "sees"} onClose={close} title="Who can see my visits"><List><Row who={me ?? { name: profile.name }} title="You" /><Row icon={UsersIcon} title="Your care team" detail="At the clinics you visit" /></List><Text className="text-muted-foreground">Nobody else. If you book for a child, you see their visits too.</Text></Over>
    <Over open={over === "remove"} onClose={close} title="Delete your account?" footer={<><Press tone="plain" onPress={close}>Keep account</Press><Press tone="bad" onPress={gone}>Delete</Press></>}><Text>Your saved doctors, people and insurance are deleted now. Visits coming up are cancelled. This cannot be undone.</Text><TickCard title="I understand" on={sure} onChange={(on) => { setSure(on); setWrong(null) }} /><Wrong>{wrong}</Wrong></Over></>
}
const ANSWERS = [["How do I change a visit?", "Open My visits, pick the visit, then press Change time."], ["Can I bring someone?", "Yes. You can also have someone join a video visit."], ["What if I am late?", "Call the clinic. After 15 minutes they may ask you to book again."], ["Is video as good as a visit?", "For many things, yes. Your doctor tells you if they need to see you in person."]]
function Help() {
  const [open, setOpen] = React.useState<number | null>(0), [calling, setCalling] = React.useState(false)
  return <><Page title="Help" narrow="read" from="/account"><List>{ANSWERS.map(([q, a], i) => <Row key={q} title={q} open={open === i} onPress={() => setOpen(open === i ? null : i)} end={<View style={{ transform: [{ rotate: open === i ? "180deg" : "0deg" }] }}><Icon icon={ChevronDownIcon} color="mutedForeground" /></View>} says={open === i ? a : undefined}>{open === i && <Text className="text-muted-foreground">{a}</Text>}</Row>)}</List><List><Row icon={PhoneIcon} title="Call the clinic" detail={CLINIC.phone} onPress={() => setCalling(true)} /><Row icon={MessageIcon} hue="violet" title="Write to the clinic" onPress={() => go("/ask")} /></List></Page><CallClinic open={calling} onClose={() => setCalling(false)} /></>
}
const PAGES = { details: Details, people: People, insurance: Insurance, notifications: NotificationsPage, look: LookPage, language: LanguagePage, data: Data, help: Help }

/** After they deleted their account. */
export function Goodbye() {
  const { start } = useApp(), { tablet } = useSize(), again = () => { start(false); toRoot("/") }
  return <Page title="Account deleted" narrow="read" onBack={again} footer={<Press onPress={again}>Back to start</Press>}><DoneBanner picture={CLINIC_ART} wide={CLINIC_WIDE} sceneClassName={tablet ? "rounded-panel" : "-mx-4"} title="Your account is deleted">Your visits with the clinic are kept in your medical record, as the law asks.</DoneBanner></Page>
}
