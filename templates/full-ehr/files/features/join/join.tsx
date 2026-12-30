"use client"

import * as React from "react"

import { Face } from "@/components/opensal/main/parts"
import { SignatureMark, SignaturePad, type Signature } from "@/components/opensal/clinical/signature"
import { Status } from "@/components/opensal/clinical/status"
import { Tag } from "@/components/opensal/clinical/tag"
import { person } from "@/components/opensal/shared/art/people"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { toast } from "@/components/opensal/ui/toast"
import { JOBS, type Invitation, type License } from "@/data/team"
import { authClient } from "@/lib/auth-client"
import { BackupCodes, NewPassword, passwordIsFine, SecondStep } from "../parts/account-steps"
import { IdCheck, LicenseFields, NpiField } from "../parts/credentials"
import { Picker, TextArea, TextBox, Toggle, Two, useAnswers } from "../parts/form"
import { AlertCircleIcon, CapsuleIcon, CheckIcon, EyeIcon, FileIcon, LockIcon, SignatureIcon, SmartphoneIcon, UserIcon, VisitIcon } from "../parts/icons"
import { Logo } from "../parts/logo"
import { Facts, Line } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { bigButton, SplitScreen } from "../parts/split"
import { useTask } from "../parts/use-task"
import { Block, StepFoot, StepHead, Wizard } from "../parts/wizard"
import { acceptInvite, askForNewInvite, startJoining } from "./actions"

const ME = person({ skin: "skin2", hair: "hair", clothes: "onSolid", shirt: "primary", bun: true })
const RULES = [{ icon: EyeIcon, hue: "blue", title: "Open only the charts you need", detail: "Every chart you open is recorded" }, { icon: LockIcon, hue: "violet", title: "Your account is yours alone", detail: "Never share it, not even for a minute" }, { icon: SmartphoneIcon, hue: "teal", title: "No patient details in texts or email", detail: "Use the messages in here" }, { icon: AlertCircleIcon, hue: "rose", title: "Tell us at once if something goes wrong", detail: "A lost phone, or a message to the wrong person" }] as const

