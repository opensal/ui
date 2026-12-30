"use client"

import * as React from "react"

import { SignatureMark } from "@/components/opensal/clinical/signature"
import { Status } from "@/components/opensal/clinical/status"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { toast } from "@/components/opensal/ui/toast"
import { sameName } from "@/components/opensal/shared/signature"
import { JOB_IDS, JOBS, type Job, type License } from "@/data/team"
import { BackupCodes, Code, NewPassword, passwordIsFine, SecondStep } from "../parts/account-steps"
import { IdCheck, LicenseFields, NpiField, SPECIALTIES, STATES } from "../parts/credentials"
import { Cards, Note, Picker, Pills, TextArea, TextBox, Toggle, Two, Three, useAnswers } from "../parts/form"
import { Hours, WEEK } from "../parts/hours"
import { CalendarIcon, CapsuleIcon, CheckIcon, CreditCardIcon, FileIcon, ImmunizationIcon, InfoIcon, LocationIcon, PadlockIcon, PlusIcon, UploadIcon, UserIcon, UsersIcon, VisitIcon } from "../parts/icons"
import { Logo } from "../parts/logo"
import { Line, textLink } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { bigButton, SplitScreen } from "../parts/split"
import { useTask } from "../parts/use-task"
import { Block, StepFoot, StepHead, Wizard } from "../parts/wizard"
import { createClinic } from "./actions"

const STEPS = [{ title: "About you", detail: "Name, NPI and license" }, { title: "Your clinic", detail: "Name, address and logo" }, { title: "Where and when", detail: "Rooms, hours and visits" }, { title: "Agreements", detail: "Read and sign" }, { title: "Your team", detail: "Invite people" }]
const KINDS = [{ value: "solo", icon: UserIcon, hue: "blue", title: "Just me", detail: "One clinician" }, { value: "team", icon: UsersIcon, hue: "violet", title: "A small team", detail: "2 to 10 people" }, { value: "places", icon: LocationIcon, hue: "teal", title: "More than one place", detail: "Several locations" }, { value: "special", icon: VisitIcon, hue: "amber", title: "A specialty clinic", detail: "With its own templates" }] as const
const VISITS = [["Office visit", "20 minutes"], ["First visit", "45 minutes"], ["Video visit", "15 minutes"], ["Yearly checkup", "45 minutes"]]
type Row = { name: string; email: string; job: Job }
const isEmail = (e: string) => /^\S+@\S+\.\S+$/.test(e)

/**
 * Opening a clinic: an account, five steps about the clinic, and what to do next.
 * Nothing is kept until the last step, and passwords never leave this page in the sample. Send them to your own sign-in service.
 */
