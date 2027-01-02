import { Redirect } from "expo-router"
import * as React from "react"
import { View } from "react-native"

import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { FeelingScale } from "@/components/opensal/patient/feeling-scale"
import { InsuranceCard } from "@/components/opensal/patient/insurance-card"
import { SignBox } from "@/components/opensal/patient/sign-box"
import { LocationIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { CLINIC as CLINIC_ART, CLINIC_WIDE } from "@/components/opensal/shared/art/clinic"
import { EditIcon, FileIcon, PhoneIcon, PlusIcon, UsersIcon } from "@/components/opensal/shared/icons"
import { SignatureIcon } from "@/components/opensal/shared/main-icons"
import { NOT_SIGNED, signingProblem } from "@/components/opensal/shared/patient"
import { Text } from "@/components/opensal/ui/text"
import { source } from "@/data"
import { useApp } from "@/lib/app"
import { monthDay } from "@/lib/days"
import { go, toRoot } from "@/lib/go"
import { askAgain, useAsk } from "@/lib/use-ask"
import { usePath } from "./home"
import { InsuranceSheet } from "./insurance-sheet"
import { AddAllergy } from "./health"
import { Answer, Ask, Card, Change, List, LOST, Page, Pairs, Press, Row, Steps, TickCard, useSize, Wrong } from "./parts"
import { FullText } from "./sheets"

const Title = ({ title, children }: { title: string; children?: string }) => <View><Text role="heading" className="text-[17px]/6 font-semibold">{title}</Text>{children && <Text className="text-muted-foreground">{children}</Text>}</View>
/** Five short steps before a visit, so there is nothing to fill in at the clinic. */
export function CheckIn({ step }: { step: string }) {
  const { profile, arriveFor } = useApp(), me = profile.records.find((r) => r.me)!, all = useAsk(`visits ${me.id}`, () => source.visits(me.id)), path = usePath(all.data), id = path?.visit.id, Step = STEPS[step as keyof typeof STEPS]
  React.useEffect(() => { if (id) arriveFor(id) }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!Step) return <Redirect href="/check-in/1" />
  if (step === "done") return <Done />
  if (!all.data) return <Page title="Check in" from="/"><Answer ask={all}>{() => null}</Answer></Page>
  return path ? <Step visit={path.visit.id} /> : <Redirect href="/visits" />
}
type StepProps = { visit: string }

function StillRight(_: StepProps) {
  const { profile } = useApp(), edit = () => go("/you/details")
  return <Page title="Check in" narrow="read" from="/" footer={<Press onPress={() => go("/check-in/2")}>Yes, all correct</Press>}><Steps at={1} of={5} /><Title title="Is this still right?" /><List><Row icon={UserCircleIcon} title={profile.name} detail={`Born ${monthDay(profile.birthDate)}, ${profile.birthDate.slice(0, 4)}`} /><Row icon={PhoneIcon} hue="green" title={profile.phone} end={<Change />} says="Change" onPress={edit} /><Row icon={LocationIcon} hue="rose" title={profile.address} end={<Change />} says="Change" onPress={edit} /><Row icon={UsersIcon} hue="violet" title={`In an emergency, call ${profile.emergency.name}`} detail={profile.emergency.detail} end={<Change />} says="Change" onPress={edit} /></List></Page>
}
function StillInsured(_: StepProps) {
  const { profile } = useApp(), [edit, setEdit] = React.useState(false)
  return <><Page title="Check in" narrow="read" from="/check-in/1" footer={<Press onPress={() => go("/check-in/3")}>Same insurance</Press>}><Steps at={2} of={5} /><Title title="Your insurance" /><InsuranceCard look="soft" company={profile.insurer} name={profile.name} member={profile.member} /><Press tone="plain" icon={EditIcon} onPress={() => setEdit(true)}>I have new insurance</Press><Card><Pairs pairs={[["You may pay for this visit", "$25.00"]]} /></Card></Page>{edit && <InsuranceSheet open onClose={() => setEdit(false)} />}</>
}
function StillTaking(_: StepProps) {
  const { profile, arriving, setArriving } = useApp(), me = profile.records.find((r) => r.me)!, ask = useAsk(`health ${me.id}`, () => source.health(me.id)), [adding, setAdding] = React.useState(false), tick = (id: string) => (on: boolean) => setArriving({ untrue: on ? arriving.untrue.filter((x) => x !== id) : [...arriving.untrue, id] })
  return <><Page title="Check in" narrow="read" from="/check-in/2" footer={<Press onPress={() => go("/check-in/4")}>Continue</Press>}><Steps at={3} of={5} /><Title title="Medicines and allergies">Untick anything that is not true any more.</Title><Answer ask={ask}>{(h) => <View className="gap-3">{h.medicines.map((m) => <TickCard key={m.id} title={m.name} detail={m.how} on={!arriving.untrue.includes(m.id)} onChange={tick(m.id)} />)}{h.allergies.map((a) => <TickCard key={a.id} title={`Allergic to ${a.title.toLowerCase()}`} detail={a.detail} on={!arriving.untrue.includes(a.id)} onChange={tick(a.id)} />)}</View>}</Answer><Press tone="plain" icon={PlusIcon} onPress={() => setAdding(true)}>Add something</Press></Page><AddAllergy open={adding} onClose={() => setAdding(false)} /></>
}
function HowYouAre(_: StepProps) {
  const { arriving, setArriving } = useApp(), [wrong, setWrong] = React.useState<string | null>(null)
  return <Page title="Check in" narrow="read" from="/check-in/3" footer={<Press onPress={() => (arriving.feeling ? go("/check-in/5") : setWrong("Pick how you felt."))}>Continue</Press>}><Steps at={4} of={5} /><Title title="How have you been?">Your doctor reads this before you come in.</Title><FeelingScale label="In the last 2 weeks I felt" value={arriving.feeling} onValueChange={(feeling) => { setArriving({ feeling }); setWrong(null) }} /><Ask long label="What do you want to talk about?" value={arriving.about} onChange={(about) => setArriving({ about })} placeholder="Write as much or as little as you like" /><Wrong>{wrong}</Wrong></Page>
}
function Agree({ visit }: StepProps) {
  const { profile, arriving, setArriving } = useApp(), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), [full, setFull] = React.useState(false), s = arriving.signing
  const sign = async () => {
    if (!arriving.feeling) return go("/check-in/4"); const problem = signingProblem(s, profile.name); if (problem) return setWrong(problem)
    setBusy(true); try { await source.checkIn(visit, { untrue: arriving.untrue, feeling: arriving.feeling, about: arriving.about.trim(), signature: s.how === "draw" ? { ink: s.ink } : { name: s.name.trim() } }); setArriving({ signing: NOT_SIGNED }); askAgain(); toRoot("/"); go("/check-in/done") } catch { setWrong(LOST) } finally { setBusy(false) }
  }
  return <><Page title="Check in" narrow="read" from="/check-in/4" footer={<><Press tone="plain" onPress={() => toRoot("/")}>Not now</Press><Press person icon={SignatureIcon} disabled={busy} onPress={sign}>Sign and finish</Press></>}><Steps at={5} of={5} /><Title title="Agree to be treated">Version 3, same as last year</Title><Card><Text>I agree that the clinic may examine and treat me today. I can say no to any test or treatment, and I can change my mind.</Text><Text>I know the clinic may share what it needs to with my insurance to be paid.</Text><Press small tone="quiet" onPress={() => setFull(true)}>Read it in full</Press></Card><SignBox value={s} onValueChange={(signing) => { setArriving({ signing }); setWrong(null) }} /><Wrong>{wrong}</Wrong></Page><FullText open={full} onClose={() => setFull(false)} /></>
}
function Done() {
  const { tablet } = useSize()
  return <Page title="Checked in" narrow="read" onBack={() => toRoot("/")} footer={<Press onPress={() => toRoot("/")}>Done</Press>}><DoneBanner picture={CLINIC_ART} wide={CLINIC_WIDE} title="You are checked in" sceneClassName={tablet ? "rounded-panel" : "-mx-4"}>Nothing to fill in at the clinic. Just tell the front desk your name.</DoneBanner><List><Row icon={LocationIcon} hue="rose" title="How to get there" onPress={() => go("/way")} /><Row icon={FileIcon} hue="violet" title="Your signed form" detail="Kept in Documents" onPress={() => go("/health/documents")} /></List></Page>
}
const STEPS = { "1": StillRight, "2": StillInsured, "3": StillTaking, "4": HowYouAre, "5": Agree, done: Done }
