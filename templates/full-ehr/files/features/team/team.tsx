"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { CheckIcon, CopyIcon, InfoIcon, LockIcon, PlusIcon } from "@/components/opensal/shared/icons"
import { MinusIcon } from "@/components/opensal/shared/app-icons"
import { UserAddIcon } from "@/components/opensal/shared/main-icons"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { toast } from "@/components/opensal/ui/toast"
import { JOBS, JOB_IDS, RIGHTS, RIGHT_IDS, RULES, rightsOf, type Colleague, type ExtraJob, type Rule } from "@/data/team"
import { Note, SearchBox, Timeline, Toggle, Warning } from "../parts/form"
import { Actions, Clip, ListAndDetail, RecordList, type Column } from "../parts/list"
import { Facts, Page, PageHead, Section } from "../parts/page"
import { useTask } from "../parts/use-task"
import { noteTo, setRule, turnOn } from "./actions"
import { Badge, HowItIs, jobLine } from "./bits"
import { Access, Again, Approve, Cancel, HandOver, Many, NewJob, NoteTo, Reset, TheirHours, TurnOff, type PanelName } from "./panels"

const GROUPS = [{ value: "working", label: "Working here" }, { value: "invited", label: "Invited" }, { value: "off", label: "Turned off" }] as const
type Group = (typeof GROUPS)[number]["value"]
const COLUMNS: Column<Colleague>[] = [
  { head: "Name", cell: (p) => <Clip start={<Badge person={p} />} title={p.name} detail={p.about} /> },
  { head: "Job", from: "computer", cell: (p) => <span className="block truncate">{jobLine(p)}</span> },
  { head: "When", from: "tablet", cell: (p) => <span className="block truncate text-muted-foreground tabular-nums">{p.when}</span> },
  { head: "How it is", end: true, cell: (p) => <HowItIs person={p} /> },
]
const SEES = { all: "All patients", own: "Only their own patients", names: "Names and visits, not charts" }

/** Everybody who works at the clinic, who is invited, and what each job may do. */
export function Team({ team, jobs, rules, real }: { real?: boolean; team: Colleague[]; jobs: ExtraJob[]; rules: Record<Rule, boolean> }) {
  const [view, setView] = React.useState<"people" | "jobs">("people"), [group, setGroup] = React.useState<Group>("working"), [words, setWords] = React.useState(""), [picked, setPicked] = React.useState<string | null>(null), [open, setOpen] = React.useState(false), [panel, setPanel] = React.useState<PanelName | null>(null)
  const has = words.trim().toLowerCase(), rows = team.filter((p) => p.state === group && (!has || `${p.name} ${p.email} ${jobLine(p)} ${p.about}`.toLowerCase().includes(has))), person = rows.find((p) => p.id === picked) ?? rows[0], close = () => setPanel(null)
  const n = team.filter((p) => p.state === "working").length, wait = team.filter((p) => p.flag === "check-license").length
  const props = person && { person, team, onClose: close }
  return (
    <Page>
      <PageHead title="Team" detail={`${n} people work here.${wait ? ` ${wait} new ${wait === 1 ? "colleague waits" : "colleagues wait"} for you.` : ""}`} actions={<><Button variant="secondary" className="max-sm:hidden" onClick={() => setPanel("many")}>Invite many</Button><a href="/team/invite" aria-label="Invite someone" className={buttonVariants({ className: "rounded-full pr-4.5 pl-3.5 no-underline max-sm:size-12 max-sm:p-0" })}><Icon icon={UserAddIcon} size={18} /><span className="max-sm:hidden">Invite someone</span></a></>} />
      <div className="flex"><Segmented aria-label="View" size="lg" value={view} onValueChange={setView} options={[{ value: "people", label: "People" }, { value: "jobs", label: "Jobs and access" }]} className="max-sm:w-full sm:*:px-3.75" /></div>
      {view === "jobs" ? <Jobs jobs={jobs} rules={rules} onNew={() => setPanel("job")} /> : <>
        <div className="flex flex-wrap items-center gap-2.5"><Segmented<Group> aria-label="Who" size="lg" value={group} onValueChange={(g) => { setGroup(g); setPicked(null) }} options={[...GROUPS]} className="max-sm:w-full sm:*:px-3.75" /><SearchBox label="Name, job or email" value={words} onChange={setWords} /></div>
        <ListAndDetail back="Team" label={person ? person.name : "Nobody"} open={open} onClose={() => setOpen(false)}
          list={<RecordList label="Team" rows={rows} columns={COLUMNS} grid="grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.4fr)_minmax(0,.7fr)_162px] min-[68.75rem]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,.8fr)_162px]" tall="min-h-16.5" id={(p) => p.id} name={(p) => `${p.name}, ${jobLine(p)}`} selected={person?.id} onSelect={(p) => { setPicked(p.id); setOpen(true) }} empty={has ? "Nobody matches." : "Nobody here."} />}
          detail={person && <Details person={person} real={real} onPanel={setPanel} />} />
      </>}
      {panel === "many" && <Many onClose={close} />}{panel === "job" && <NewJob onClose={close} />}
      {props && <>{panel === "access" && <Access {...props} jobs={jobs} />}{panel === "reset" && <Reset {...props} />}{panel === "off" && <TurnOff {...props} />}{panel === "approve" && <Approve {...props} />}{panel === "again" && <Again {...props} />}{panel === "fix-email" && <Again {...props} fix />}{panel === "cancel" && <Cancel {...props} />}{panel === "note" && <NoteTo {...props} />}{panel === "hours" && <TheirHours {...props} />}{panel === "hand-over" && <HandOver {...props} />}</>}
    </Page>
  )
}