export function SignUp() {
  const [at, setAt] = React.useState(0), [wrong, setWrong] = React.useState(""), [says, setSays] = React.useState(""), task = useTask()
  const me = useAnswers({ name: "", email: "", password: "", agree: false, credentials: "MD", phone: "", sees: "yes", npi: "", specialty: "Internal medicine" })
  const [license, setLicense] = React.useState<License>({ state: "New York", number: "", ends: "" })
  const clinic = useAnswers({ name: "", kind: "team", specialty: "Internal medicine", phone: "", fax: "", street: "", city: "", state: "New York", zip: "", zone: "Eastern, New York", npi: "", tax: "" })
  const place = useAnswers({ name: "Main Street", phone: "", rooms: "4", video: true }), [hours, setHours] = React.useState(WEEK), [visits, setVisits] = React.useState<Record<string, boolean>>({ "Office visit": true, "First visit": true, "Video visit": true }), [extra, setExtra] = React.useState<string[][]>([]), [adding, setAdding] = React.useState(false)
  const sign = useAnswers({ name: "", role: "Owner", agree: false }), [rows, setRows] = React.useState<Row[]>(["clinician", "nurse", "desk", "billing"].map((job) => ({ name: "", email: "", job: job as Job }))), [idCheck, setIdCheck] = React.useState(false), [paste, setPaste] = React.useState(false), [read, setRead] = React.useState<number | null>(null)
  const go = (to: number, words = "") => { setWrong(""); setSays(words); setAt(to) }, need = (ok: unknown, words: string, to: number) => (ok ? go(to) : setWrong(words))
  const invites = rows.filter((r) => r.name.trim() && isEmail(r.email)), half = rows.some((r) => (r.name.trim() || r.email.trim()) && !(r.name.trim() && isEmail(r.email)))
  const finish = async (list: Row[]) => { if (await task.run(() => createClinic({ person: me.v.name, email: me.v.email, clinic: clinic.v.name, kind: clinic.v.kind, place: place.v.name, rooms: place.v.rooms, signedAs: sign.v.name, invites: list }), list.length ? `${list.length} ${list.length === 1 ? "invite" : "invites"} sent` : undefined)) go(9) }
  const later = <Button variant="ghost" className="max-sm:order-3 max-sm:basis-full!" onClick={() => toast.info("This is a sample", { description: "Keep the answers on your server here, and send a link to come back." })}>Save and finish later</Button>, back = (to: number) => <Button variant="secondary" className="sm:mr-auto" onClick={() => go(to)}>Back</Button>, oops = wrong && <p role="alert" className="font-semibold text-destructive">{wrong}</p>, big = "h-12 px-6"

  if (at < 4) return (
    <SplitScreen brand="OpenSal EHR" line="Open your clinic in one afternoon." detail="Sign up, add your team, and see your first patient.">
      {at === 0 && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); need(me.v.name.trim() && isEmail(me.v.email) && passwordIsFine(me.v.password) && me.v.agree, !me.v.name.trim() || !isEmail(me.v.email) ? "Enter your name and your work email." : !passwordIsFine(me.v.password) ? "Choose a longer password that nobody could guess." : "Agree to the terms to go on.", 1) }}><StepHead title="Create your clinic" detail="Free to try with made-up patients. No card needed." /><TextBox label="Your name" autoComplete="name" placeholder="Dr. Test" {...me.text("name")} /><TextBox label="Work email" type="email" autoComplete="username" placeholder="dr.test@example.com" {...me.text("email")} /><NewPassword {...me.text("password")} /><Toggle label="I agree to the terms and the privacy notice" detail="You sign the full agreements in a later step" {...me.on("agree")} />{oops}<Button type="submit" className={bigButton}>Create account</Button><p>Already have an account? <a href="/sign-in" className={textLink}>Sign in</a></p><p className="text-[13px]/4.5 text-muted-foreground">Does your clinic already use OpenSal? Ask them for an invite instead, so you join the right one.</p></form>}
      {at === 1 && <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); need(String(new FormData(e.currentTarget).get("code") ?? "").length === 6, "Type all 6 numbers.", 2) }}><StepHead title="Check your email" detail={`We sent six numbers to ${me.v.email}.`} /><Code wrong={!!wrong} />{oops}<Button type="submit" className={bigButton}>Continue</Button><Button variant="secondary" className={bigButton} onClick={() => setSays("New numbers sent.")}>Send new numbers</Button><Button variant="ghost" className="w-full" onClick={() => go(0)}>Use another email</Button><p role="status" className="font-semibold text-status-normal">{says}</p><p className="text-[13px]/4.5 text-muted-foreground">Nothing there after two minutes? Look in spam. The numbers work for 15 minutes.</p><p className="rounded-[16px] bg-status-pending-surface px-4 py-3 text-status-pending">Sample app. No email is sent, and any six numbers work.</p></form>}
      {at === 2 && <SecondStep onBack={() => go(1)} onNext={() => go(3)} />}
      {at === 3 && <BackupCodes onNext={() => go(4)} />}
    </SplitScreen>
  )
  if (at === 9) return (
    <SplitScreen brand="OpenSal EHR" line="Welcome to your clinic.">
      <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-green-surface text-green-foreground"><Icon icon={CheckIcon} size={28} strokeWidth={2.2} /></span>
      <StepHead title={`${clinic.v.name} is ready`} detail="You start with made-up patients, so you can look around safely." />
      <div><Line icon={UsersIcon} hue="violet" className="min-h-16.5" title="Your team" detail={invites.length ? `${invites.length} ${invites.length === 1 ? "invite is" : "invites are"} on their way` : "Invite people when you are ready"}>{invites.length ? <Status kind="normal">Done</Status> : <a href="/team/invite" className={next}>Invite</a>}</Line><Line icon={CapsuleIcon} hue="teal" className="min-h-16.5" title="Electronic prescriptions" detail="We check who you are first. 10 minutes."><Button variant="secondary" onClick={() => setIdCheck(true)}>Start</Button></Line><Line icon={ImmunizationIcon} className="min-h-16.5" title="Insurance claims" detail="Needs your tax ID and clinic NPI"><a href="/account" className={next}>Start</a></Line><Line icon={CreditCardIcon} hue="green" className="min-h-16.5" title="Card payments" detail="A few questions from the payment company"><a href="/account" className={next}>Start</a></Line><Line icon={UploadIcon} hue="amber" className="min-h-16.5" title="Bring your patients" detail="From a file or your old system"><a href="/account" className={next}>Start</a></Line></div>
      <a href="/" className={buttonVariants({ className: `${bigButton} rounded-full no-underline` })}>Open the dashboard</a><p className="text-[13px]/4.5 text-muted-foreground">Real patients come in only after you switch the clinic to live, in settings.</p>{idCheck && <IdCheck onClose={() => setIdCheck(false)} />}
    </SplitScreen>
  )
  const step = at - 4
  return (
    <Wizard title="Set up your clinic" steps={STEPS} at={step} onStep={(s) => go(s + 4)} help="https://opensal.dev">
      {step === 0 && <><StepHead title="About you" detail="You are the owner. You can hand this over later." />
        <Block title="Your work"><TextBox label="Name on notes and prescriptions" {...me.text("name")} /><Two><TextBox label="Letters after your name" {...me.text("credentials")} /><TextBox label="Mobile number" type="tel" autoComplete="tel" placeholder="555-0100" {...me.text("phone")} /></Two></Block>
        <Block title="Do you see patients?"><Pills quiet label="Do you see patients?" {...me.text("sees")} options={[{ value: "yes", label: "Yes, I do" }, { value: "no", label: "No, I run the clinic" }]} />{me.v.sees === "yes" ? <><NpiField {...me.text("npi")} /><LicenseFields value={license} onChange={setLicense} /><Picker label="Specialty" {...me.text("specialty")} options={SPECIALTIES} /><p className="text-[13px]/4.5 text-muted-foreground">We check the license with the state once a day and tell you 90 days before it ends.</p></> : <p className="text-muted-foreground">You will not be on the calendar and cannot sign notes or orders.</p>}</Block>
        {oops}<StepFoot>{later}<Button className={big} onClick={() => need(me.v.name.trim() && (me.v.sees === "no" || (me.v.npi.length === 10 && license.number && license.ends)), "Fill in your NPI and your license, or say that you don’t see patients.", 5)}>Continue</Button></StepFoot></>}
      {step === 1 && <><StepHead title="Your clinic" detail="This is what patients see on forms, bills and messages." />
        <Block title="The basics"><TextBox label="Clinic name" autoComplete="organization" placeholder="Example Clinic" {...clinic.text("name")} /><Cards two label="What kind of clinic" options={[...KINDS]} {...clinic.text("kind")} /><Picker label="Specialty" {...clinic.text("specialty")} options={SPECIALTIES} /></Block>
        <Block title="How to reach you"><Two><TextBox label="Phone" type="tel" placeholder="555-0100" {...clinic.text("phone")} /><TextBox label="Fax" type="tel" placeholder="555-0101" {...clinic.text("fax")} /></Two><TextBox label="Address" autoComplete="street-address" placeholder="1 Main Street" {...clinic.text("street")} /><Three><TextBox label="City" placeholder="Exampletown" {...clinic.text("city")} /><Picker label="State" {...clinic.text("state")} options={STATES} /><TextBox label="ZIP" inputMode="numeric" placeholder="10001" {...clinic.text("zip")} /></Three><Picker label="Time zone" {...clinic.text("zone")} options={["Eastern, New York", "Central, Chicago", "Mountain, Denver", "Pacific, Los Angeles"]} /></Block>
        <Block title="For billing" detail="You can add these later. Claims wait until you do."><Two><NpiField label="Clinic NPI" {...clinic.text("npi")} /><TextBox label="Tax ID" secret autoComplete="off" placeholder="Needed before the first claim" {...clinic.text("tax")} /></Two></Block>
        <LogoBlock name={clinic.v.name || "Your clinic"} />
        {oops}<StepFoot>{back(4)}{later}<Button className={big} onClick={() => need(clinic.v.name.trim() && clinic.v.phone.trim() && clinic.v.street.trim(), "Fill in the name, the phone and the address of the clinic.", 6)}>Continue</Button></StepFoot></>}
      {step === 2 && <><StepHead title="Where and when" detail="Your first location. Add others any time." />
        <Block title="Location"><Two><TextBox label="Name" {...place.text("name")} /><TextBox label="Phone" type="tel" placeholder="555-0100" {...place.text("phone")} /></Two><Pills label="How many rooms?" options={["1", "2", "3", "4", "5 or more"]} {...place.text("rooms")} /><Toggle label="Video visits" detail="Patients join from a link" {...place.on("video")} /></Block>
        <Block title="Opening hours"><Hours value={hours} onChange={setHours} /></Block>
        <Block title="Visits people can book"><div>{[...VISITS, ...extra].map(([v, long]) => <Toggle key={v} label={v} detail={long} checked={!!visits[v]} onChange={(on) => setVisits({ ...visits, [v]: on })} />)}</div><Button variant="secondary" className="self-start" onClick={() => setAdding(true)}><Icon icon={PlusIcon} size={18} />Add another</Button></Block>
        {oops}<StepFoot>{back(5)}{later}<Button className={big} onClick={() => need(place.v.name.trim() && hours.some((h) => h.open), "Name the location, and open it on at least one day.", 7)}>Continue</Button></StepFoot>{adding && <AddVisit onClose={() => setAdding(false)} onAdd={(v, long) => { setExtra([...extra.filter((x) => x[0] !== v), [v, long]]); setVisits({ ...visits, [v]: true }) }} />}</>}
      {step === 3 && <><StepHead title="Agreements" detail={`Read them and sign for ${clinic.v.name}. A copy goes to your email.`} />
        <Block title="Before any real patient" detail="Sample wording. Your lawyer decides the real text."><div>{DOCS.map((d, i) => <Line key={d.title} icon={d.icon} hue={d.hue} title={d.title} detail={d.detail} className="min-h-16.5"><Button variant="secondary" aria-label={`Read the ${d.title.toLowerCase()}`} onClick={() => setRead(i)}>Read</Button></Line>)}</div></Block>
        <Block title="Sign"><Two><TextBox label="Your full name" secret placeholder={me.v.name} {...sign.text("name")} /><TextBox label="Your role" {...sign.text("role")} /></Two><div className="flex h-24 items-center rounded-[22px] border border-border bg-card px-5">{sameName(sign.v.name, me.v.name) ? <SignatureMark signature={{ kind: "typed", name: sign.v.name.trim(), hand: "marker", ink: "blue" }} signer={me.v.name} className="h-18 w-full" /> : <span className="text-muted-foreground">Type your name as {me.v.name}</span>}</div><Toggle label="I can sign for this clinic, and I agree to all three" detail="This counts the same as signing on paper" person {...sign.on("agree")} /></Block>
        {oops}<StepFoot>{back(6)}<Button personOnly className={big} onClick={() => need(sameName(sign.v.name, me.v.name) && sign.v.agree, "Type your full name and agree, so you can sign.", 8)}>Sign and continue</Button></StepFoot>{read !== null && <SidePanel open onClose={() => setRead(null)} title={DOCS[read].title} detail="Sample wording" footer={<Button variant="secondary" onClick={() => setRead(null)}>Close</Button>}>{DOCS[read].text.map((p) => <p key={p}>{p}</p>)}</SidePanel>}</>}
      {step === 4 && <><StepHead title="Who works with you?" detail="They get an email and set up their own sign-in. You never see their password." />
        <Block title="Invite your team"><div className="flex flex-col gap-2.5"><div aria-hidden="true" className={`${ROW} text-[13px]/4.5 text-muted-foreground max-sm:hidden`}><span>Name</span><span>Work email</span><span>Job</span></div>{rows.map((r, i) => { const set = (part: Partial<Row>) => setRows(rows.map((x, j) => (j === i ? { ...x, ...part } : x))); return <div key={i} role="group" aria-label={`Person ${i + 1}`} className={`${ROW} max-sm:border-t max-sm:border-border max-sm:py-3 sm:[&_label]:sr-only sm:[&_[aria-hidden]]:sr-only`}><TextBox label="Name" autoComplete="off" placeholder="Name" value={r.name} onChange={(name) => set({ name })} /><TextBox label="Work email" type="email" autoComplete="off" placeholder="name@example.com" value={r.email} onChange={(email) => set({ email })} /><Picker label="Job" value={r.job} onChange={(job) => set({ job: job as Job })} options={JOB_IDS.map((j) => ({ value: j, label: JOBS[j].name }))} /></div> })}</div><div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setRows([...rows, { name: "", email: "", job: "clinician" }])}><Icon icon={PlusIcon} size={18} />Add a row</Button><Button variant="secondary" onClick={() => setPaste(true)}>Paste a list</Button></div></Block>
        <Note icon={InfoIcon}>Clinicians add their own license and NPI when they join. You check them before they can sign.</Note>
        {oops}<StepFoot>{back(7)}<Button variant="ghost" className="max-sm:order-3 max-sm:basis-full!" disabled={task.busy} onClick={() => finish([])}>Skip for now</Button><Button className={big} agentConfirm="Open the clinic and send these invites" disabled={task.busy || !invites.length} onClick={() => (half ? setWrong("Somebody has a name without a full email, or the other way round.") : finish(invites))}>{invites.length === 1 ? "Send 1 invite" : `Send ${invites.length} invites`}</Button></StepFoot>{paste && <Paste onClose={() => setPaste(false)} onAdd={(list) => setRows([...rows.filter((r) => r.name || r.email), ...list])} />}</>}
    </Wizard>
  )
}
const ROW = "grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,.9fr)]", next = buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })
const DOCS = [
  { icon: FileIcon, hue: "blue", title: "Business associate agreement", detail: "How patient information is protected", text: ["This is where the agreement between the clinic and the company that runs the software goes. It says how patient information may be used, how it is protected, and what happens if something goes wrong.", "Ask your lawyer for the text. This page only shows where people read it."] },
  { icon: FileIcon, hue: "violet", title: "Terms of service", detail: "What each side promises", text: ["This is where your terms go: what the service does, what it costs, and how either side can stop.", "Ask your lawyer for the text."] },
  { icon: PadlockIcon, hue: "teal", title: "Privacy notice", detail: "What is kept about you", text: ["This is where the notice goes that says what is kept about the people who use the software, and why.", "Ask your lawyer for the text."] },
] as const

