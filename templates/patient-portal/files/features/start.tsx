import { Redirect } from "expo-router"
import * as React from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { CarePath } from "@/components/opensal/patient/care-path"
import { ChoiceCards } from "@/components/opensal/patient/choice-cards"
import { IntroPage } from "@/components/opensal/patient/intro-page"
import { HeartPulseIcon } from "@/components/opensal/shared/app-icons"
import { HILLS, LAKE, WOOD } from "@/components/opensal/shared/art/scenery"
import { EyeIcon, LockIcon, MailIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { IconSpot } from "@/components/opensal/staff/parts"
import { DateOfBirth } from "@/components/opensal/ui/date-picker"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import { Refused, type FaceName } from "@/data/source"
import { useApp } from "@/lib/app"
import { longWeekday } from "@/lib/days"
import { back, go, toRoot } from "@/lib/go"
import { askForReminders } from "@/lib/reminders"
import { useAsk } from "@/lib/use-ask"
import { Brand } from "./brand"
import { usePath } from "./home"
import { Ask, Card, Chips, drawn, Face, List, looksLikeEmail, LOST, Section, SwitchRow } from "./parts"
import { InviteSheet } from "./family"
import { CannotSignIn } from "./sign-in"

const Hint = ({ art, title, detail, end }: { art: React.ReactNode; title: string; detail: string; end?: string }) => <>{art}<View className="min-w-0 flex-1"><Text className="font-semibold">{title}</Text><Text className="text-sm/5 text-muted-foreground">{detail}</Text></View>{end && <Text className="text-sm/5 text-muted-foreground">{end}</Text>}</>
const SLIDES = [
  { picture: LAKE, title: "Results in plain words", words: "You see each result as soon as the lab sends it, with a note from your doctor.", note: <Hint art={<IconSpot icon={TestTubeIcon} hue="amber" size={42} />} title="Cholesterol: a little high" detail="“Not urgent. Let us talk on Wednesday.”" /> },
  { picture: WOOD, title: "Your care team, one message away", words: "Ask a question, get a refill or book a visit without waiting on the phone.", note: <Hint art={<Face who={{ name: "Dr. Ada Test", face: "ada" }} size={42} />} title="Dr. Ada Test" detail="Walk a little every day. You are doing well." /> },
  { picture: HILLS, title: "Your record belongs to you", words: "See who opened it, decide who can read it, and take a copy whenever you want.", note: <Hint art={<IconSpot icon={EyeIcon} hue="teal" size={42} />} title="Opened by Nurse June Demo" detail="Jan 5, for your care call" /> },
]
// After signing out it opens on the last one, where both ways in are.
let seen = false
/** What the app is for, in three pages. */
export function Intro() {
  const { top, bottom } = useSafeAreaInsets(), [at, setAt] = React.useState(seen ? 3 : 1), s = SLIDES[at - 1], last = at === 3
  React.useEffect(() => { if (last) seen = true }, [last])
  return <IntroPage key={at} top={top} bottom={bottom} picture={s.picture} brand={<Brand words />} note={s.note} dots={{ at, of: 3, onGo: setAt }} title={s.title} next={last ? "Set up my account" : "Next"} onNext={() => (last ? go("/start/code") : setAt(at + 1))} skip={last ? "I already have an account" : "Skip"} onSkip={() => go("/sign-in")}>{s.words}</IntroPage>
}

// What they typed and who the clinic found, until they are signed in. Only in memory.
let found: { name: string; about: string; face?: FaceName } | null = null
/** Opening an account with the code from the clinic, in six steps. */
export function Start({ step }: { step: string }) { const Step = STEPS[step as keyof typeof STEPS], { signedIn } = useApp(); return !Step || (!signedIn && step !== "code" && !(step === "you-are" && found)) ? <Redirect href="/start/code" /> : <Step /> }
const useEdges = () => { const { top, bottom } = useSafeAreaInsets(); return { top, bottom } }

function ClinicCode() {
  const edges = useEdges(), [code, setCode] = React.useState(""), [birth, setBirth] = React.useState<string | null>(null), [wrong, setWrong] = React.useState<string | null>(null), [help, setHelp] = React.useState(false)
  const next = async () => { if (!code.trim() || !birth) return setWrong("Fill in the code and your date of birth."); try { found = await source.findMe(code.trim(), birth); go("/start/you-are") } catch (e) { setWrong(e instanceof Refused ? "We did not find that code with that date of birth. Check both." : LOST) } }
  return <><IntroPage {...edges} picture={HILLS} step={{ at: 1, of: 6 }} title="Your code from the clinic" next="Continue" onNext={next} onBack={() => back("/intro")} skip="I do not have a code" onSkip={() => setHelp(true)} error={wrong} note={<Hint art={<IconSpot icon={MailIcon} hue="violet" size={42} />} title="RIVER-4821" detail="Look for a code like this in your letter" />}
    ask={<><Ask label="Code" value={code} onChange={(t) => { setCode(t); setWrong(null) }} placeholder="RIVER-1234" autoCapitalize="characters" autoCorrect={false} autoComplete="off" /><DateOfBirth label="Your date of birth" labelClassName="font-medium" description="So we open the right record." value={birth} onValueChange={(d) => { setBirth(d); setWrong(null) }} /></>}>It is in the letter or email the clinic gave you.</IntroPage><CannotSignIn open={help} onClose={() => setHelp(false)} /></>
}
function YouAre() {
  const edges = useEdges(), { enter } = useApp(), [email, setEmail] = React.useState(""), [wrong, setWrong] = React.useState<string | null>(null), [help, setHelp] = React.useState(false)
  const yes = async () => { if (!looksLikeEmail(email)) return setWrong("Enter your email, like you@example.com."); try { enter(await source.join(email.trim())); go("/start/passkey") } catch { setWrong(LOST) } }
  return <><IntroPage {...edges} picture={HILLS} step={{ at: 2, of: 6 }} title="Is this you?" next="Yes, this is me" onNext={yes} skip="No, this is not me" onSkip={() => { found = null; setHelp(true) }} onBack={() => back("/start/code")} error={wrong} note={found && <><Face who={found} size={52} /><View className="min-w-0 flex-1 py-1.5"><Text className="text-xl/6.5 font-semibold">{found.name}</Text><Text className="text-muted-foreground">{found.about}</Text></View></>}
    ask={<Ask label="Email to sign in with" value={email} onChange={(t) => { setEmail(t); setWrong(null) }} placeholder="you@example.com" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect={false} />}>We only show a little until you are signed in.</IntroPage><CannotSignIn open={help} onClose={() => { setHelp(false); toRoot("/sign-in") }} /></>
}
function NewPasskey() {
  const edges = useEdges(), { change } = useApp(), [wrong, setWrong] = React.useState<string | null>(null), next = () => go("/start/name")
  return <IntroPage {...edges} picture={LAKE} step={{ at: 3, of: 6 }} title="Sign in with your face" next="Turn on passkey" onNext={async () => { try { await source.addPasskey(); change({ passkey: true }); toast.success("Passkey is on"); next() } catch { setWrong("The passkey was not made. You can do it later in You.") } }} skip="Not now" onSkip={next} error={wrong} note={<Hint art={<IconSpot icon={LockIcon} size={42} />} title="Only you can open it" detail="Your face or finger stays on your phone" />}>A passkey is faster than a password, and nobody can steal it from us.</IntroPage>
}
export const REACH = ["Message here", "Phone call", "Letter"]
function YourName() {
  const edges = useEdges(), { profile, change } = useApp(), next = () => go("/start/family")
  return <IntroPage {...edges} picture={WOOD} step={{ at: 4, of: 6 }} title="What should we call you?" next="Continue" onNext={next} onSkip={next} onBack={() => back("/start/passkey")} note={<Hint art={<Face who={{ name: "Dr. Ada Test", face: "ada" }} size={42} />} title={`“Good morning, ${profile.nick.trim() || profile.name.split(" ")[0]}”`} detail="How your care team will greet you" />}
    ask={<><Ask label="Name" value={profile.nick} onChange={(nick) => change({ nick })} autoComplete="given-name" /><Section title="Best way to reach you"><Chips one label="Best way to reach you" options={REACH} on={(r) => r === profile.reach} onPress={(reach) => change({ reach })} /></Section><Section title="Do you need help at visits?"><List><SwitchRow title="An interpreter" detail="Free" on={profile.interpreter} onChange={(interpreter) => change({ interpreter })} /></List></Section></>} />
}
function YourFamily() {
  const edges = useEdges(), { profile, change } = useApp(), [inviting, setInviting] = React.useState(false), next = () => go("/start/news"), milo = { id: "milo", name: "Milo Sample", detail: "Your child, 7 years old", face: "milo" as const }, june = { id: "june", name: "June Sample", detail: "Asked you to help", face: "june" as const }
  const has = (id: string) => profile.records.some((r) => r.id === id)
  return <><IntroPage {...edges} picture={HILLS} step={{ at: 5, of: 6 }} title="Who else do you look after?" next="Continue" onNext={next} onSkip={next} onBack={() => back("/start/name")}
    ask={<ChoiceCards multiple label="Who else do you look after?" value={profile.records.filter((r) => !r.me).map((r) => r.id)} onValueChange={(v) => { const records = [...profile.records.filter((r) => r.me), ...(v.includes("milo") ? [milo] : [])]; if (v.includes("june") && !has("june")) toast.info("We ask June first. Her record opens when she says yes"); change({ records }) }} choices={[{ value: "milo", label: "Milo", hue: "teal", picture: drawn(milo, 65) }, { value: "june", label: "June", hue: "rose", picture: drawn(june, 65) }]} add={{ label: "Someone else", onPress: () => setInviting(true) }} />}>You are Milo’s parent, so his record is here too. You can add someone who asks you to help.</IntroPage><InviteSheet open={inviting} onClose={() => setInviting(false)} /></>
}
function News() {
  const edges = useEdges(), { profile, change } = useApp(), next = () => go("/start/ready")
  return <IntroPage {...edges} picture={LAKE} step={{ at: 6, of: 6 }} title="Hear about it first" next="Turn on notifications" skip="Not now" onSkip={next} onBack={() => back("/start/family")} note={<Hint art={<View className="size-10.5 items-center justify-center rounded-[14px] bg-primary"><Icon icon={HeartPulseIcon} size={22} color="primaryForeground" /></View>} title={CLINIC.name} detail="You have something new" end="now" />}
    onNext={async () => { const on = await askForReminders(); change({ notices: { ...profile.notices, phone: on } }); toast.info(on ? "Notifications are on" : "We write to you by email. Your phone said no to notifications"); next() }}>Results, messages and visits. A notification never says what it is about.</IntroPage>
}
function Ready() {
  const edges = useEdges(), { profile, person } = useApp(), visits = useAsk(`visits ${person.id}`, () => source.visits(person.id)), path = usePath(visits.data), me = profile.records.find((r) => r.me) ?? person
  return <IntroPage {...edges} picture={WOOD} title={`Here is your path, ${profile.nick}`} next="Show me my health" onNext={() => { toRoot("/"); toast.success("You are signed in") }} onBack={() => back("/start/news")} art={<View aria-hidden className="absolute inset-x-0 bottom-21 items-center"><View className="left-3.5 rounded-full border-4 border-card"><Face who={me} size={68} /></View></View>}
    ask={path && <Card className="px-3"><CarePath steps={path.steps} /></Card>}>{path ? `Your next visit is on ${longWeekday(path.visit.day)}. We show you one step at a time.` : "We show you one step at a time."}</IntroPage>
}
const STEPS = { code: ClinicCode, "you-are": YouAre, passkey: NewPasskey, name: YourName, family: YourFamily, news: News, ready: Ready }