function Details({ person: p, real, onPanel }: { person: Colleague; real?: boolean; onPanel: (name: PanelName) => void }) {
  const task = useTask(), ask = (words: string, said: string) => () => { void task.run(() => noteTo(p.id, words), said) }
  const facts = [{ label: "Email", value: <span className="wrap-anywhere">{p.email}</span> }, { label: "Works at", value: p.places.join(" and ") }, { label: "Can see", value: SEES[p.reach] }, ...(p.npi ? [{ label: "NPI", value: p.npi }] : []), ...(p.license ? [{ label: "License", value: `${p.license.state} ${p.license.number}, until ${p.license.ends}` }] : []), ...(p.hours ? [{ label: "On the calendar", value: p.hours }] : []), ...(p.secondStep && p.state === "working" ? [{ label: "Second step", value: p.secondStep }] : []), ...(p.linkEnds ? [{ label: "Link ends", value: p.linkEnds }] : [])]
  return (
    <>
      <div className="flex items-center gap-3"><Badge person={p} size={56} /><div className="min-w-0 flex-1"><h2 className="text-lg/6 font-semibold">{p.name}</h2><p className="text-muted-foreground">{jobLine(p)}</p></div></div>
      <div><HowItIs person={p} /></div>
      {p.flag === "license-ends" && <Warning action={<Button variant="secondary" disabled={task.busy} onClick={ask("Your license ends soon. Please add the new one.", `${p.name} was asked for the new license`)}>Ask for the new one</Button>}>The license ends in {p.licenseDays} days. After that, signing is turned off.</Warning>}
      {p.flag === "no-second-step" && <Note hue="amber" icon={LockIcon} action={<Button variant="secondary" disabled={task.busy} onClick={ask("Please set up your second sign-in step.", "Reminder sent")}>Remind</Button>}>No second step yet. {p.name.split(" ")[0]} is asked at the next sign-in.</Note>}
      {p.flag === "check-license" && <div className="flex flex-col gap-2.5 rounded-[18px] bg-accent px-4 py-3"><p><b className="font-semibold">Is this right?</b><br />NPI {p.npi} and license {p.license?.state} {p.license?.number} {real ? "came with this name. Look them up with the state before you approve." : "were found under this name."}</p><div className="flex flex-wrap gap-2"><Button onClick={() => onPanel("approve")}>Approve</Button><Button variant="secondary" onClick={() => onPanel("note")}>Ask a question</Button></div></div>}
      <Facts items={facts} />
      {p.state === "invited" && <><Timeline moments={p.steps} className="pt-1" /><div className="flex flex-wrap gap-2">{!real && <Button variant="secondary" onClick={() => navigator.clipboard.writeText(`${location.origin}/join/${p.id}`).then(() => toast.success("Link copied. It works for this person only."), () => toast.error("The link was not copied"))}><Icon icon={CopyIcon} size={18} />Copy the link</Button>}<Button variant="secondary" onClick={() => onPanel("fix-email")}>Fix the email</Button></div><Actions><Button variant="destructive" onClick={() => onPanel("cancel")}>Cancel invite</Button><Button onClick={() => onPanel("again")}>Send again</Button></Actions></>}
      {p.state === "working" && <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => onPanel("note")}>Message</Button><Button variant="secondary" onClick={() => onPanel("hours")}>Their hours</Button><a href="/account?view=log" className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>What they opened</a>{!p.owner && <Button variant="secondary" onClick={() => onPanel("reset")}>Lost phone</Button>}</div>}
      {p.state === "working" && (p.owner ? <Note icon={InfoIcon} action={<Button variant="secondary" onClick={() => onPanel("hand-over")}>Hand it over</Button>}>You own this clinic. Give it to someone else before you turn off your own account.</Note> : <Actions><Button variant="destructive" onClick={() => onPanel("off")}>Turn off</Button><Button onClick={() => onPanel("access")}>Change access</Button></Actions>)}
      {p.state === "off" && <Actions><Button agentConfirm={`Let ${p.name} work here again`} disabled={task.busy} onClick={() => task.run(() => turnOn(p.id), `${p.name.split(" ")[0]} was asked to set up sign-in again`)}>Turn on again</Button></Actions>}
    </>
  )
}

