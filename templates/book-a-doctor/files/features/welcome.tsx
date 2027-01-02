import { Redirect } from "expo-router"
import * as React from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { ChoiceCards } from "@/components/opensal/patient/choice-cards"
import { IntroPage } from "@/components/opensal/patient/intro-page"
import { CloudyIcon, LocationIcon, NavigateIcon } from "@/components/opensal/shared/app-icons"
import { CLINIC as CLINIC_ART, WELCOME } from "@/components/opensal/shared/art/clinic"
import { HILLS, LAKE } from "@/components/opensal/shared/art/scenery"
import { CalendarIcon, ClockIcon, MoonIcon, SunIcon } from "@/components/opensal/shared/icons"
import { CreditCardIcon } from "@/components/opensal/shared/main-icons"
import { IconSpot } from "@/components/opensal/staff/parts"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import type { PersonILookAfter, Profile } from "@/data/source"
import { useApp } from "@/lib/app"
import { back, go, toRoot } from "@/lib/go"
import { townHere } from "@/lib/place"
import { askForReminders } from "@/lib/reminders"
import { useAsk } from "@/lib/use-ask"
import { Ask, Chips, drawn, Face, Faces, Over, Press, Section, Tag } from "./parts"

/** The companies to choose from. Yours come from your server. */
export const COMPANIES = ["Sample Health", "Example Care", "Demo Blue"], MYSELF = "I pay myself", SPEAKS = ["Spanish", "French", "Arabic", "Hindi"]
const CARE: { value: string; label: string; person: PersonILookAfter }[] = [{ value: "milo", label: "A child", person: { id: "milo", name: "Milo Sample", detail: "My child, 7 years old", face: "milo" } }, { value: "june", label: "A parent", person: { id: "june", name: "June Sample", detail: "My parent", face: "june" } }]
const PARTS: { value: Profile["parts"][number]; label: string; detail: string; icon: typeof SunIcon; hue: "amber" | "blue" | "violet" }[] = [{ value: "morning", label: "Morning", detail: "8 to 12", icon: SunIcon, hue: "amber" }, { value: "afternoon", label: "Afternoon", detail: "12 to 5", icon: CloudyIcon, hue: "blue" }, { value: "evening", label: "Evening", detail: "5 to 7", icon: MoonIcon, hue: "violet" }]
const Hint = ({ art, title, detail, end }: { art: React.ReactNode; title: string; detail: string; end?: string }) => <>{art}<View className="min-w-0 flex-1"><Text className="font-semibold">{title}</Text><Text className="text-sm/5 text-muted-foreground">{detail}</Text></View>{end && <Text className="text-sm/5 text-muted-foreground">{end}</Text>}</>

