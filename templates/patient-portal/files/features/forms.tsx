import { Redirect } from "expo-router"
import * as React from "react"
import { View } from "react-native"

import { SignBox } from "@/components/opensal/patient/sign-box"
import { HeartPulseIcon, SmileIcon } from "@/components/opensal/shared/app-icons"
import { MoonIcon, SunIcon } from "@/components/opensal/shared/icons"
import { CheckSquareIcon, MailSendIcon, SignatureIcon } from "@/components/opensal/shared/main-icons"
import { NOT_SIGNED, signingProblem } from "@/components/opensal/shared/patient"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import { useApp } from "@/lib/app"
import { monthDay } from "@/lib/days"
import { go, toRoot } from "@/lib/go"
import { call } from "@/lib/phone"
import { askAgain, useAsk } from "@/lib/use-ask"
import { usePath } from "./home"
import { Answer, Card, Change, Chips, List, LOST, Note, Page, Press, Row, Section, Steps, Tag, Wrong } from "./parts"
import { FullText } from "./sheets"

export function Forms() {
  const { profile } = useApp(), me = profile.records.find((r) => r.me)!, ask = useAsk("forms", source.forms), visits = useAsk(`visits ${me.id}`, () => source.visits(me.id)), path = usePath(visits.data), done = () => toast.info("Done. Nothing more to do")
  const line = (title: string, detail: string, icon: typeof SmileIcon, hue: "violet" | "teal" | "amber", is: boolean, to: string) => <Row key={title} icon={icon} hue={hue} title={title} detail={detail} end={<Tag tone={is ? "good" : "wait"}>{is ? "Done" : "To do"}</Tag>} says={is ? "Done" : "To do"} onPress={() => (is ? done() : go(to))} />
  return <Page root title="Forms" narrow="read"><Answer ask={ask}>{(f) => <List>{line("Sleep and mood", "3 questions", SmileIcon, "violet", f.mood, "/form/mood")}{line("Share with my pharmacy", "Read and sign", SignatureIcon, "teal", f.pharmacy, "/form/pharmacy")}{path && line(`Check in for ${monthDay(path.visit.day)}`, "5 short steps", CheckSquareIcon, "amber", !!path.visit.checkedIn, "/check-in/1")}</List>}</Answer></Page>
}
export function FormPage({ page }: { page: string }) { const Found = PAGES[page as keyof typeof PAGES]; return Found ? <Found /> : <Redirect href="/forms" /> }

function MoodQuestions() {
  const { mood, setMood } = useApp(), [wrong, setWrong] = React.useState<string | null>(null), set = (key: keyof typeof mood) => (v: string) => { setMood({ ...mood, [key]: v }); setWrong(null) }, low = mood.low === "Most days" || mood.low === "Every day"
  return (
    <Page title="Sleep and mood" narrow="read" from="/forms" footer={<><Press tone="plain" onPress={() => { toRoot("/forms"); toast.success("Saved for later") }}>Save for later</Press><Press onPress={() => (mood.sleep && mood.low && mood.joy ? go("/form/mood-check") : setWrong("Answer all 3 questions."))}>Continue</Press></>}>
      <Steps at={1} of={2} /><Text className="text-muted-foreground">For the last 2 weeks. There are no wrong answers.</Text>
      <Section title="How did you sleep?"><Chips one label="Sleep" options={["Well", "Okay", "Badly"]} on={(v) => v === mood.sleep} onPress={set("sleep")} /></Section><Section title="How often did you feel low?"><Chips one label="Feeling low" options={["Not at all", "Some days", "Most days", "Every day"]} on={(v) => v === mood.low} onPress={set("low")} /></Section>
      {low && <Note icon={HeartPulseIcon} title="Thank you for telling us" onPress={() => call(CLINIC.crisis)}>{`Your doctor will talk about it with you. If you feel unsafe, call or text ${CLINIC.crisis}, any time.`}</Note>}
      <Section title="How often did you enjoy things?"><Chips one label="Enjoying things" options={["Often", "Sometimes", "Hardly ever"]} on={(v) => v === mood.joy} onPress={set("joy")} /></Section><Wrong>{wrong}</Wrong>
    </Page>
  )
}
function MoodCheck() {
  const { mood, setMood } = useApp(), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), { sleep, low, joy } = mood, edit = () => go("/form/mood")
  const send = async () => { if (!sleep || !low || !joy) return setWrong("Answer all 3 questions."); setBusy(true); try { await source.sendMood({ sleep, low, joy }); setMood({}); askAgain(); toRoot("/forms"); toast.success("Sent to Dr. Ada Test") } catch { setWrong(LOST) } finally { setBusy(false) } }
  return <Page title="Sleep and mood" narrow="read" from="/form/mood" footer={<Press icon={MailSendIcon} disabled={busy} onPress={send}>Send</Press>}><Steps at={2} of={2} /><Text role="heading" className="text-[17px]/6 font-semibold">Check your answers</Text><List><Row icon={MoonIcon} title="Sleep" detail={sleep ?? "Not answered"} end={<Change />} says="Change" onPress={edit} /><Row icon={SmileIcon} hue="violet" title="Feeling low" detail={low ?? "Not answered"} end={<Change />} says="Change" onPress={edit} /><Row icon={SunIcon} hue="amber" title="Enjoying things" detail={joy ?? "Not answered"} end={<Change />} says="Change" onPress={edit} /></List><Text className="text-muted-foreground">Dr. Ada Test reads this before your next visit.</Text><Wrong>{wrong}</Wrong></Page>
}
function PharmacyConsent() {
  const { profile } = useApp(), [signing, setSigning] = React.useState(NOT_SIGNED), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), [full, setFull] = React.useState(false)
  const sign = async () => { const problem = signingProblem(signing, profile.name); if (problem) return setWrong(problem); setBusy(true); try { await source.signPharmacy(signing.how === "draw" ? { ink: signing.ink } : { name: signing.name.trim() }); askAgain(); toRoot("/forms"); toast.success("Signed. A copy is in Documents") } catch { setWrong(LOST) } finally { setBusy(false) } }
  return <><Page title="Share with my pharmacy" narrow="read" from="/forms" footer={<><Press person tone="plain" onPress={() => { toRoot("/forms"); toast.info("Nothing is shared") }}>I do not agree</Press><Press person icon={SignatureIcon} disabled={busy} onPress={sign}>Sign</Press></>}>
    <Card><Text>{`I agree that ${CLINIC.name} may send my list of medicines and allergies to Example Pharmacy.`}</Text><Text>It stops after 1 year, or whenever I say so in Sharing.</Text><Press small tone="quiet" onPress={() => setFull(true)}>Read it in full</Press></Card><View><SignBox value={signing} onValueChange={(s) => { setSigning(s); setWrong(null) }} /></View><Wrong>{wrong}</Wrong>
  </Page><FullText open={full} onClose={() => setFull(false)} /></>
}
const PAGES = { mood: MoodQuestions, "mood-check": MoodCheck, pharmacy: PharmacyConsent }