/** What an invited person sees: the invite, their own sign-in, a few details, the privacy rules, and their first day. */
export function Join({ invitation: i, real, ready }: { invitation: Invitation; real?: boolean; /** Their sign-in is set up, and only the details are missing. */ ready?: boolean }) {
  const clinician = i.job === "clinician", steps = [{ title: "Your details", detail: clinician ? "Photo, NPI and license" : "Photo and phone" }, ...(clinician ? [{ title: "Prescribing and signing", detail: "ID check and signature" }] : []), { title: "Privacy", detail: "Our rules, and training" }]
  const [codes, setCodes] = React.useState<string[] | null>(null), [busy, setBusy] = React.useState(false), [at, setAt] = React.useState(ready ? 3 : 0), [wrong, setWrong] = React.useState(""), [idCheck, setIdCheck] = React.useState(false), [signing, setSigning] = React.useState(false), [mark, setMark] = React.useState<Signature | null>(null), [told, setTold] = React.useState(false), [rules, setRules] = React.useState(false), task = useTask()
  const a = useAnswers({ password: "", name: i.name, credentials: clinician ? "MD" : "", phone: "", languages: "English", npi: i.npi ?? "", about: "", dea: "", agree: false, trained: false }), [license, setLicense] = React.useState<License>({ state: i.license ? "New York" : "", number: i.license?.number ?? "", ends: i.license?.ends ?? "" })
  const go = (to: number) => { setWrong(""); setAt(to) }, last = 3 + steps.length, privacy = last - 1, oops = wrong && <p role="alert" className="font-semibold text-destructive">{wrong}</p>, big = "h-12 px-6", brand = "OpenSal EHR"
  /** Makes the account, and signs in with it. Somebody who came back signs in with the password they chose before. */
  const account = async () => { setBusy(true); setWrong(""); try { await startJoining(i.id, a.v.password); const r = await authClient.signIn.email({ email: i.email, password: a.v.password }); if (r.error) setWrong("You started before. Use the password you chose then, or press “Forgot it?” on the sign-in page."); else if ((r.data as { twoFactorRedirect?: boolean }).twoFactorRedirect) location.assign("/sign-in"); else go(2) } catch { setWrong("That didn’t work. Try again.") } finally { setBusy(false) } }
  const back = (to: number) => <Button variant="secondary" className="sm:mr-auto" onClick={() => go(to)}>Back</Button>

  if (i.ended) return <SplitScreen brand={brand} line="Good to have you here."><StepHead title="This link has ended" detail={`Invites work for 7 days. This one ended on ${i.endedOn}.`} />{told ? <p role="status" className="font-semibold text-status-normal">{i.clinic.name} was asked for a new invite.</p> : <Button className={bigButton} disabled={task.busy} onClick={async () => { if (await task.run(() => askForNewInvite(i.id))) setTold(true) }}>Ask for a new one</Button>}<a href="/sign-in" className={buttonVariants({ variant: "secondary", className: `${bigButton} rounded-full no-underline` })}>Sign in</a><p className="text-[13px]/4.5 text-muted-foreground">You can also call the clinic at {i.clinic.phone}.</p></SplitScreen>
  if (at < 3) return (
    <SplitScreen brand={brand} line="Good to have you here." detail="A few short steps, and you are ready for your first day.">
      {at === 0 && <><div className="flex items-center gap-3"><Logo size={48} /><span><b className="text-[17px]/6 font-semibold">{i.clinic.name}</b><span className="block text-muted-foreground">{i.clinic.address}</span></span></div><StepHead title={`Welcome, ${i.name.startsWith("Dr. ") ? `Dr. ${i.name.split(" ").pop()}` : i.name.split(" ")[0]}`} detail={`${i.from} invited you to work here.`} /><Facts items={[{ label: "Your job", value: i.specialty ? `${JOBS[i.job].name}, ${i.specialty.toLowerCase()}` : JOBS[i.job].name }, { label: "Where", value: i.place }, { label: "First day", value: i.start }, { label: "Your email", value: i.email }]} /><Button className={bigButton} onClick={() => go(1)}>Accept and set up</Button><a href="/sign-in" className={buttonVariants({ variant: "secondary", className: `${bigButton} rounded-full no-underline` })}>I already have an account</a><p className="text-[13px]/4.5 text-muted-foreground">Not you, or not right? Do nothing, and call the clinic at {i.clinic.phone}.</p></>}
      {at === 1 && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); if (passwordIsFine(a.v.password)) { if (real) void account(); else go(2) } else setWrong("Choose a longer password that nobody could guess.") }}><StepHead title="Choose how you sign in" detail="Only you will know it. The clinic never sees it." /><TextBox label="Your email" type="email" autoComplete="username" readOnly value={i.email} onChange={() => {}} /><NewPassword {...a.text("password")} />{oops}<Button type="submit" disabled={busy} className={bigButton}>Continue</Button>{!real && <Button variant="secondary" className={bigButton} onClick={() => go(3)}>Use a passkey instead</Button>}</form>}
      {at === 2 && !codes && <SecondStep password={real ? a.v.password : undefined} onBack={() => go(1)} onNext={(c) => (c ? setCodes(c) : go(3))} />}{at === 2 && codes && <BackupCodes codes={codes} onNext={() => go(3)} />}
    </SplitScreen>
  )
  if (at === last) return (
    <SplitScreen brand={brand} line="Welcome to the team.">
      <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-green-surface text-green-foreground"><Icon icon={CheckIcon} size={28} strokeWidth={2.2} /></span>
      <StepHead title="You are set up" detail={`See you on ${i.start.split(",")[0]}, ${a.v.name}.`} />
      <div><Line icon={CheckIcon} hue="green" title="Sign-in and second step" detail="Ready"><Status kind="normal">Done</Status></Line>{clinician && <><Line icon={VisitIcon} hue="amber" title="License" detail={`${i.from} checks it, usually in a day`}><Status kind="pending">Waiting</Status></Line><Line icon={CapsuleIcon} hue="teal" title="Prescribing" detail="Needs your photo ID"><Button variant="secondary" onClick={() => setIdCheck(true)}>Start</Button></Line></>}</div>
      <a href="/sign-in" className={buttonVariants({ className: `${bigButton} rounded-full no-underline` })}>{real ? "Open the app" : "Look around with made-up patients"}</a><p className="text-[13px]/4.5 text-muted-foreground">Real patients open for you on your first day.</p>{idCheck && <IdCheck onClose={() => setIdCheck(false)} />}
    </SplitScreen>
  )
  return (
    <Wizard title={`Join ${i.clinic.name}`} steps={steps} at={at - 3} onStep={(s) => go(s + 3)} help="https://opensal.dev">
      {at === 3 && <><StepHead title="Your details" detail={clinician ? "The clinic checks these before you can sign." : "So your colleagues know who you are."} />
        <Block title="You"><Photo /><Two><TextBox label={clinician ? "Name on notes" : "Your name"} {...a.text("name")} />{clinician && <TextBox label="Letters after your name" {...a.text("credentials")} />}</Two><Two><TextBox label="Mobile number" type="tel" autoComplete="tel" placeholder="555-0144" {...a.text("phone")} /><Picker label="Languages you speak" {...a.text("languages")} options={["English", "English and Spanish", "English and Korean", "English and another one"]} /></Two></Block>
        {clinician && <><Block title="Your license"><NpiField {...a.text("npi")} /><LicenseFields value={license} onChange={setLicense} /></Block><Block title="A few words about you"><TextArea label="For your page on the booking site" placeholder="Who you look after, and how you like to work." {...a.text("about")} /></Block></>}
        {oops}<StepFoot><Button className={big} onClick={() => (a.v.name.trim() && (!clinician || (a.v.npi.length === 10 && license.number && license.ends)) ? go(4) : setWrong(clinician ? "Fill in your name, your NPI and your license." : "Fill in your name."))}>Continue</Button></StepFoot></>}
      {clinician && at === 4 && <><StepHead title="Prescribing and signing" detail="You can do the identity check later. Until then, no prescriptions." />
        <Block title="Prove who you are" detail="The law asks for this before anyone sends prescriptions electronically."><div><Line icon={UserIcon} title="Photo ID and a selfie" detail="Done by a separate company. 5 minutes." className="min-h-16.5"><Button variant="secondary" onClick={() => setIdCheck(true)}>Start</Button></Line><Line icon={SmartphoneIcon} hue="violet" title="Your phone, for controlled medicines" detail="A second code each time you sign one" className="min-h-16.5"><Tag tone="neutral">After the ID</Tag></Line></div><TextBox label="DEA number" secret autoComplete="off" placeholder="Two letters and seven numbers" hint="Only you and the prescribing service see it. Not the clinic owner." error={a.v.dea && !/^[A-Za-z][A-Za-z9]\d{0,7}$/.test(a.v.dea) && a.v.dea.length > 2 ? "Two letters, then seven numbers." : undefined} maxLength={9} {...a.text("dea")} /></Block>
        <Block title="Your signature" detail="You still confirm every note and order yourself."><div className="flex h-24 items-center rounded-[22px] border border-border bg-card px-5">{mark ? <SignatureMark signature={mark} signer={a.v.name} className="h-18 w-full" /> : <span className="text-muted-foreground">Not made yet</span>}</div><Button variant="secondary" className="self-start" onClick={() => setSigning(true)}><Icon icon={SignatureIcon} size={18} />Draw or type it</Button></Block>
        <StepFoot>{back(3)}<Button variant="ghost" className="max-sm:order-3 max-sm:basis-full!" onClick={() => go(5)}>Later</Button><Button className={big} onClick={() => go(5)}>Continue</Button></StepFoot>{signing && <SidePanel open onClose={() => setSigning(false)} title="My signature" detail="Only you can use it, and only while you are signed in"><SignaturePad signer={a.v.name} statement={`This is my signature, ${a.v.name}. I still confirm every note and order myself.`} action="Save my signature" onSign={(s) => { setMark(s); setSigning(false) }} /></SidePanel>}</>}
      {at === privacy && <><StepHead title="Privacy, in four lines" detail="Read these and agree. The full text is one press away." />
        <Block title="Our rules"><div>{RULES.map((r) => <Line key={r.title} {...r} className="min-h-15.5" />)}</div><Button variant="secondary" className="self-start" onClick={() => setRules(true)}><Icon icon={FileIcon} size={18} />Read the full rules</Button></Block>
        <Block title="Agree"><div><Toggle person label="I read these and I will follow them" detail={`Signed as ${a.v.name}, with today’s date`} {...a.on("agree")} /><Toggle person label="I did privacy training this year" detail="If not, the clinic gives you a course before your first day" {...a.on("trained")} /></div></Block>
        {oops}<StepFoot>{back(privacy - 1)}<Button personOnly className={big} disabled={task.busy} onClick={async () => { if (!a.v.agree) return setWrong("Agree to the rules to go on."); if (await task.run(() => acceptInvite(i.id, { name: a.v.name, credentials: a.v.credentials, phone: a.v.phone, languages: a.v.languages, about: a.v.about, npi: clinician ? a.v.npi : "", license, trained: a.v.trained }), "You are set up")) go(last) }}>Agree and finish</Button></StepFoot>{rules && <SidePanel open onClose={() => setRules(false)} title="Privacy rules" detail="Sample wording" footer={<Button variant="secondary" onClick={() => setRules(false)}>Close</Button>}><p>This is where the clinic’s own privacy rules go. Ask your privacy officer for the text.</p>{RULES.map((r) => <p key={r.title}><b className="font-semibold">{r.title}.</b> {r.detail}.</p>)}</SidePanel>}</>}
      {idCheck && <IdCheck onClose={() => setIdCheck(false)} />}
    </Wizard>
  )
}

function Photo() {
  const [url, setUrl] = React.useState<string | null>(null), box = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  return <div className="flex items-center gap-4">{url ? <img src={url} alt="Your photo" className="size-16 rounded-full object-cover" /> : <Face picture={ME} size={64} />}<span className="min-w-0 flex-1"><b className="font-semibold">Your photo</b><span className="block text-[13px]/4.5 text-muted-foreground">Patients see it when they book</span></span><input ref={box} type="file" accept="image/png,image/jpeg" className="sr-only" tabIndex={-1} aria-label="Photo file" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; if (!/^image\/(png|jpeg)$/.test(f.type) || f.size > 5e6) { toast.error("Choose a PNG or JPG under 5 MB"); return } setUrl(URL.createObjectURL(f)) }} /><Button variant="secondary" onClick={() => box.current?.click()}>Change</Button></div>
}