function LogoBlock({ name }: { name: string }) {
  const [file, setFile] = React.useState<{ url: string; name: string } | null>(null), box = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => () => { if (file) URL.revokeObjectURL(file.url) }, [file])
  return <Block title="Your logo"><div className="flex items-center gap-4">{file ? <img src={file.url} alt="" className="size-16 rounded-[16px] object-contain" /> : <Logo size={64} />}<span className="min-w-0 flex-1"><b className="block truncate font-semibold">{file?.name ?? name}</b><span className="text-[13px]/4.5 text-muted-foreground">PNG or JPG, up to 2 MB. Shown on forms and bills.</span></span><input ref={box} type="file" accept="image/png,image/jpeg" className="sr-only" tabIndex={-1} aria-label="Logo file" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; if (!/^image\/(png|jpeg)$/.test(f.type) || f.size > 2e6) { toast.error("Choose a PNG or JPG under 2 MB"); return } setFile({ url: URL.createObjectURL(f), name: f.name }) }} /><Button variant="secondary" onClick={() => box.current?.click()}>Change</Button></div></Block>
}
function AddVisit({ onClose, onAdd }: { onClose: () => void; onAdd: (name: string, long: string) => void }) {
  const a = useAnswers({ name: "", long: "20 minutes" })
  return <SidePanel open onClose={onClose} title="A visit people can book" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!a.v.name.trim()} onClick={() => { onAdd(a.v.name.trim(), a.v.long); onClose() }}>Add</Button></>}><TextBox label="Name" placeholder="Such as Blood pressure check" {...a.text("name")} /><Pills label="How long" {...a.text("long")} options={["15 minutes", "20 minutes", "30 minutes", "45 minutes", "60 minutes"]} /><Note icon={CalendarIcon}>You set prices and rules for it later, in settings.</Note></SidePanel>
}
function Paste({ onClose, onAdd }: { onClose: () => void; onAdd: (rows: Row[]) => void }) {
  const [list, setList] = React.useState(""), found = list.split("\n").flatMap((l): Row[] => { const [name, email, job = ""] = l.split(",").map((x) => x.trim()); return name && isEmail(email ?? "") ? [{ name, email, job: /desk/i.test(job) ? "desk" : /bill/i.test(job) ? "billing" : /nurse|assist/i.test(job) ? "nurse" : "clinician" }] : [] })
  return <SidePanel open onClose={onClose} title="Paste a list" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!found.length} onClick={() => { onAdd(found); onClose() }}>Add {found.length || ""}</Button></>}><TextArea label="Names and emails, one on each line" value={list} onChange={setList} placeholder="Jo Madeup, jo.madeup@example.com, nurse" tall="h-40" /></SidePanel>
}