function Jobs({ jobs, rules, onNew }: { jobs: ExtraJob[]; rules: Record<Rule, boolean>; onNew: () => void }) {
  const task = useTask(), heads = [...JOB_IDS.map((j) => ({ id: j as string, name: j === "nurse" ? "Nurse" : j === "guest" ? "For a while" : JOBS[j].name, rights: rightsOf(j) })), ...jobs]
  return (
    <div className="flex max-w-225 flex-col gap-4">
      <Section title="What each job can do" detail="A starting point. You can change it for one person." action={<Button variant="secondary" onClick={onNew}><Icon icon={PlusIcon} size={18} />Make a new job</Button>}>
        <div className="relative -mx-5 overflow-x-auto px-5" tabIndex={0} role="region" aria-label="What each job can do"><table className="w-full min-w-165 border-collapse text-left"><thead className="text-[13px]/4.5 text-muted-foreground"><tr className="*:h-9 *:font-normal"><th scope="col"><span className="sr-only">Right</span></th>{heads.map((h) => <th key={h.id} scope="col" className="w-[13%] text-center">{h.name}</th>)}</tr></thead><tbody>{RIGHT_IDS.map((r) => <tr key={r} className="h-14 border-t border-border"><th scope="row" className="font-normal"><b className="font-semibold">{RIGHTS[r].name}</b><span className="block text-[13px]/4.5 text-muted-foreground">{RIGHTS[r].detail}</span></th>{heads.map((h) => { const can = h.rights.includes(r); return <td key={h.id}><Icon icon={can ? CheckIcon : MinusIcon} size={18} strokeWidth={can ? 2.2 : 1.5} className={cn("mx-auto", can ? "text-status-normal" : "text-muted-foreground")} /><span className="sr-only">{can ? "Yes" : "No"}</span></td> })}</tr>)}</tbody></table></div>
      </Section>
      <Section title="Rules for everybody">{(Object.keys(RULES) as Rule[]).map((r) => <Toggle key={r} label={RULES[r].name} detail={RULES[r].detail} checked={rules[r]} disabled={r === "second" || task.busy} confirm={`Change a rule for everybody: ${RULES[r].name}`} onChange={(on) => { void task.run(() => setRule(r, on), "Saved") }} />)}</Section>
    </div>
  )
}
