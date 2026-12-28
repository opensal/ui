"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { Status } from "@/components/opensal/clinical/status"
import { CheckIcon } from "@/components/opensal/shared/icons"
import { PadlockIcon } from "@/components/opensal/shared/main-icons"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Select } from "@/components/opensal/ui/select"
import { Switch } from "@/components/opensal/ui/switch"
import type { Arrival, Room } from "@/data/types"
import { Facts } from "../parts/page"
import { PersonLine } from "../parts/people"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { checkIn } from "./actions"

const STEPS = ["Identity", "Insurance", "Forms", "Payment", "Done"]
const PAY = [{ value: "card", label: "Card" }, { value: "cash", label: "Cash" }, { value: "later", label: "Later" }]

/** Checks one person in, in five short steps. Nothing is saved before the last one. */
export function CheckIn({ arrival, rooms, onClose }: { arrival: Arrival; rooms: Room[]; onClose: () => void }) {
  const { person, coverage, forms } = arrival, [step, setStep] = React.useState(0), [same, setSame] = React.useState(false), [id, setId] = React.useState(false), [accident, setAccident] = React.useState("no"), [pay, setPay] = React.useState("card"), [to, setTo] = React.useState("waiting"), [asked, setAsked] = React.useState(false), task = useTask()
  const next = () => { if (step === 0 && !same) return setAsked(true); setStep(step + 1) }
  const places = [{ value: "waiting", label: "Waiting room" }, ...rooms.map((r) => ({ value: `room-${r.id}`, label: r.name })), { value: "video", label: "Video waiting room" }]
  return (
    <SidePanel open onClose={onClose} title="Check in" detail="Five short steps" footer={<><Button variant="secondary" onClick={step ? () => setStep(step - 1) : onClose}>{step ? "Back" : "Cancel"}</Button>{step < 4 ? <Button onClick={next}>Next: {STEPS[step + 1].toLowerCase()}</Button> : <Button agentConfirm={`Check ${person.name} in`} disabled={task.busy} onClick={async () => { if (await task.run(() => checkIn(arrival.visit, to), `${person.name} is checked in`)) onClose() }}>Finish check-in</Button>}</>}>
      <PersonLine person={person} />
      <ol aria-label="Steps" className="flex flex-wrap gap-1.5">{STEPS.map((s, i) => <li key={s}><button type="button" aria-current={i === step ? "step" : undefined} disabled={i > step} onClick={() => setStep(i)} className={cn("inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-full px-3.25 font-semibold text-muted-foreground outline-ring hover:bg-muted focus-visible:outline-2 disabled:cursor-default disabled:hover:bg-transparent pointer-coarse:h-11", i === step && "bg-accent text-accent-foreground hover:bg-accent")}>{i < step ? <Icon icon={CheckIcon} size={16} /> : `${i + 1}.`} {s}</button></li>)}</ol>
      <div aria-live="polite" className="flex flex-col gap-3.5">
        {step === 0 && <><p>Ask for the name and date of birth. Do not read them out.</p><div><Row label="Name and birth date match" detail="Both have to be right" on={same} set={(v) => { setSame(v); setAsked(false) }} /><Row label="Photo ID seen" detail="Driver’s license or passport" on={id} set={setId} /></div>{asked && <p role="alert" className="font-semibold text-destructive">Check the name and birth date first.</p>}<Facts items={[{ label: "Address", value: person.address }, { label: "Phone", value: person.phone }, { label: "Emergency contact", value: person.contact }]} /><a href={`/patients/${person.id}?tab=details`} className={buttonVariants({ variant: "secondary", className: "h-10 w-full rounded-full no-underline" })}>Change details</a></>}
        {step === 1 && <><Facts items={[{ label: "Plan", value: coverage.plan }, { label: "Member number", value: coverage.member }, { label: "Status", value: coverage.status }, { label: "Copay", value: coverage.copay }]} /><div className="flex flex-col gap-1.5"><b id="accident" className="font-semibold">Is this visit for an accident?</b><Select aria-label="Is this visit for an accident?" value={accident} onValueChange={setAccident} options={[{ value: "no", label: "No" }, { value: "work", label: "At work" }, { value: "car", label: "In a car" }, { value: "other", label: "Another kind" }]} /></div></>}
        {step === 2 && <ul>{forms.map((f) => <li key={f.name} className="flex min-h-14.5 items-center gap-3 border-t border-border"><span className="flex-1"><b className="font-semibold">{f.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{f.detail}</span></span>{f.state === "signed" ? <Status kind="normal">Signed</Status> : <Status kind="pending">Not started</Status>}</li>)}</ul>}
        {step === 3 && <><Facts items={[{ label: "Copay for today", value: coverage.copay }, { label: "From before", value: coverage.owes }]} /><div role="group" aria-label="How they pay" className="flex flex-wrap gap-2">{PAY.map((p) => <button key={p.value} type="button" aria-pressed={pay === p.value} onClick={() => setPay(p.value)} className={cn("h-10 cursor-pointer rounded-full border border-input bg-card px-4 font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11", pay === p.value && "border-ring bg-accent text-accent-foreground")}>{p.label}</button>)}</div><p className="flex items-center gap-3 rounded-[16px] bg-blue-surface px-4 py-3"><Icon icon={PadlockIcon} size={20} className="text-blue-foreground" /><span className="flex-1">Cards are typed or tapped on the payment company’s own reader. The clinic never sees the number. Taking a payment here comes with Billing, in a later version.</span></p></>}
        {step === 4 && <><p className="flex items-center gap-3 rounded-[16px] bg-green-surface px-4 py-3"><Icon icon={CheckIcon} size={20} className="text-green-foreground" /><span><b className="font-semibold">Ready.</b> The care team will see that they are here.</span></p><div className="flex flex-col gap-1.5"><b className="font-semibold">Send to</b><Select aria-label="Send to" value={to} onValueChange={setTo} options={places} /></div></>}
      </div>
    </SidePanel>
  )
}
const Row = ({ label, detail, on, set }: { label: string; detail: string; on: boolean; set: (on: boolean) => void }) => <div className="flex min-h-15.5 items-center gap-4 border-t border-border"><span className="flex-1"><b className="font-semibold">{label}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{detail}</span></span><Switch aria-label={label} checked={on} onCheckedChange={(v: boolean) => set(v)} agentConfirm={`Say that this is true: ${label}`} /></div>