/** The first pages: who they look after, where they are, who pays, when they can go and reminders. Every one can be skipped. */
export function Welcome({ step }: { step: number }) {
  const { profile, change, start, setSearch, after } = useApp(), { top, bottom } = useSafeAreaInsets(), [wrong, setWrong] = React.useState<string | null>(null), [asking, setAsking] = React.useState(false), [looking, setLooking] = React.useState(false)
  const near = useAsk(`near ${profile.miles}`, () => source.find({ miles: profile.miles })), takes = useAsk(`takes ${profile.paysAlone ? "" : profile.insurer}`, () => source.find(profile.paysAlone ? {} : { insurance: profile.insurer })), now = useAsk("free today", () => source.find({ when: "today" }))
  const count = (n: number | undefined) => (n === undefined ? "Doctors" : `${n} ${n === 1 ? "doctor" : "doctors"}`), first = profile.name.trim().split(" ")[0]
  const next = () => go(`/welcome/${step + 1}`), leave = () => { start(); toRoot("/") }, edges = { top, bottom, onBack: () => back("/welcome/1"), onSkip: leave }

  if (step === 1) return <IntroPage top={top} bottom={bottom} picture={WELCOME} title="See a doctor soon" next="Get started" onNext={next} skip="I already have an account" onSkip={() => { after.current = "/"; go("/sign-in") }}>Find one near you, pick a time, and you are booked in about a minute. For you, or for someone you look after.</IntroPage>
  if (step === 2) return (
    <IntroPage {...edges} key={2} picture={HILLS} step={{ at: 1, of: 5 }} title="Who do you look after?" next="Continue" onNext={next} note={<Hint art={<Face who={{ name: "Milo", face: "milo" }} />} title="Milo’s check-up" detail="You can book for everyone here" />}
      ask={<ChoiceCards multiple label="Who do you look after?" value={profile.people.map((p) => (p.me ? "me" : p.id))} onValueChange={(v) => { if (!v.includes("me")) toast.info("You can always book for yourself"); change({ people: [profile.people[0], ...CARE.filter((c) => v.includes(c.value)).map((c) => c.person)] }) }} choices={[{ value: "me", label: "Me", hue: "amber", picture: drawn(profile.people[0], 65) }, ...CARE.map((c) => ({ value: c.value, label: c.label, hue: c.value === "milo" ? "teal" as const : "rose" as const, picture: drawn(c.person, 65) }))]} />}>Pick everyone you book for.</IntroPage>
  )
  if (step === 3) return <>
    <IntroPage {...edges} key={3} picture={CLINIC_ART} step={{ at: 2, of: 5 }} title="Where are you?" next="Continue" error={wrong} onNext={() => (profile.area.trim() ? next() : setWrong("Tell us a town or a ZIP code."))} note={<Hint art={<IconSpot icon={LocationIcon} hue="rose" size={42} />} title={`${count(near.data?.length)} near ${profile.area.trim() || "you"}`} detail={`Within ${profile.miles} ${profile.miles === 1 ? "mile" : "miles"}`} />}
      ask={<><Ask label="Town or ZIP code" value={profile.area} onChange={(area) => { change({ area }); setWrong(null) }} placeholder="Sampletown" autoComplete="postal-address-locality" /><Press tone="plain" icon={NavigateIcon} onPress={() => setAsking(true)}>Use where I am now</Press><Section title="How far would you go?"><Segmented answer size="lg" aria-label="How far" options={[{ value: "1", label: "1 mile" }, { value: "5", label: "5 miles" }, { value: "20", label: "20 miles" }]} value={String(profile.miles)} onValueChange={(m) => change({ miles: Number(m) })} /></Section></>}>So we show doctors you can get to.</IntroPage>
    <Over open={asking} onClose={() => setAsking(false)} title="Use where you are?" footer={<><Press tone="plain" onPress={() => setAsking(false)}>Not now</Press><Press disabled={looking} onPress={async () => { setLooking(true); const town = await townHere(); setLooking(false); setAsking(false); if (town) { change({ area: town }); toast.success(`Found you in ${town}`) } else setWrong("We could not tell where you are. Type your town or ZIP code.") }}>{looking ? "Looking" : "Allow once"}</Press></>}>
      <View className="items-center gap-3"><IconSpot icon={NavigateIcon} size={56} /><Text className="text-center">We look once, to find doctors near you. We do not follow you and do not keep it.</Text></View>
    </Over>
  </>
  if (step === 4) return (
    <IntroPage {...edges} key={4} picture={HILLS} step={{ at: 3, of: 5 }} title="Who pays for your visits?" next="Continue" onNext={next} note={<Hint art={<IconSpot icon={CreditCardIcon} hue="amber" size={42} />} title={profile.paysAlone ? `${count(takes.data?.length)} to choose from` : `${count(takes.data?.length)} take ${profile.insurer}`} detail="You see what you pay before you book" />}
      ask={<><Chips one label="Insurance" options={[...COMPANIES, MYSELF]} on={(v) => (v === MYSELF ? profile.paysAlone : !profile.paysAlone && v === profile.insurer)} onPress={(v) => change(v === MYSELF ? { paysAlone: true } : { paysAlone: false, insurer: v })} /><Section title="Your doctor should speak"><Chips one label="Language" options={["English", ...SPEAKS]} on={(v) => (v === "English" ? !profile.doctorSpeaks : v === profile.doctorSpeaks)} onPress={(v) => change({ doctorSpeaks: v === "English" ? "" : v })} /></Section></>} />
  )
  if (step === 5) return <IntroPage {...edges} key={5} picture={LAKE} step={{ at: 4, of: 5 }} title="When can you usually go?" next="Continue" onNext={next} ask={<ChoiceCards multiple label="When can you usually go?" choices={PARTS} value={profile.parts} onValueChange={(v) => change({ parts: v as Profile["parts"] })} />}>Pick as many as you like. These times come first.</IntroPage>
  if (step === 6) return <IntroPage {...edges} key={6} picture={LAKE} step={{ at: 5, of: 5 }} title="Never miss a visit" next="Turn on reminders" skip="Not now" onSkip={next} note={<Hint art={<IconSpot icon={CalendarIcon} size={42} />} title="Tomorrow at 9:40 AM" detail="You have an appointment" end="now" />} onNext={async () => { const on = await askForReminders(); change({ notices: { ...profile.notices, dayBefore: true, phone: on } }); toast.info(on ? "Reminders are on" : "We remind you by email. Your phone said no to notifications"); next() }}>We remind you the day before, and tell you when an earlier time opens. A reminder never says which doctor or why.</IntroPage>
  if (step === 7) return (
    <IntroPage {...edges} key={7} picture={WELCOME} title={first ? `You are ready, ${first}` : "You are ready"} next="Find my doctor" skip="Just look around" onNext={() => { setSearch({ ...(!profile.paysAlone && { insurance: profile.insurer }), ...(profile.doctorSpeaks && { language: profile.doctorSpeaks }) }); start(); toRoot("/find") }}
      lead={<View className="flex-row items-center gap-2"><Faces people={now.data?.slice(0, 4) ?? []} size={36} />{!!now.data?.length && <Tag tone="good" icon={ClockIcon}>{`${now.data.length} free today`}</Tag>}</View>}>{`We found doctors near ${profile.area}${profile.paysAlone ? "" : ` who take ${profile.insurer}`}. You can change any of this in Account.`}</IntroPage>
  )
  return <Redirect href="/welcome/1" />
}
